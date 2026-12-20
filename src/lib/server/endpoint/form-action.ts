import { fail, type RequestEvent } from '@sveltejs/kit';
import { createRequestLogger } from '../observability/logger.js';
import { resolveTraceContext } from '../observability/trace.js';
import type { YaxaLogger, YaxaLoggerOptions } from '../observability/types.js';
import { validateData } from './validate.js';
import { waitUntil } from './wait-until.js';
import type { Guard, InferValidatorOutput } from './types.js';

export interface YaxaFormActionContext<TData = any> {
	event: RequestEvent;
	request: Request;
	url: URL;
	locals: App.Locals;
	data: TData;
	formData: FormData;
	user: any;
	session: any;
	orgId: string | null;
	requestId: string;
	traceId: string;
	logger: YaxaLogger;
	waitUntil: (promise: Promise<unknown>) => void;
}

export interface YaxaFormActionConfig<TSchema = any, TResult = any> {
	/** Sequence of declarative guards (`requireAuth()`, `requireRole()`, `requireCan()`, `rateLimit()`, etc.). */
	guards?: Guard[];
	/** Optional Standard Schema v1 / Zod / custom validator for FormData values. */
	schema?: TSchema;
	/** Optional logger configuration. */
	loggerOptions?: YaxaLoggerOptions;
	/** Progressive-enhancement action handler. */
	handle: (
		context: YaxaFormActionContext<InferValidatorOutput<TSchema>>
	) => Promise<TResult> | TResult;
}

function formDataToObject(formData: FormData): Record<string, unknown> {
	const result: Record<string, unknown> = {};
	for (const key of formData.keys()) {
		const values = formData.getAll(key);
		result[key] = values.length > 1 ? values : values[0];
	}
	return result;
}

/**
 * Progressive-enhancement SvelteKit Form Action wrapper (`+page.server.ts`).
 * Runs `guards`, parses & validates `FormData` with Standard Schema / Zod, and returns typed
 * SvelteKit `fail(422, { fieldErrors, invalidParams, values })` on validation failure.
 */
export function yaxaFormAction<TSchema = any, TResult = any>(
	config: YaxaFormActionConfig<TSchema, TResult>
) {
	return async (event: RequestEvent) => {
		const { request, url, locals } = event;
		const trace = resolveTraceContext(
			request.headers.get('traceparent'),
			(locals as any)?.requestId || request.headers.get('x-request-id')
		);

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

		// 1. Run declarative guards
		if (config.guards && config.guards.length > 0) {
			for (const guard of config.guards) {
				const guardRes = await guard(event);
				if (guardRes instanceof Response) {
					let problem: any;
					try {
						problem = await guardRes.clone().json();
					} catch {
						problem = { status: guardRes.status, title: guardRes.statusText || 'Action Denied' };
					}
					return fail(guardRes.status, {
						problem,
						error: problem?.detail || problem?.title || 'Action Denied'
					});
				}
			}
		}

		// 2. Parse & validate FormData
		const formData = await request.formData();
		const rawValues = formDataToObject(formData);
		let validatedData: unknown = rawValues;

		if (config.schema) {
			const outcome = await validateData(config.schema, rawValues, 'form');
			if (!outcome.success) {
				const fieldErrors: Record<string, string> = {};
				for (const item of outcome.invalidParams) {
					const field = item.name.replace(/^form\./, '');
					if (!fieldErrors[field]) {
						fieldErrors[field] = item.reason;
					}
				}
				return fail(422, {
					fieldErrors,
					invalidParams: outcome.invalidParams,
					values: rawValues
				});
			}
			validatedData = outcome.data;
		}

		// 3. Execute business handler
		return config.handle({
			event,
			request,
			url,
			locals,
			data: validatedData as InferValidatorOutput<TSchema>,
			formData,
			user,
			session,
			orgId,
			requestId: trace.requestId,
			traceId: trace.traceId,
			logger,
			waitUntil: (promise: Promise<unknown>) => waitUntil(event, promise)
		});
	};
}
