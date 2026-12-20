import type { RequestEvent, RequestHandler } from '@sveltejs/kit';
import { isProblemDetails, problemResponse } from './problem.js';
import { validateData } from './validate.js';
import { globalApiRegistry } from '../openapi/registry.js';
import { resolveTraceContext } from '../observability/trace.js';
import { createServerTiming } from '../observability/timing.js';
import { createRequestLogger } from '../observability/logger.js';
import { waitUntil } from './wait-until.js';
import { createIdempotencyInterceptor } from './idempotency.js';
import type { YaxaEndpointConfig, YaxaEndpointContext, InferValidatorOutput } from './types.js';

/**
 * Parses URLSearchParams into a plain key-value object.
 * Duplicate keys are parsed into arrays.
 */
function parseSearchParamsToObject(searchParams: URLSearchParams): Record<string, any> {
	const result: Record<string, any> = {};
	for (const key of searchParams.keys()) {
		const allValues = searchParams.getAll(key);
		if (allValues.length > 1) {
			result[key] = allValues;
		} else if (allValues.length === 1) {
			result[key] = allValues[0];
		}
	}
	return result;
}

/**
 * Safely parses request body based on Content-Type.
 */
async function parseRequestBody(
	request: Request
): Promise<{ ok: true; body: any } | { ok: false; response: Response }> {
	const contentType = request.headers.get('content-type') || '';

	if (contentType.includes('application/json')) {
		try {
			const text = await request.text();
			if (!text.trim()) {
				return { ok: true, body: undefined };
			}
			return { ok: true, body: JSON.parse(text) };
		} catch {
			return {
				ok: false,
				response: problemResponse({
					status: 400,
					title: 'Bad Request',
					detail: 'Malformed JSON payload in request body.',
					type: 'https://yaxa.dev/errors/malformed-json'
				})
			};
		}
	}

	if (
		contentType.includes('application/x-www-form-urlencoded') ||
		contentType.includes('multipart/form-data')
	) {
		try {
			const formData = await request.formData();
			const formObj: Record<string, any> = {};
			formData.forEach((val, key) => {
				if (key in formObj) {
					if (Array.isArray(formObj[key])) {
						formObj[key].push(val);
					} else {
						formObj[key] = [formObj[key], val];
					}
				} else {
					formObj[key] = val;
				}
			});
			return { ok: true, body: formObj };
		} catch {
			return {
				ok: false,
				response: problemResponse({
					status: 400,
					title: 'Bad Request',
					detail: 'Malformed form-data in request body.'
				})
			};
		}
	}

	// Plain text or other payloads
	try {
		const text = await request.text();
		return { ok: true, body: text ? text : undefined };
	} catch {
		return { ok: true, body: undefined };
	}
}

/**
 * Wraps SvelteKit +server.ts request handlers into an opinionated,
 * declarative, type-safe execution pipeline with Guards, Multi-Engine
 * Validation, and RFC 7807 Problem Details.
 */
export function yaxaEndpoint<
	TBodySchema = any,
	TQuerySchema = any,
	TParamsSchema = any,
	THeadersSchema = any,
	TResult = any
>(
	config: YaxaEndpointConfig<TBodySchema, TQuerySchema, TParamsSchema, THeadersSchema, TResult>
): RequestHandler & { _yaxaConfig: typeof config } {
	const idempotencyInterceptor = config.idempotency
		? createIdempotencyInterceptor(config.idempotency)
		: null;

	const handler: RequestHandler = async (event: RequestEvent) => {
		const { request, url, locals, params } = event;

		// 0. Initialize Zero-Dependency Observability (W3C Trace Context, Request ID & Server-Timing)
		const trace = resolveTraceContext(
			request.headers.get('traceparent'),
			(locals as any)?.requestId || request.headers.get('x-request-id')
		);
		const timing = createServerTiming();
		const stopTotal = timing.start('total', 'Total Endpoint Execution');

		if (locals && typeof locals === 'object') {
			(locals as any).requestId = trace.requestId;
			(locals as any).traceId = trace.traceId;
		}

		const finalizeResponse = (res: Response, invalidateTags?: string[]): Response => {
			stopTotal();
			const serverTimingHeader = timing.toHeader();
			const uniqueTags =
				res.ok && invalidateTags && invalidateTags.length > 0
					? Array.from(new Set(invalidateTags.map((t) => t.trim()).filter(Boolean)))
					: [];

			try {
				if (!res.headers.has('x-request-id')) {
					res.headers.set('x-request-id', trace.requestId);
				}
				if (!res.headers.has('traceparent')) {
					res.headers.set('traceparent', trace.traceparent);
				}
				if (serverTimingHeader) {
					const existing = res.headers.get('server-timing');
					res.headers.set(
						'server-timing',
						existing ? `${existing}, ${serverTimingHeader}` : serverTimingHeader
					);
				}
				if (uniqueTags.length > 0) {
					const existing = res.headers.get('x-yaxa-invalidate');
					const merged = existing
						? Array.from(
								new Set([...existing.split(',').map((t) => t.trim()), ...uniqueTags])
							).filter(Boolean)
						: uniqueTags;
					res.headers.set('x-yaxa-invalidate', merged.join(', '));
				}
				return res;
			} catch {
				// Fallback if headers are immutable
				const headers = new Headers(res.headers);
				if (!headers.has('x-request-id')) headers.set('x-request-id', trace.requestId);
				if (!headers.has('traceparent')) headers.set('traceparent', trace.traceparent);
				if (serverTimingHeader) {
					const existing = headers.get('server-timing');
					headers.set(
						'server-timing',
						existing ? `${existing}, ${serverTimingHeader}` : serverTimingHeader
					);
				}
				if (uniqueTags.length > 0) {
					const existing = headers.get('x-yaxa-invalidate');
					const merged = existing
						? Array.from(
								new Set([...existing.split(',').map((t) => t.trim()), ...uniqueTags])
							).filter(Boolean)
						: uniqueTags;
					headers.set('x-yaxa-invalidate', merged.join(', '));
				}
				return new Response(res.body, {
					status: res.status,
					statusText: res.statusText,
					headers
				});
			}
		};

		// 1. Execute Declarative Guards in Series
		if (config.guards && config.guards.length > 0) {
			const stopGuards = timing.start('guards', 'Endpoint Guards');
			for (const guard of config.guards) {
				const result = await guard(event);

				if (result instanceof Response) {
					stopGuards();
					return finalizeResponse(result);
				}

				if (isProblemDetails(result)) {
					stopGuards();
					return finalizeResponse(problemResponse(result));
				}

				if (result === false) {
					stopGuards();
					return finalizeResponse(
						problemResponse({
							status: 403,
							title: 'Forbidden',
							detail: 'Access denied by endpoint guard.'
						})
					);
				}
			}
			stopGuards();
		}

		// 2. Parse Raw Inputs
		const rawParams = params || {};
		const rawQuery = parseSearchParamsToObject(url.searchParams);
		const rawHeaders: Record<string, string> = {};
		request.headers.forEach((val, key) => {
			rawHeaders[key.toLowerCase()] = val;
		});

		let rawBody: any;
		if (request.method !== 'GET' && request.method !== 'HEAD') {
			const parsed = await parseRequestBody(request);
			if (!parsed.ok) {
				return finalizeResponse(parsed.response);
			}
			rawBody = parsed.body;
		}

		// 3. Multi-Engine Schema Validation (Standard Schema, Zod, etc.)
		const allInvalidParams: Array<{ name: string; reason: string }> = [];
		let validatedBody: any = rawBody;
		let validatedQuery: any = rawQuery;
		let validatedParams: any = rawParams;
		let validatedHeaders: any = rawHeaders;

		if (config.schema) {
			const stopValidation = timing.start('validation', 'Schema Validation');
			if (config.schema.params) {
				const res = await validateData(config.schema.params, rawParams, 'params');
				if (res.success) validatedParams = res.data;
				else allInvalidParams.push(...res.invalidParams);
			}

			if (config.schema.query) {
				const res = await validateData(config.schema.query, rawQuery, 'query');
				if (res.success) validatedQuery = res.data;
				else allInvalidParams.push(...res.invalidParams);
			}

			if (config.schema.headers) {
				const res = await validateData(config.schema.headers, rawHeaders, 'headers');
				if (res.success) validatedHeaders = res.data;
				else allInvalidParams.push(...res.invalidParams);
			}

			if (config.schema.body && request.method !== 'GET' && request.method !== 'HEAD') {
				const res = await validateData(config.schema.body, rawBody, 'body');
				if (res.success) validatedBody = res.data;
				else allInvalidParams.push(...res.invalidParams);
			}
			stopValidation();
		}

		if (allInvalidParams.length > 0) {
			return finalizeResponse(
				problemResponse({
					status: 422,
					title: 'Unprocessable Entity',
					detail: `Validation failed for ${allInvalidParams.length} parameter(s).`,
					type: 'https://yaxa.dev/errors/validation-failed',
					invalidParams: allInvalidParams
				})
			);
		}

		// 4. Construct Rich Endpoint Context with Bound Logger & Timing
		const user = (locals as any)?.user || null;
		const session = (locals as any)?.session || null;
		const orgId = (locals as any)?.orgId || null;

		const logger = createRequestLogger(
			{
				requestId: trace.requestId,
				traceId: trace.traceId,
				spanId: trace.spanId,
				method: request.method,
				path: url.pathname,
				userId: user?.id || null,
				orgId
			},
			config.loggerOptions
		);

		const context: YaxaEndpointContext<
			InferValidatorOutput<TBodySchema>,
			InferValidatorOutput<TQuerySchema>,
			InferValidatorOutput<TParamsSchema>,
			InferValidatorOutput<THeadersSchema>
		> = {
			event,
			request,
			url,
			locals,
			body: validatedBody as InferValidatorOutput<TBodySchema>,
			query: validatedQuery as InferValidatorOutput<TQuerySchema>,
			params: validatedParams as InferValidatorOutput<TParamsSchema>,
			headers: validatedHeaders as InferValidatorOutput<THeadersSchema>,
			user,
			session,
			orgId,
			requestId: trace.requestId,
			traceId: trace.traceId,
			logger,
			timing,
			waitUntil: (promise: Promise<unknown>) => waitUntil(event, promise)
		};

		// 5. Execute Handler wrapped in Interceptors & Error Boundary
		let handlerResult: any;
		const runHandler = async (): Promise<Response> => {
			const defaultStatus = config.status || 200;
			const stopHandler = timing.start('handler', 'Business Handler');

			let result: any;
			try {
				result = await config.handle(context);
				handlerResult = result;
				stopHandler();
			} catch (err: any) {
				stopHandler();
				// Allow SvelteKit redirects and HTTP errors to bubble up
				if (err && typeof err === 'object' && ('status' in err || 'location' in err)) {
					throw err;
				}

				if (err instanceof Response) {
					return err;
				}

				logger.error('Unhandled endpoint exception', {
					error: err instanceof Error ? err.message : String(err)
				});

				return problemResponse({
					status: 500,
					title: 'Internal Server Error',
					detail: 'An unexpected internal error occurred.',
					type: 'https://yaxa.dev/errors/internal-server-error'
				});
			}

			// 6. Response Auto-Serialization
			if (result instanceof Response) {
				return result;
			}

			if (result === undefined || result === null) {
				return new Response(null, { status: 204 });
			}

			if (typeof result === 'string') {
				return new Response(result, {
					status: defaultStatus,
					headers: { 'content-type': 'text/plain; charset=utf-8' }
				});
			}

			return Response.json(result, { status: defaultStatus });
		};

		// 7. Apply Interceptors (including optional idempotency)
		const interceptors = [
			...(idempotencyInterceptor ? [idempotencyInterceptor] : []),
			...(config.interceptors ?? [])
		];

		const resolveInvalidateTags = (res: Response): string[] | undefined => {
			if (!res.ok || !config.invalidate) return undefined;
			return typeof config.invalidate === 'function'
				? config.invalidate(context, handlerResult)
				: config.invalidate;
		};

		if (interceptors.length > 0) {
			const pipeline = interceptors.reduceRight<() => Promise<Response>>(
				(next, interceptor) => () => interceptor(context, next),
				runHandler
			);
			const interceptedRes = await pipeline();
			return finalizeResponse(interceptedRes, resolveInvalidateTags(interceptedRes));
		}

		const finalRes = await runHandler();
		return finalizeResponse(finalRes, resolveInvalidateTags(finalRes));
	};

	// Attach configuration metadata for runtime reflection and OpenAPI generation (Milestone 3)
	(handler as any)._yaxaConfig = config;

	if (config.path && config.method) {
		globalApiRegistry.register(config.path, { [config.method]: handler });
	}

	return handler as RequestHandler & { _yaxaConfig: typeof config };
}

export * from './types.js';
export * from './problem.js';
export * from './guards.js';
export * from './ratelimit-stores.js';
export * from './wait-until.js';
export * from './validate.js';
export * from './policy.js';
export * from './idempotency.js';
export * from './health.js';
export * from './cron.js';
export * from './form-action.js';
export * from './command.js';
