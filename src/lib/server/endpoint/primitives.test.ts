import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';
import { createMockRequestEvent } from '#lib/testing/index.js';
import {
	yaxaEndpoint,
	yaxaFormAction,
	definePolicy,
	authorize,
	requireCan,
	createIdempotencyInterceptor,
	createUpstashIdempotencyStore,
	createCloudflareKvIdempotencyStore,
	createHealthHandler,
	createCronHandler,
	requireAuth
} from './index.js';

describe('Policy Engine (definePolicy, requireCan, authorize)', () => {
	interface TestUser {
		id: string;
		role: string;
	}
	interface TestProject {
		id: string;
		ownerId: string;
	}

	const projectPolicy = definePolicy<TestUser, TestProject>({
		update: (user, project) => project.ownerId === user.id || user.role === 'admin',
		delete: (user, project) => project.ownerId === user.id
	});

	it('evaluates rules via can() and authorize()', async () => {
		const owner = { id: 'u1', role: 'member' };
		const other = { id: 'u2', role: 'member' };
		const project = { id: 'p1', ownerId: 'u1' };

		expect(await projectPolicy.can('update', owner, project)).toBe(true);
		expect(await projectPolicy.can('delete', other, project)).toBe(false);
		expect(await projectPolicy.can('delete', null, project)).toBe(false);

		await expect(authorize(projectPolicy, 'update', owner, project)).resolves.toBeUndefined();
		await expect(authorize(projectPolicy, 'delete', other, project)).rejects.toBeInstanceOf(
			Response
		);
	});

	it('enforces requireCan guard in yaxaEndpoint with 401/403 RFC 7807 responses', async () => {
		const handler = yaxaEndpoint({
			guards: [requireCan(projectPolicy, 'delete', () => ({ id: 'p1', ownerId: 'u1' }))],
			handle: () => ({ deleted: true })
		});

		const resUnauth = await handler(createMockRequestEvent({ locals: { user: null } }));
		expect(resUnauth.status).toBe(401);

		const resForbidden = await handler(
			createMockRequestEvent({ locals: { user: { id: 'u2', role: 'member' } } })
		);
		expect(resForbidden.status).toBe(403);

		const resAllowed = await handler(
			createMockRequestEvent({ locals: { user: { id: 'u1', role: 'member' } } })
		);
		expect(resAllowed.status).toBe(200);
		expect(await resAllowed.json()).toEqual({ deleted: true });
	});
});

describe('Idempotency Interceptor & Stores', () => {
	it('caches first response and replays duplicate Idempotency-Key without re-running handler', async () => {
		let calls = 0;
		const handler = yaxaEndpoint({
			idempotency: { ttlSeconds: 60 },
			handle: () => {
				calls += 1;
				return { chargeId: `ch_${calls}` };
			}
		});

		const event1 = createMockRequestEvent({
			method: 'POST',
			url: 'https://example.com/api/charges',
			headers: { 'idempotency-key': 'idem_123' }
		});
		const event2 = createMockRequestEvent({
			method: 'POST',
			url: 'https://example.com/api/charges',
			headers: { 'idempotency-key': 'idem_123' }
		});

		const res1 = await handler(event1);
		expect(res1.status).toBe(200);
		expect(res1.headers.get('x-idempotency-replayed')).toBeNull();
		expect(await res1.json()).toEqual({ chargeId: 'ch_1' });

		const res2 = await handler(event2);
		expect(res2.status).toBe(200);
		expect(res2.headers.get('x-idempotency-replayed')).toBe('true');
		expect(await res2.json()).toEqual({ chargeId: 'ch_1' });
		expect(calls).toBe(1);
	});

	it('returns 400 when idempotency header is required and missing, and skips caching 500s', async () => {
		const requiredHandler = yaxaEndpoint({
			interceptors: [createIdempotencyInterceptor({ required: true })],
			handle: () => ({ ok: true })
		});
		const missingRes = await requiredHandler(createMockRequestEvent({ method: 'POST' }));
		expect(missingRes.status).toBe(400);

		let attempts = 0;
		const flakyHandler = yaxaEndpoint({
			idempotency: {},
			handle: () => {
				attempts += 1;
				if (attempts === 1) throw new Error('Transient failure');
				return { ok: true, attempts };
			}
		});

		const r1 = await flakyHandler(
			createMockRequestEvent({ method: 'POST', headers: { 'idempotency-key': 'retry_1' } })
		);
		expect(r1.status).toBe(500);

		const r2 = await flakyHandler(
			createMockRequestEvent({ method: 'POST', headers: { 'idempotency-key': 'retry_1' } })
		);
		expect(r2.status).toBe(200);
		expect(await r2.json()).toEqual({ ok: true, attempts: 2 });
	});

	it('supports Upstash and Cloudflare KV idempotency stores', async () => {
		const mockFetch = vi.fn(async (url: string) => {
			if (url.includes('/get/')) {
				return new Response(
					JSON.stringify({
						result: JSON.stringify({ status: 201, headers: {}, body: '{"ok":true}', createdAt: 1 })
					}),
					{ status: 200 }
				);
			}
			return new Response(JSON.stringify([{ result: 'OK' }]), { status: 200 });
		});

		const upstash = createUpstashIdempotencyStore({
			url: 'https://redis.example.com',
			token: 'tok',
			fetch: mockFetch as unknown as typeof fetch
		});
		await upstash.set('k1', { status: 201, headers: {}, body: '{"ok":true}', createdAt: 1 }, 5000);
		expect((await upstash.get('k1'))?.status).toBe(201);

		const backing = new Map<string, string>();
		const kv = {
			get: vi.fn(async (key: string) => {
				const raw = backing.get(key);
				return raw ? JSON.parse(raw) : null;
			}),
			put: vi.fn(async (key: string, value: string) => {
				backing.set(key, value);
			})
		};
		const cfStore = createCloudflareKvIdempotencyStore(kv);
		await cfStore.set('k2', { status: 200, headers: {}, body: 'ok', createdAt: 1 }, 10_000);
		expect((await cfStore.get('k2'))?.body).toBe('ok');
	});
});

describe('createHealthHandler & createCronHandler', () => {
	it('returns 200 when health checks pass and 503 when any fails or times out', async () => {
		const healthy = createHealthHandler({
			version: '1.0.0',
			checks: { db: async () => true, cache: () => ({ ok: true, detail: 'ready' }) }
		});
		const resOk = await healthy(createMockRequestEvent({ url: 'https://example.com/api/health' }));
		expect(resOk.status).toBe(200);
		expect(resOk.headers.get('cache-control')).toBe('no-store');
		const okBody = await resOk.json();
		expect(okBody.status).toBe('ok');
		expect(okBody.checks.db.ok).toBe(true);

		const degraded = createHealthHandler({
			timeoutMs: 25,
			checks: {
				db: () => false,
				slow: () => new Promise(() => {})
			}
		});
		const resFail = await degraded(
			createMockRequestEvent({ url: 'https://example.com/api/health' })
		);
		expect(resFail.status).toBe(503);
		const failBody = await resFail.json();
		expect(failBody.status).toBe('degraded');
		expect(failBody.checks.db.ok).toBe(false);
		expect(failBody.checks.slow.detail).toContain('timed out');
	});

	it('verifies Bearer secret and runs targeted or all cron tasks', async () => {
		const cleanup = vi.fn(async () => ({ removed: 3 }));
		const digest = vi.fn(async () => ({ sent: 10 }));
		const cron = createCronHandler({
			secret: 'cron_secret_123',
			tasks: { cleanup, digest }
		});

		const unauth = await cron(createMockRequestEvent({ url: 'https://example.com/api/cron' }));
		expect(unauth.status).toBe(401);

		const unknownTask = await cron(
			createMockRequestEvent({
				url: 'https://example.com/api/cron?task=missing',
				headers: { authorization: 'Bearer cron_secret_123' }
			})
		);
		expect(unknownTask.status).toBe(404);

		const singleRes = await cron(
			createMockRequestEvent({
				url: 'https://example.com/api/cron?task=cleanup',
				headers: { authorization: 'Bearer cron_secret_123' }
			})
		);
		expect(singleRes.status).toBe(200);
		expect(cleanup).toHaveBeenCalledTimes(1);
		expect(digest).not.toHaveBeenCalled();
	});
});

describe('yaxaFormAction & Auto Invalidation Header', () => {
	it('validates FormData, runs guards, and returns typed fail() responses', async () => {
		const action = yaxaFormAction({
			guards: [requireAuth()],
			schema: z.object({
				title: z.string().min(3),
				count: z.coerce.number().int().positive()
			}),
			handle: ({ data, user }) => ({ created: true, title: data.title, by: user.id })
		});

		const unauthRes: any = await action(
			createMockRequestEvent({ method: 'POST', locals: { user: null } })
		);
		expect(unauthRes.status).toBe(401);

		const badFd = new FormData();
		badFd.set('title', 'ab');
		badFd.set('count', '0');
		const invalidRes: any = await action(
			createMockRequestEvent({
				method: 'POST',
				locals: { user: { id: 'u1' } },
				body: badFd
			})
		);
		expect(invalidRes.status).toBe(422);
		expect(invalidRes.data.fieldErrors.title).toBeDefined();

		const goodFd = new FormData();
		goodFd.set('title', 'Launch App');
		goodFd.set('count', '5');
		const validRes = await action(
			createMockRequestEvent({
				method: 'POST',
				locals: { user: { id: 'u1' } },
				body: goodFd
			})
		);
		expect(validRes).toEqual({ created: true, title: 'Launch App', by: 'u1' });
	});

	it('emits X-Yaxa-Invalidate header on 2xx yaxaEndpoint responses', async () => {
		const endpoint = yaxaEndpoint({
			invalidate: (_ctx, res) => ['projects', `project:${res.id}`],
			handle: () => ({ id: 'proj_9' })
		});

		const res = await endpoint(createMockRequestEvent({ method: 'POST' }));
		expect(res.status).toBe(200);
		expect(res.headers.get('x-yaxa-invalidate')).toBe('projects, project:proj_9');
	});
});
