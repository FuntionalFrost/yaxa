import type { Handle } from '@sveltejs/kit/hooks';

export interface CorsOptions {
	/**
	 * Allowed origins (`'*'` or explicit list like `['https://app.example.com', 'capacitor://localhost']`).
	 * @default '*'
	 */
	allowedOrigins?: string[] | '*';
	/**
	 * Allow credentials (cookies / Authorization headers). When `true` and `allowedOrigins` is `'*'`,
	 * the incoming `Origin` header is echoed back rather than literal `'*'`.
	 * @default false
	 */
	allowCredentials?: boolean;
	/**
	 * Allowed HTTP methods for CORS requests.
	 * @default ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
	 */
	allowedMethods?: string[];
	/**
	 * Allowed request headers.
	 * @default ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Organization-Id', 'X-Request-Id', 'Traceparent']
	 */
	allowedHeaders?: string[];
	/**
	 * Additional response headers exposed to browser clients.
	 */
	exposedHeaders?: string[];
	/**
	 * Preflight cache duration in seconds.
	 * @default 86400
	 */
	maxAge?: number;
	/**
	 * Optional URL pathname prefix to scope CORS handling (e.g. `'/api'`).
	 */
	pathPrefix?: string;
}

const DEFAULT_METHODS = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];
const DEFAULT_HEADERS = [
	'Content-Type',
	'Authorization',
	'X-CSRF-Token',
	'X-Organization-Id',
	'X-Request-Id',
	'Traceparent'
];

/**
 * Computes CORS response headers for a given `Origin` header and `CorsOptions`.
 */
export function buildCorsHeaders(
	origin: string | null,
	options: CorsOptions = {}
): Record<string, string> {
	const allowedOrigins = options.allowedOrigins ?? '*';
	const allowCredentials = options.allowCredentials ?? false;
	const headers: Record<string, string> = {};

	let allowOriginValue: string | null = null;
	if (allowedOrigins === '*') {
		allowOriginValue = allowCredentials && origin ? origin : '*';
	} else if (origin && allowedOrigins.includes(origin)) {
		allowOriginValue = origin;
	}

	if (!allowOriginValue) {
		return headers;
	}

	headers['access-control-allow-origin'] = allowOriginValue;
	if (allowOriginValue !== '*') {
		headers['vary'] = 'Origin';
	}

	if (allowCredentials) {
		headers['access-control-allow-credentials'] = 'true';
	}

	headers['access-control-allow-methods'] = (options.allowedMethods ?? DEFAULT_METHODS).join(', ');
	headers['access-control-allow-headers'] = (options.allowedHeaders ?? DEFAULT_HEADERS).join(', ');

	if (options.exposedHeaders && options.exposedHeaders.length > 0) {
		headers['access-control-expose-headers'] = options.exposedHeaders.join(', ');
	}

	if (options.maxAge !== undefined) {
		headers['access-control-max-age'] = String(options.maxAge);
	} else {
		headers['access-control-max-age'] = '86400';
	}

	return headers;
}

/**
 * SvelteKit `Handle` hook that responds to CORS preflight (`OPTIONS`) requests
 * and attaches `Access-Control-*` headers for mobile WebViews (Capacitor/Ionic) or external clients.
 */
export function createCorsHook(options: CorsOptions = {}): Handle {
	return async ({ event, resolve }) => {
		if (options.pathPrefix && !event.url.pathname.startsWith(options.pathPrefix)) {
			return resolve(event);
		}

		const origin = event.request.headers.get('origin');
		const corsHeaders = buildCorsHeaders(origin, options);

		if (event.request.method.toUpperCase() === 'OPTIONS' && origin) {
			return new Response(null, {
				status: 204,
				headers: corsHeaders
			});
		}

		const response = await resolve(event);
		if (Object.keys(corsHeaders).length === 0) {
			return response;
		}

		const headers = new Headers(response.headers);
		for (const [k, v] of Object.entries(corsHeaders)) {
			if (k === 'vary') {
				const existing = headers.get('vary');
				headers.set('vary', existing && !existing.includes('Origin') ? `${existing}, Origin` : v);
			} else if (!headers.has(k)) {
				headers.set(k, v);
			}
		}

		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers
		});
	};
}
