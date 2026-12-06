import type { RateLimitResult, RateLimitStore } from './guards.js';

export interface UpstashRateLimitStoreOptions {
	/** Upstash Redis REST URL (defaults to `UPSTASH_REDIS_REST_URL` env var). */
	url?: string;
	/** Upstash Redis REST Bearer token (defaults to `UPSTASH_REDIS_REST_TOKEN` env var). */
	token?: string;
	/** Optional key prefix (default: `'yaxa:rl:'`). */
	prefix?: string;
	/** Optional custom `fetch` implementation (e.g. Cloudflare / SvelteKit `event.fetch`). */
	fetch?: typeof globalThis.fetch;
}

/**
 * Zero-dependency Upstash Redis REST `RateLimitStore` using `fetch` pipelines (`INCR` + `PEXPIRE` + `PTTL`).
 * Works natively across Vercel, Cloudflare Workers, Netlify Edge, Node, and Bun.
 */
export function createUpstashRateLimitStore(
	options: UpstashRateLimitStoreOptions = {}
): RateLimitStore {
	const prefix = options.prefix ?? 'yaxa:rl:';
	const fetchImpl = options.fetch ?? globalThis.fetch;

	return {
		async consume(key: string, points: number, windowMs: number): Promise<RateLimitResult> {
			const url =
				options.url ||
				(typeof process !== 'undefined' ? process.env.UPSTASH_REDIS_REST_URL : undefined);
			const token =
				options.token ||
				(typeof process !== 'undefined' ? process.env.UPSTASH_REDIS_REST_TOKEN : undefined);

			if (!url || !token) {
				throw new Error(
					'[yaxa-svelte/server] createUpstashRateLimitStore requires `url` and `token` (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN).'
				);
			}

			const namespacedKey = `${prefix}${key}`;
			const endpoint = `${url.replace(/\/$/, '')}/pipeline`;
			const res = await fetchImpl(endpoint, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
					'Content-Type': 'application/json'
				},
				body: JSON.stringify([
					['INCR', namespacedKey],
					['PEXPIRE', namespacedKey, windowMs, 'NX'],
					['PTTL', namespacedKey]
				])
			});

			if (!res.ok) {
				throw new Error(`[yaxa-svelte/server] Upstash Redis rate-limit error: HTTP ${res.status}`);
			}

			const results = (await res.json()) as Array<{ result?: number; error?: string }>;
			const count = Number(results?.[0]?.result ?? 1);
			const ttlMs = Math.max(0, Number(results?.[2]?.result ?? windowMs));
			const resetAt = Date.now() + (ttlMs > 0 ? ttlMs : windowMs);

			return {
				allowed: count <= points,
				remaining: Math.max(0, points - count),
				resetAt
			};
		}
	};
}

export interface CloudflareKvNamespaceLike {
	get: (key: string, type?: 'text' | 'json') => Promise<any>;
	put: (key: string, value: string, options?: { expirationTtl?: number }) => Promise<void>;
}

export interface CloudflareKvRateLimitStoreOptions {
	/** Optional key prefix (default: `'yaxa:rl:'`). */
	prefix?: string;
}

/**
 * Zero-dependency Cloudflare Workers KV `RateLimitStore` adapter.
 * Accepts `event.platform.env.KV` cleanly with automatic TTL cleanup.
 */
export function createCloudflareKvRateLimitStore(
	kv: CloudflareKvNamespaceLike,
	options: CloudflareKvRateLimitStoreOptions = {}
): RateLimitStore {
	const prefix = options.prefix ?? 'yaxa:rl:';

	return {
		async consume(key: string, points: number, windowMs: number): Promise<RateLimitResult> {
			const namespacedKey = `${prefix}${key}`;
			const now = Date.now();
			const raw = await kv.get(namespacedKey, 'json');
			const existing =
				raw && typeof raw === 'object' && typeof raw.resetAt === 'number'
					? (raw as { count: number; resetAt: number })
					: null;

			let count: number;
			let resetAt: number;

			if (!existing || existing.resetAt <= now) {
				count = 1;
				resetAt = now + windowMs;
			} else {
				count = Number(existing.count ?? 0) + 1;
				resetAt = existing.resetAt;
			}

			const ttlSeconds = Math.max(60, Math.ceil((resetAt - now) / 1000));
			if (count <= points || !existing || existing.resetAt <= now) {
				await kv.put(namespacedKey, JSON.stringify({ count, resetAt }), {
					expirationTtl: ttlSeconds
				});
			}

			return {
				allowed: count <= points,
				remaining: Math.max(0, points - count),
				resetAt
			};
		}
	};
}
