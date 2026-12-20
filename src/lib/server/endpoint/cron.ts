import type { RequestEvent, RequestHandler } from '@sveltejs/kit';
import { problemResponse } from './problem.js';

export type CronTaskFn = (event: RequestEvent) => unknown | Promise<unknown>;

export interface CronHandlerOptions {
	/** Shared Bearer secret (defaults to `CRON_SECRET` in `env`, `event.platform.env`, or `process.env`). */
	secret?: string;
	/** Optional environment lookup map (e.g. `event.platform.env` on Cloudflare Workers). */
	env?: Record<string, string | undefined>;
	/** Named scheduled tasks (triggered via `?task=<name>` or all at once when omitted). */
	tasks: Record<string, CronTaskFn>;
}

function timingSafeEqualStrings(a: string, b: string): boolean {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) {
		diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	}
	return diff === 0;
}

/**
 * Thin, edge-safe HTTP cron endpoint handler for Cloudflare Cron Triggers, Vercel Cron,
 * Netlify Scheduled Functions, or external schedulers.
 */
export function createCronHandler(options: CronHandlerOptions): RequestHandler {
	return async (event: RequestEvent): Promise<Response> => {
		const platformEnv = (event.platform as any)?.env as
			Record<string, string | undefined> | undefined;
		const expectedSecret =
			options.secret ||
			options.env?.CRON_SECRET ||
			platformEnv?.CRON_SECRET ||
			(typeof process !== 'undefined' ? process.env.CRON_SECRET : undefined);

		if (expectedSecret) {
			const authHeader = event.request.headers.get('authorization') || '';
			const match = authHeader.match(/^Bearer\s+(.+)$/i);
			const provided = match?.[1]?.trim() || '';
			if (!provided || !timingSafeEqualStrings(provided, expectedSecret)) {
				return problemResponse({
					status: 401,
					title: 'Unauthorized',
					detail: 'Invalid or missing cron authorization secret.',
					type: 'https://yaxa.dev/errors/unauthorized'
				});
			}
		}

		const requestedTask = event.url.searchParams.get('task');
		const taskEntries = requestedTask
			? options.tasks[requestedTask]
				? [[requestedTask, options.tasks[requestedTask]] as const]
				: []
			: Object.entries(options.tasks);

		if (requestedTask && taskEntries.length === 0) {
			return problemResponse({
				status: 404,
				title: 'Not Found',
				detail: `Cron task '${requestedTask}' is not registered.`,
				type: 'https://yaxa.dev/errors/not-found'
			});
		}

		const results: Record<
			string,
			{ ok: boolean; durationMs: number; result?: unknown; error?: string }
		> = {};
		let allOk = true;

		for (const [name, taskFn] of taskEntries) {
			const start = Date.now();
			try {
				const result = await taskFn(event);
				results[name] = { ok: true, durationMs: Date.now() - start, result };
			} catch (err) {
				allOk = false;
				results[name] = {
					ok: false,
					durationMs: Date.now() - start,
					error: err instanceof Error ? err.message : 'Task failed'
				};
			}
		}

		return Response.json(
			{ ok: allOk, executed: Object.keys(results), results },
			{ status: allOk ? 200 : 500, headers: { 'cache-control': 'no-store' } }
		);
	};
}
