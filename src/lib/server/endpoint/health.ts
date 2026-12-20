import type { RequestEvent, RequestHandler } from '@sveltejs/kit';

export type HealthCheckResult = boolean | { ok: boolean; detail?: string };
export type HealthCheckFn = (event: RequestEvent) => HealthCheckResult | Promise<HealthCheckResult>;

export interface HealthHandlerOptions {
	/** Named dependency checks (e.g. `{ db: async () => ..., redis: async () => ... }`). */
	checks?: Record<string, HealthCheckFn>;
	/** Optional app/service version string included in the JSON payload. */
	version?: string;
	/** Per-check timeout in milliseconds (default: `5000`). */
	timeoutMs?: number;
}

/**
 * Creates a zero-dependency SvelteKit `GET` handler for `/api/health` or `/api/ready`.
 * Returns `200 OK` when all checks pass and `503 Service Unavailable` if any check fails or times out.
 */
export function createHealthHandler(options: HealthHandlerOptions = {}): RequestHandler {
	const timeoutMs = options.timeoutMs ?? 5_000;
	const checks = options.checks ?? {};

	return async (event: RequestEvent): Promise<Response> => {
		const startedAt = Date.now();
		const entries = Object.entries(checks);
		const results: Record<string, { ok: boolean; latencyMs: number; detail?: string }> = {};
		let allOk = true;

		await Promise.all(
			entries.map(async ([name, fn]) => {
				const checkStart = Date.now();
				let timer: ReturnType<typeof setTimeout> | undefined;
				try {
					const outcome = await Promise.race<HealthCheckResult>([
						Promise.resolve(fn(event)),
						new Promise<HealthCheckResult>((_resolve, reject) => {
							timer = setTimeout(() => reject(new Error('Health check timed out')), timeoutMs);
						})
					]);

					const ok = typeof outcome === 'boolean' ? outcome : Boolean(outcome?.ok);
					const detail = typeof outcome === 'object' ? outcome?.detail : undefined;
					if (!ok) allOk = false;
					results[name] = {
						ok,
						latencyMs: Date.now() - checkStart,
						...(detail ? { detail } : {})
					};
				} catch (err) {
					allOk = false;
					results[name] = {
						ok: false,
						latencyMs: Date.now() - checkStart,
						detail: err instanceof Error ? err.message : 'Check failed'
					};
				} finally {
					if (timer) clearTimeout(timer);
				}
			})
		);

		return Response.json(
			{
				status: allOk ? 'ok' : 'degraded',
				...(options.version ? { version: options.version } : {}),
				timestamp: new Date().toISOString(),
				durationMs: Date.now() - startedAt,
				checks: results
			},
			{
				status: allOk ? 200 : 503,
				headers: { 'cache-control': 'no-store' }
			}
		);
	};
}
