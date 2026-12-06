import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';
import { createMockRequestEvent } from '#lib/testing/index.js';
import {
	yaxaEndpoint,
	createProblemDetails,
	problemResponse,
	isProblemDetails,
	requireAuth,
	requireRole,
	requireBearer,
	rateLimit,
	MemoryRateLimitStore,
	createUpstashRateLimitStore,
	createCloudflareKvRateLimitStore,
	composeGuards,
	validateData,
	type RateLimitStore
} from './index.js';

describe('RFC 7807 Problem Details', () => {
	it('creates structured problem details object with standard defaults', () => {
		const problem = createProblemDetails({
			status: 404,
			detail: 'Project proj_999 does not exist.'
		});

		expect(problem.status).toBe(404);
		expect(problem.title).toBe('Not Found');
		expect(problem.type).toBe('https://httpstatuses.com/404');
		expect(problem.detail).toBe('Project proj_999 does not exist.');
		expect(isProblemDetails(problem)).toBe(true);
	});

	it('returns Response with application/problem+json content-type and custom fields', async () => {
		const response = problemResponse({
			status: 422,
			title: 'Unprocessable Entity',
			detail: 'Validation error',
			invalidParams: [{ name: 'email', reason: 'Must be a valid email' }],
			traceId: 'trace_abc123'
		});

		expect(response.status).toBe(422);
		expect(response.headers.get('content-type')).toContain('application/problem+json');

		const json = await response.json();
		expect(json.status).toBe(422);
		expect(json.invalidParams).toHaveLength(1);
		expect(json.invalidParams[0].name).toBe('email');
		expect(json.traceId).toBe('trace_abc123');
	});
});

describe('Declarative Guards', () => {
	describe('requireAuth', () => {
		it('returns 401 Problem Details when user is unauthenticated', async () => {
			const guard = requireAuth();
			const event = createMockRequestEvent({ locals: { user: null } });

			const result = await guard(event);
			expect(result).toBeInstanceOf(Response);
			if (result instanceof Response) {
				expect(result.status).toBe(401);
				const json = await result.json();
				expect(json.title).toBe('Unauthorized');
			}
		});

		it('throws 303 redirect when redirect option is set', async () => {
			const guard = requireAuth({ redirect: '/login' });
			const event = createMockRequestEvent({
				url: 'http://localhost:5173/dashboard?tab=billing',
				locals: { user: null }
			});

			try {
				await guard(event);
				expect.fail('Expected redirect to be thrown');
			} catch (err: any) {
				expect(err.status).toBe(303);
				expect(err.location).toContain('/login?returnTo=');
				expect(err.location).toContain(encodeURIComponent('/dashboard?tab=billing'));
			}
		});

		it('passes cleanly when user exists in locals', async () => {
			const guard = requireAuth();
			const event = createMockRequestEvent({
				locals: { user: { id: 'usr_1', role: 'admin' } }
			});

			const result = await guard(event);
			expect(result).toBeUndefined();
		});
	});

	describe('requireRole', () => {
		it('returns 401 if user is not logged in', async () => {
			const guard = requireRole(['admin']);
			const event = createMockRequestEvent({ locals: { user: null } });

			const result = (await guard(event)) as Response;
			expect(result.status).toBe(401);
		});

		it('returns 403 Forbidden when user role is not allowed', async () => {
			const guard = requireRole(['admin', 'owner']);
			const event = createMockRequestEvent({
				locals: { user: { id: 'usr_1', role: 'member' } }
			});

			const result = (await guard(event)) as Response;
			expect(result.status).toBe(403);
			const json = await result.json();
			expect(json.title).toBe('Forbidden');
			expect(json.requiredRoles).toEqual(['admin', 'owner']);
		});

		it('passes when user has one of the allowed roles', async () => {
			const guard = requireRole(['admin', 'owner']);
			const event = createMockRequestEvent({
				locals: { user: { id: 'usr_1', role: 'owner' } }
			});

			const result = await guard(event);
			expect(result).toBeUndefined();
		});

		it('passes when member role matches org role in multi-tenant setup', async () => {
			const guard = requireRole(['billing_admin']);
			const event = createMockRequestEvent({
				locals: {
					user: { id: 'usr_1', role: 'member' },
					member: { role: 'billing_admin' }
				}
			});

			const result = await guard(event);
			expect(result).toBeUndefined();
		});
	});

	describe('rateLimit', () => {
		it('allows requests up to points threshold then returns 429', async () => {
			const guard = rateLimit({
				points: 3,
				windowSeconds: 10,
				keyGenerator: () => 'test_client_key'
			});

			const event = createMockRequestEvent();

			// First 3 calls succeed
			expect(await guard(event)).toBeUndefined();
			expect(await guard(event)).toBeUndefined();
			expect(await guard(event)).toBeUndefined();

			// 4th call is rate-limited
			const result = (await guard(event)) as Response;
			expect(result.status).toBe(429);
			expect(result.headers.get('Retry-After')).toBeDefined();
			expect(result.headers.get('X-RateLimit-Remaining')).toBe('0');

			const json = await result.json();
			expect(json.title).toBe('Too Many Requests');
		});

		it('delegates to a custom distributed RateLimitStore when provided', async () => {
			let calls = 0;
			const customStore: RateLimitStore = {
				consume: vi.fn(async (_key, points, windowMs) => {
					calls += 1;
					return {
						allowed: calls <= points,
						remaining: Math.max(0, points - calls),
						resetAt: Date.now() + windowMs
					};
				})
			};

			const guard = rateLimit({
				points: 2,
				windowSeconds: 30,
				store: customStore,
				keyGenerator: () => 'custom:key'
			});

			const event = createMockRequestEvent();
			expect(await guard(event)).toBeUndefined();
			expect(await guard(event)).toBeUndefined();

			const blocked = (await guard(event)) as Response;
			expect(blocked.status).toBe(429);
			expect(customStore.consume).toHaveBeenCalledTimes(3);
			expect(customStore.consume).toHaveBeenCalledWith('custom:key', 2, 30_000);
		});

		it('ignores spoofed proxy IP headers unless trustProxy is enabled', async () => {
			const guard = rateLimit({
				points: 1,
				windowSeconds: 60,
				store: new MemoryRateLimitStore()
			});
			const event1 = createMockRequestEvent({
				method: 'GET',
				url: 'https://example.com/api/data',
				headers: { 'cf-connecting-ip': '198.51.100.1', 'x-forwarded-for': '203.0.113.10' }
			});
			const event2 = createMockRequestEvent({
				method: 'GET',
				url: 'https://example.com/api/data',
				headers: { 'cf-connecting-ip': '198.51.100.2', 'x-forwarded-for': '203.0.113.20' }
			});

			// Both share getClientAddress() === '127.0.0.1', so 2nd request must still hit the same bucket
			expect(await guard(event1)).toBeUndefined();
			const blocked = (await guard(event2)) as Response;
			expect(blocked.status).toBe(429);
		});

		it('uses platform IP headers when trustProxy is true', async () => {
			const guard = rateLimit({
				points: 1,
				windowSeconds: 60,
				store: new MemoryRateLimitStore(),
				trustProxy: true
			});
			const cfA = createMockRequestEvent({
				method: 'GET',
				url: 'https://example.com/api/data',
				headers: { 'cf-connecting-ip': '198.51.100.10' }
			});
			const vercelB = createMockRequestEvent({
				method: 'GET',
				url: 'https://example.com/api/data',
				headers: { 'x-vercel-forwarded-for': '198.51.100.20, 10.0.0.1' }
			});

			expect(await guard(cfA)).toBeUndefined();
			expect(await guard(vercelB)).toBeUndefined();
			const blockedCfA = (await guard(cfA)) as Response;
			expect(blockedCfA.status).toBe(429);
		});

		it('supports createUpstashRateLimitStore with mocked fetch', async () => {
			const mockFetch = vi.fn(
				async () =>
					new Response(JSON.stringify([{ result: 1 }, { result: 1 }, { result: 55000 }]), {
						status: 200
					})
			);
			const store = createUpstashRateLimitStore({
				url: 'https://redis.example.com/',
				token: 'secret-token',
				fetch: mockFetch as unknown as typeof fetch
			});

			const res = await store.consume('user:1', 5, 60_000);
			expect(res.allowed).toBe(true);
			expect(res.remaining).toBe(4);
			expect(res.resetAt).toBeGreaterThan(Date.now());
			expect(mockFetch).toHaveBeenCalledWith(
				'https://redis.example.com/pipeline',
				expect.objectContaining({
					method: 'POST',
					headers: expect.objectContaining({ Authorization: 'Bearer secret-token' })
				})
			);
		});

		it('supports createCloudflareKvRateLimitStore with TTL tracking', async () => {
			const backing = new Map<string, string>();
			const mockKv = {
				get: vi.fn(async (key: string) => {
					const raw = backing.get(key);
					return raw ? JSON.parse(raw) : null;
				}),
				put: vi.fn(async (key: string, value: string) => {
					backing.set(key, value);
				})
			};

			const store = createCloudflareKvRateLimitStore(mockKv);
			const first = await store.consume('ip:1', 1, 10_000);
			const second = await store.consume('ip:1', 1, 10_000);

			expect(first.allowed).toBe(true);
			expect(first.remaining).toBe(0);
			expect(second.allowed).toBe(false);
			expect(mockKv.put).toHaveBeenCalledWith(
				'yaxa:rl:ip:1',
				expect.any(String),
				expect.objectContaining({ expirationTtl: 60 })
			);
		});
	});

	describe('waitUntil platform helper', () => {
		it('forwards ctx.waitUntil to Cloudflare and Vercel/Netlify platform contexts', async () => {
			const cfWaitUntil = vi.fn();
			const cfEvent = createMockRequestEvent({ method: 'POST', url: 'https://example.com/api/bg' });
			(cfEvent as any).platform = { ctx: { waitUntil: cfWaitUntil } };

			const handler = yaxaEndpoint({
				handle: async (ctx) => {
					ctx.waitUntil(Promise.resolve('done'));
					return { ok: true };
				}
			});

			const res1 = await handler(cfEvent);
			expect(res1.status).toBe(200);
			expect(cfWaitUntil).toHaveBeenCalledTimes(1);

			const vercelWaitUntil = vi.fn();
			const vercelEvent = createMockRequestEvent({
				method: 'POST',
				url: 'https://example.com/api/bg'
			});
			(vercelEvent as any).platform = { context: { waitUntil: vercelWaitUntil } };

			const res2 = await handler(vercelEvent);
			expect(res2.status).toBe(200);
			expect(vercelWaitUntil).toHaveBeenCalledTimes(1);
		});
	});

	describe('requireBearer', () => {
		it('rejects missing or invalid Bearer tokens and attaches principal on verify', async () => {
			const staticGuard = requireBearer({ tokens: ['secret_mobile_key'] });

			const missingRes = (await staticGuard(createMockRequestEvent())) as Response;
			expect(missingRes.status).toBe(401);
			expect(missingRes.headers.get('WWW-Authenticate')).toBe('Bearer');

			const badRes = (await staticGuard(
				createMockRequestEvent({ headers: { authorization: 'Bearer wrong_key' } })
			)) as Response;
			expect(badRes.status).toBe(401);
			expect(badRes.headers.get('WWW-Authenticate')).toContain('invalid_token');

			const okEvent = createMockRequestEvent({
				headers: { authorization: 'Bearer secret_mobile_key' }
			});
			expect(await staticGuard(okEvent)).toBeUndefined();
			expect((okEvent.locals as any).bearerToken).toBe('secret_mobile_key');

			const verifyGuard = requireBearer({
				verify: async (token) => (token === 'usr_tok' ? { id: 'usr_mob_1', role: 'member' } : null)
			});
			const mobEvent = createMockRequestEvent({
				headers: { authorization: 'Bearer usr_tok' },
				locals: { user: null }
			});
			expect(await verifyGuard(mobEvent)).toBeUndefined();
			expect((mobEvent.locals as any).user).toEqual({ id: 'usr_mob_1', role: 'member' });
		});
	});

	describe('composeGuards', () => {
		it('executes guards sequentially and halts on first failure', async () => {
			const guard = composeGuards(requireAuth(), requireRole(['admin']));

			// Unauthenticated -> fails on requireAuth with 401
			const eventUnauth = createMockRequestEvent({ locals: { user: null } });
			const res1 = (await guard(eventUnauth)) as Response;
			expect(res1.status).toBe(401);

			// Authenticated but wrong role -> fails on requireRole with 403
			const eventForbidden = createMockRequestEvent({
				locals: { user: { id: 'usr_1', role: 'viewer' } }
			});
			const res2 = (await guard(eventForbidden)) as Response;
			expect(res2.status).toBe(403);

			// Both pass
			const eventOk = createMockRequestEvent({
				locals: { user: { id: 'usr_1', role: 'admin' } }
			});
			const res3 = await guard(eventOk);
			expect(res3).toBeUndefined();
		});
	});
});

describe('Multi-Engine Validation Engine', () => {
	it('validates with Zod schema and extracts parsed data', async () => {
		const schema = z.object({
			email: z.string().email(),
			age: z.number().min(18)
		});

		const valid = await validateData(schema, { email: 'test@example.com', age: 25 });
		expect(valid.success).toBe(true);
		if (valid.success) {
			expect(valid.data.email).toBe('test@example.com');
			expect(valid.data.age).toBe(25);
		}

		const invalid = await validateData(schema, { email: 'bad-email', age: 16 }, 'body');
		expect(invalid.success).toBe(false);
		if (!invalid.success) {
			expect(invalid.invalidParams.length).toBeGreaterThanOrEqual(2);
			expect(invalid.invalidParams[0].name).toContain('body.');
		}
	});

	it('validates with Standard Schema v1 (~standard)', async () => {
		// Mock Standard Schema specification
		const mockStandardSchema = {
			'~standard': {
				version: 1,
				vendor: 'custom',
				validate: (val: any) => {
					if (typeof val === 'string' && val.length > 3) {
						return { value: val.toUpperCase() };
					}
					return {
						issues: [{ path: ['name'], message: 'Name must exceed 3 characters' }]
					};
				}
			}
		};

		const ok = await validateData(mockStandardSchema, 'alice');
		expect(ok.success).toBe(true);
		if (ok.success) expect(ok.data).toBe('ALICE');

		const bad = await validateData(mockStandardSchema, 'al', 'body');
		expect(bad.success).toBe(false);
		if (!bad.success) {
			expect(bad.invalidParams[0].name).toBe('body.name');
			expect(bad.invalidParams[0].reason).toContain('exceed 3 characters');
		}
	});

	it('validates with custom function validator', async () => {
		const validator = (val: any) => {
			if (!val || val.length === 0) {
				return { success: false, error: 'Cannot be empty' };
			}
			return { success: true, data: val };
		};

		const ok = await validateData(validator, 'hello');
		expect(ok.success).toBe(true);

		const bad = await validateData(validator, '');
		expect(bad.success).toBe(false);
	});
});

describe('yaxaEndpoint Higher-Order Pipeline', () => {
	const ItemSchema = z.object({
		title: z.string().min(2),
		price: z.number().positive()
	});

	const QuerySchema = z.object({
		search: z.string().optional()
	});

	it('enforces guards before executing handler', async () => {
		const endpoint = yaxaEndpoint({
			guards: [requireAuth()],
			handle: () => ({ success: true })
		});

		const eventUnauth = createMockRequestEvent({ locals: { user: null } });
		const response = await endpoint(eventUnauth);
		expect(response.status).toBe(401);
		const json = await response.json();
		expect(json.title).toBe('Unauthorized');
	});

	it('returns 422 Problem Details on invalid request body', async () => {
		const endpoint = yaxaEndpoint({
			schema: { body: ItemSchema },
			handle: ({ body }) => body
		});

		const event = createMockRequestEvent({
			method: 'POST',
			body: { title: 'a', price: -5 }
		});

		const response = await endpoint(event);
		expect(response.status).toBe(422);
		expect(response.headers.get('content-type')).toContain('application/problem+json');

		const json = await response.json();
		expect(json.status).toBe(422);
		expect(json.title).toBe('Unprocessable Entity');
		expect(json.invalidParams.length).toBeGreaterThanOrEqual(2);
	});

	it('handles malformed JSON body gracefully with 400 Bad Request', async () => {
		const endpoint = yaxaEndpoint({
			handle: ({ body }) => body
		});

		const event = createMockRequestEvent({
			method: 'POST',
			body: '{ broken json: ',
			headers: { 'content-type': 'application/json' }
		});

		const response = await endpoint(event);
		expect(response.status).toBe(400);
		const json = await response.json();
		expect(json.title).toBe('Bad Request');
	});

	it('executes handler and auto-serializes JSON with typed body, query, and params', async () => {
		const endpoint = yaxaEndpoint({
			status: 201,
			schema: {
				body: ItemSchema,
				query: QuerySchema
			},
			handle: ({ body, query, params, user }) => {
				return {
					created: true,
					item: body,
					q: query.search,
					id: params.id,
					userId: user?.id
				};
			}
		});

		const event = createMockRequestEvent({
			method: 'POST',
			url: 'http://localhost:5173/api/items/item_42?search=svelte',
			params: { id: 'item_42' },
			body: { title: 'Keyboard', price: 99 },
			locals: { user: { id: 'usr_77', role: 'admin' } }
		});

		const response = await endpoint(event);
		expect(response.status).toBe(201);
		expect(response.headers.get('content-type')).toContain('application/json');

		const json = await response.json();
		expect(json.created).toBe(true);
		expect(json.item.title).toBe('Keyboard');
		expect(json.item.price).toBe(99);
		expect(json.q).toBe('svelte');
		expect(json.id).toBe('item_42');
		expect(json.userId).toBe('usr_77');
	});

	it('supports string returns as text/plain and null/void as 204 No Content', async () => {
		const stringEndpoint = yaxaEndpoint({
			handle: () => 'PONG'
		});
		const res1 = await stringEndpoint(createMockRequestEvent());
		expect(res1.status).toBe(200);
		expect(await res1.text()).toBe('PONG');
		expect(res1.headers.get('content-type')).toContain('text/plain');

		const voidEndpoint = yaxaEndpoint({
			handle: () => undefined
		});
		const res2 = await voidEndpoint(createMockRequestEvent());
		expect(res2.status).toBe(204);
	});

	it('passes through custom Response instances without modification', async () => {
		const customEndpoint = yaxaEndpoint({
			handle: () =>
				new Response('Custom CSV Content', {
					status: 200,
					headers: { 'content-type': 'text/csv' }
				})
		});

		const response = await customEndpoint(createMockRequestEvent());
		expect(response.status).toBe(200);
		expect(response.headers.get('content-type')).toBe('text/csv');
		expect(await response.text()).toBe('Custom CSV Content');
	});

	it('supports interceptors for request timing and header enrichment', async () => {
		const endpoint = yaxaEndpoint({
			interceptors: [
				async (_ctx, next) => {
					const res = await next();
					res.headers.set('x-yaxa-intercepted', 'true');
					return res;
				}
			],
			handle: () => ({ ok: true })
		});

		const response = await endpoint(createMockRequestEvent());
		expect(response.headers.get('x-yaxa-intercepted')).toBe('true');
	});

	it('sanitizes unexpected internal 500 errors without leaking stack traces or sensitive strings', async () => {
		const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

		const failingEndpoint = yaxaEndpoint({
			handle: () => {
				throw new Error('Database password leak: secret123456');
			}
		});

		const response = await failingEndpoint(createMockRequestEvent());
		expect(response.status).toBe(500);
		expect(response.headers.get('content-type')).toContain('application/problem+json');

		const json = await response.json();
		expect(json.title).toBe('Internal Server Error');
		expect(json.detail).not.toContain('secret123456');

		errorSpy.mockRestore();
	});

	it('attaches _yaxaConfig metadata for runtime reflection and OpenAPI discovery', () => {
		const config = {
			summary: 'Create Project',
			description: 'Creates a new user project',
			tags: ['Projects'],
			handle: () => ({})
		};

		const endpoint = yaxaEndpoint(config);
		expect(endpoint._yaxaConfig).toBeDefined();
		expect(endpoint._yaxaConfig.summary).toBe('Create Project');
		expect(endpoint._yaxaConfig.tags).toEqual(['Projects']);
	});
});
