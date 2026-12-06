import type { RequestEvent } from '@sveltejs/kit';

/**
 * Schedules background async work across serverless & edge platforms:
 * uses Cloudflare `event.platform.ctx.waitUntil` or Vercel/Netlify `event.platform.context.waitUntil`
 * when present, falling back cleanly on Node/Bun so background errors never cause unhandled rejections.
 */
export function waitUntil(event: RequestEvent | undefined, promise: Promise<unknown>): void {
	const platform = (event as any)?.platform;
	const waitUntilFn =
		typeof platform?.ctx?.waitUntil === 'function'
			? platform.ctx.waitUntil.bind(platform.ctx)
			: typeof platform?.context?.waitUntil === 'function'
				? platform.context.waitUntil.bind(platform.context)
				: null;

	const safePromise = Promise.resolve(promise).catch((err) => {
		console.error('[yaxa-svelte/server] Background waitUntil task failed:', err);
	});

	if (waitUntilFn) {
		waitUntilFn(safePromise);
	}
}
