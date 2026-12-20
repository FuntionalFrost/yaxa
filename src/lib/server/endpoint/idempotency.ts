import type { RequestEvent } from '@sveltejs/kit';
import { problemResponse } from './problem.js';
import type { CloudflareKvNamespaceLike } from './ratelimit-stores.js';
import type { YaxaInterceptor } from './types.js';

export interface IdempotencyRecord {
	status: number;
	headers: Record<string, string>;
	body: string;
	createdAt: number;
}

export interface IdempotencyStore {
	get: (key: string) => Promise<IdempotencyRecord | null> | IdempotencyRecord | null;
	set: (key: string, record: IdempotencyRecord, ttlMs: number) => Promise<void> | void;
}

/**
 * Edge-safe in-memory IdempotencyStore with lazy expiration pruning (zero global `setInterval`).
 */
export class MemoryIdempotencyStore implements IdempotencyStore {
	private entries = new Map<string, { record: IdempotencyRecord; expiresAt: number }>();

	get(key: string): IdempotencyRecord | null {
		const now = Date.now();
		const entry = this.entries.get(key);
		if (!entry) return null;
		if (entry.expiresAt <= now) {
			this.entries.delete(key);
			return null;
		}
		return entry.record;
	}

	set(key: string, record: IdempotencyRecord, ttlMs: number): void {
		const now = Date.now();
		if (this.entries.size >= 500) {
			for (const [k, v] of this.entries.entries()) {
				if (v.expiresAt <= now) this.entries.delete(k);
			}
		}
		this.entries.set(key, { record, expiresAt: now + ttlMs });
	}
}

export interface UpstashIdempotencyStoreOptions {
	url?: string;
	token?: string;
	prefix?: string;
	fetch?: typeof globalThis.fetch;
}

export function createUpstashIdempotencyStore(
	options: UpstashIdempotencyStoreOptions = {}
): IdempotencyStore {
	const prefix = options.prefix ?? 'yaxa:idem:';
	const fetchImpl = options.fetch ?? globalThis.fetch;

	const resolveCreds = () => {
		const url =
			options.url ||
			(typeof process !== 'undefined' ? process.env.UPSTASH_REDIS_REST_URL : undefined);
		const token =
			options.token ||
			(typeof process !== 'undefined' ? process.env.UPSTASH_REDIS_REST_TOKEN : undefined);
		if (!url || !token) {
			throw new Error(
				'[yaxa-svelte/server] createUpstashIdempotencyStore requires `url` and `token`.'
			);
		}
		return { baseUrl: url.replace(/\/$/, ''), token };
	};

	return {
		async get(key: string): Promise<IdempotencyRecord | null> {
			const { baseUrl, token } = resolveCreds();
			const res = await fetchImpl(`${baseUrl}/get/${encodeURIComponent(`${prefix}${key}`)}`, {
				headers: { Authorization: `Bearer ${token}` }
			});
			if (!res.ok) return null;
			const data = (await res.json()) as { result?: string | null };
			if (!data?.result) return null;
			try {
				return JSON.parse(data.result) as IdempotencyRecord;
			} catch {
				return null;
			}
		},
		async set(key: string, record: IdempotencyRecord, ttlMs: number): Promise<void> {
			const { baseUrl, token } = resolveCreds();
			await fetchImpl(`${baseUrl}/pipeline`, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
					'Content-Type': 'application/json'
				},
				body: JSON.stringify([['SET', `${prefix}${key}`, JSON.stringify(record), 'PX', ttlMs]])
			});
		}
	};
}

export function createCloudflareKvIdempotencyStore(
	kv: CloudflareKvNamespaceLike,
	options: { prefix?: string } = {}
): IdempotencyStore {
	const prefix = options.prefix ?? 'yaxa:idem:';
	return {
		async get(key: string): Promise<IdempotencyRecord | null> {
			const raw = await kv.get(`${prefix}${key}`, 'json');
			return raw && typeof raw === 'object' ? (raw as IdempotencyRecord) : null;
		},
		async set(key: string, record: IdempotencyRecord, ttlMs: number): Promise<void> {
			const ttlSeconds = Math.max(60, Math.ceil(ttlMs / 1000));
			await kv.put(`${prefix}${key}`, JSON.stringify(record), { expirationTtl: ttlSeconds });
		}
	};
}

export interface IdempotencyOptions {
	/** Header containing the client idempotency key (default: `'idempotency-key'`). */
	header?: string;
	/** If true, returns 400 Problem Details when the header is missing (default: `false`). */
	required?: boolean;
	/** Cache TTL in seconds (default: `86400` / 24h). */
	ttlSeconds?: number;
	/** Storage backend (default: in-memory `MemoryIdempotencyStore`). */
	store?: IdempotencyStore | ((event: RequestEvent) => IdempotencyStore);
	/** Custom key scoping function (default: method + pathname + userId + key). */
	keyGenerator?: (event: RequestEvent, rawKey: string) => string;
}

/**
 * Creates a `YaxaInterceptor` that caches and replays responses for duplicate `Idempotency-Key` requests.
 * Prevents double charges or duplicate mutations on flaky mobile / webhook retries.
 */
export function createIdempotencyInterceptor(options: IdempotencyOptions = {}): YaxaInterceptor {
	const headerName = (options.header ?? 'idempotency-key').toLowerCase();
	const ttlMs = (options.ttlSeconds ?? 86_400) * 1000;
	const defaultStore = new MemoryIdempotencyStore();

	return async (ctx, next) => {
		const rawKey = ctx.request.headers.get(headerName)?.trim();
		if (!rawKey) {
			if (options.required) {
				return problemResponse({
					status: 400,
					title: 'Bad Request',
					detail: `Missing required '${headerName}' header.`,
					type: 'https://yaxa.dev/errors/missing-idempotency-key'
				});
			}
			return next();
		}

		const store =
			typeof options.store === 'function'
				? options.store(ctx.event)
				: (options.store ?? defaultStore);

		const scopedKey = options.keyGenerator
			? options.keyGenerator(ctx.event, rawKey)
			: `${ctx.request.method}:${ctx.url.pathname}:${ctx.user?.id ?? 'anon'}:${rawKey}`;

		const cached = await store.get(scopedKey);
		if (cached) {
			const headers = new Headers(cached.headers);
			headers.set('x-idempotency-replayed', 'true');
			return new Response(cached.body, { status: cached.status, headers });
		}

		const response = await next();
		// Only cache non-5xx responses so transient server errors can be retried safely
		if (response.status < 500) {
			const cloned = response.clone();
			const body = await cloned.text();
			const headers: Record<string, string> = {};
			cloned.headers.forEach((value, key) => {
				if (key !== 'set-cookie') {
					headers[key] = value;
				}
			});

			await store.set(
				scopedKey,
				{ status: response.status, headers, body, createdAt: Date.now() },
				ttlMs
			);
		}

		return response;
	};
}
