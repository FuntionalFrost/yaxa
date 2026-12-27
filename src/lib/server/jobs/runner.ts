import type {
	JobBatchResult,
	JobRecord,
	JobRunner,
	JobRunnerOptions,
	WorkerDefinition,
	WorkerHandler
} from './types.js';
import { memoryJobStore, resolveJobTable } from './queue.js';
import { importOptionalPeer } from '../../utils/optional-peer.js';

function parseJobPayload(raw: unknown): unknown {
	if (typeof raw !== 'string') return raw;
	try {
		return JSON.parse(raw);
	} catch {
		return raw;
	}
}

function toDate(value: unknown, fallback = new Date()): Date {
	if (value instanceof Date) return value;
	if (typeof value === 'number' || typeof value === 'string') {
		const parsed = new Date(value);
		if (!Number.isNaN(parsed.getTime())) return parsed;
	}
	return fallback;
}

function hydrateDbJob(row: Record<string, any>): JobRecord {
	return {
		id: row.id,
		queue: row.queue,
		name: row.name,
		payload: parseJobPayload(row.payload),
		status: row.status,
		priority: Number(row.priority ?? 0),
		attempts: Number(row.attempts ?? 0),
		maxAttempts: Number(row.maxAttempts ?? 3),
		runAt: toDate(row.runAt),
		lockedAt: row.lockedAt ? toDate(row.lockedAt) : null,
		lockedBy: row.lockedBy ?? null,
		failedReason: row.failedReason ?? null,
		createdAt: toDate(row.createdAt),
		updatedAt: toDate(row.updatedAt),
		completedAt: row.completedAt ? toDate(row.completedAt) : null
	};
}

/**
 * Declares a typed worker handler for a specific job name.
 */
export function defineWorker<TPayload = any>(
	name: string,
	handler: WorkerHandler<TPayload>,
	options: { queue?: string } = {}
): WorkerDefinition<TPayload> {
	return {
		name,
		handler,
		queue: options.queue || 'default'
	};
}

/**
 * Calculates exponential backoff delay with jitter.
 */
function calculateBackoffDelay(attempt: number): number {
	const baseDelay = Math.min(3600000, Math.pow(2, attempt) * 1000);
	const jitter = Math.floor(Math.random() * 500);
	return baseDelay + jitter;
}

/**
 * Creates an embedded job runner capable of executing pending jobs either on-demand
 * (for serverless cron invocations) or continuously in the background (for Node.js servers).
 */
export function createJobRunner(options: JobRunnerOptions): JobRunner {
	const queue = options.queue || 'default';
	const batchSize = options.batchSize || 10;
	const pollIntervalMs = options.pollIntervalMs || 3000;
	const lockTimeoutMs = options.lockTimeoutMs || 5 * 60 * 1000;
	const workerId =
		options.workerId || `worker_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

	// Index worker handlers by name
	const workerMap = new Map<string, WorkerHandler>();
	for (const worker of options.workers) {
		workerMap.set(worker.name, worker.handler);
	}

	let activeTimer: any = null;
	let isRunning = false;
	let isProcessing = false;
	let activeBatchPromise: Promise<JobBatchResult> | null = null;

	/**
	 * Leases next batch of jobs from Drizzle database (when `options.db` is provided) or memory store.
	 */
	const leaseNextBatch = async (): Promise<JobRecord[]> => {
		const now = Date.now();
		const nowDate = new Date(now);
		const staleCutoff = new Date(now - lockTimeoutMs);

		if (options.db) {
			const db = options.db as any;
			const table = await resolveJobTable(db, options.driver);
			const { and, asc, desc, eq, lte, or } = await importOptionalPeer<
				typeof import('drizzle-orm')
			>('drizzle-orm', 'database-backed job runner');

			const candidates: Record<string, any>[] = await db
				.select()
				.from(table)
				.where(
					and(
						eq(table.queue, queue),
						or(
							and(eq(table.status, 'pending'), lte(table.runAt, nowDate)),
							and(eq(table.status, 'processing'), lte(table.lockedAt, staleCutoff))
						)
					)
				)
				.orderBy(desc(table.priority), asc(table.runAt))
				.limit(batchSize);

			const leased: JobRecord[] = [];
			for (const row of candidates) {
				const updateQuery = db
					.update(table)
					.set({
						status: 'processing',
						lockedAt: nowDate,
						lockedBy: workerId,
						updatedAt: nowDate
					})
					.where(and(eq(table.id, row.id), eq(table.status, row.status)));

				if (typeof updateQuery.returning === 'function') {
					const claimed = await updateQuery.returning();
					if (!Array.isArray(claimed) || claimed.length === 0) {
						continue;
					}
					leased.push(hydrateDbJob(claimed[0]));
				} else {
					await updateQuery;
					leased.push(
						hydrateDbJob({
							...row,
							status: 'processing',
							lockedAt: nowDate,
							lockedBy: workerId,
							updatedAt: nowDate
						})
					);
				}
			}

			return leased;
		}

		const leased: JobRecord[] = [];

		// Process from in-memory store
		const candidates = Array.from(memoryJobStore.values()).filter((job) => {
			if (job.queue !== queue) return false;

			const isReady = job.runAt.getTime() <= now;
			const isPending = job.status === 'pending' && isReady;
			const isStaleLocked =
				job.status === 'processing' && job.lockedAt && now - job.lockedAt.getTime() > lockTimeoutMs;

			return isPending || isStaleLocked;
		});

		// Sort by priority DESC, runAt ASC
		candidates.sort((a, b) => {
			if (b.priority !== a.priority) return b.priority - a.priority;
			return a.runAt.getTime() - b.runAt.getTime();
		});

		const batch = candidates.slice(0, batchSize);
		for (const job of batch) {
			job.status = 'processing';
			job.lockedAt = nowDate;
			job.lockedBy = workerId;
			job.updatedAt = nowDate;
			leased.push(job);
		}

		return leased;
	};

	const persistJobUpdate = async (
		job: JobRecord,
		fields: Partial<
			Pick<
				JobRecord,
				| 'status'
				| 'attempts'
				| 'runAt'
				| 'lockedAt'
				| 'lockedBy'
				| 'failedReason'
				| 'updatedAt'
				| 'completedAt'
			>
		>
	): Promise<void> => {
		const mem = memoryJobStore.get(job.id);
		if (mem && mem !== job) {
			Object.assign(mem, fields);
		}

		if (options.db) {
			const db = options.db as any;
			const table = await resolveJobTable(db, options.driver);
			const { eq } = await importOptionalPeer<typeof import('drizzle-orm')>(
				'drizzle-orm',
				'database-backed job runner'
			);
			await db.update(table).set(fields).where(eq(table.id, job.id));
		}
	};

	/**
	 * Processes the next batch of pending jobs.
	 */
	const executeBatch = async (): Promise<JobBatchResult> => {
		isProcessing = true;
		let succeeded = 0;
		let failed = 0;

		try {
			const batch = await leaseNextBatch();

			for (const job of batch) {
				const handler = workerMap.get(job.name);

				if (!handler) {
					console.warn(
						`[JobRunner] No worker handler registered for job "${job.name}" (${job.id}). Leaving pending.`
					);
					const now = new Date();
					const resetFields = {
						status: 'pending' as const,
						lockedAt: null,
						lockedBy: null,
						updatedAt: now
					};
					Object.assign(job, resetFields);
					await persistJobUpdate(job, resetFields);
					continue;
				}

				const logger = {
					info: (msg: string, ...args: any[]) =>
						console.log(`[JobRunner:${job.name}:${job.id}] ${msg}`, ...args),
					warn: (msg: string, ...args: any[]) =>
						console.warn(`[JobRunner:${job.name}:${job.id}] ${msg}`, ...args),
					error: (msg: string, ...args: any[]) =>
						console.error(`[JobRunner:${job.name}:${job.id}] ${msg}`, ...args)
				};

				try {
					await handler(job.payload, { job, logger });

					// Mark completed
					const now = new Date();
					const doneFields = {
						status: 'completed' as const,
						completedAt: now,
						updatedAt: now,
						lockedAt: null,
						lockedBy: null
					};
					Object.assign(job, doneFields);
					await persistJobUpdate(job, doneFields);
					succeeded++;
				} catch (err: any) {
					const now = new Date();
					job.attempts += 1;
					job.lockedAt = null;
					job.lockedBy = null;
					job.failedReason = err?.message || String(err);
					job.updatedAt = now;

					if (job.attempts < job.maxAttempts) {
						// Exponential backoff retry
						const delayMs = calculateBackoffDelay(job.attempts);
						job.status = 'pending';
						job.runAt = new Date(Date.now() + delayMs);
						logger.warn(
							`Job execution failed (Attempt ${job.attempts}/${job.maxAttempts}). Retrying in ${Math.round(delayMs / 1000)}s: ${job.failedReason}`
						);
						await persistJobUpdate(job, {
							status: job.status,
							attempts: job.attempts,
							runAt: job.runAt,
							lockedAt: null,
							lockedBy: null,
							failedReason: job.failedReason,
							updatedAt: now
						});
					} else {
						// Exceeded max attempts: Route to Dead Letter Queue (DLQ)
						job.status = 'failed';
						failed++;
						logger.error(
							`Job failed permanently after ${job.attempts} attempts. Routed to Dead Letter Queue: ${job.failedReason}`
						);
						await persistJobUpdate(job, {
							status: job.status,
							attempts: job.attempts,
							lockedAt: null,
							lockedBy: null,
							failedReason: job.failedReason,
							updatedAt: now
						});
					}
				}
			}

			return {
				processed: batch.length,
				succeeded,
				failed
			};
		} finally {
			isProcessing = false;
			activeBatchPromise = null;
		}
	};

	const processNextBatch = async (): Promise<JobBatchResult> => {
		if (isProcessing) {
			return { processed: 0, succeeded: 0, failed: 0 };
		}
		activeBatchPromise = executeBatch();
		return activeBatchPromise;
	};

	/**
	 * Continuous background polling loop.
	 */
	const poll = async () => {
		if (!isRunning) return;
		try {
			await processNextBatch();
		} catch (err) {
			console.error('[JobRunner] Unexpected error during polling cycle:', err);
		} finally {
			if (isRunning) {
				activeTimer = setTimeout(poll, pollIntervalMs);
				if (activeTimer && typeof activeTimer === 'object' && 'unref' in activeTimer) {
					(activeTimer as any).unref();
				}
			}
		}
	};

	const stop = () => {
		isRunning = false;
		if (activeTimer) {
			clearTimeout(activeTimer);
			activeTimer = null;
		}
	};

	const drain = async (timeoutMs = 30_000): Promise<void> => {
		stop();
		if (!activeBatchPromise) return;

		let timeoutHandle: any = null;
		try {
			await Promise.race([
				activeBatchPromise.then(() => undefined),
				new Promise<void>((resolve) => {
					timeoutHandle = setTimeout(resolve, timeoutMs);
					if (timeoutHandle && typeof timeoutHandle === 'object' && 'unref' in timeoutHandle) {
						timeoutHandle.unref();
					}
				})
			]);
		} finally {
			if (timeoutHandle) clearTimeout(timeoutHandle);
		}
	};

	return {
		processNextBatch,
		start: () => {
			if (isRunning) return;
			isRunning = true;
			poll();
		},
		stop,
		drain,
		isRunning: () => isRunning
	};
}
