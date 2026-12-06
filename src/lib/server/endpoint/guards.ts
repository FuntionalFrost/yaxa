import type { RequestEvent } from '@sveltejs/kit';
import { redirect } from '@sveltejs/kit';
import { problemResponse } from './problem.js';
import type { Guard } from './types.js';

export interface RequireAuthOptions {
	/**
	 * If provided, unauthorized users are redirected with 303 instead of receiving 401 JSON.
	 * (Useful for dashboard/form routes).
	 */
	redirect?: string;
	/**
	 * Custom error message for the RFC 7807 detail.
	 */
	detail?: string;
}

export interface YaxaGuardMetadata {
	type: 'auth' | 'role' | 'rateLimit' | 'csrf' | string;
	roles?: string[];
	options?: any;
}

/**
 * Declarative Guard: Enforces that the request has an active authenticated user in `event.locals.user`.
 */
export function requireAuth(options: RequireAuthOptions = {}): Guard {
	const guard: Guard = (event: RequestEvent) => {
		const user = (event.locals as any)?.user;

		if (!user) {
			if (options.redirect) {
				const returnTo = encodeURIComponent(event.url.pathname + event.url.search);
				const target = options.redirect.includes('?')
					? `${options.redirect}&returnTo=${returnTo}`
					: `${options.redirect}?returnTo=${returnTo}`;
				throw redirect(303, target);
			}

			return problemResponse({
				status: 401,
				title: 'Unauthorized',
				detail: options.detail || 'Authentication required to access this endpoint.',
				type: 'https://yaxa.dev/errors/unauthorized'
			});
		}
	};

	(guard as any)._yaxaGuard = {
		type: 'auth',
		options
	} as YaxaGuardMetadata;

	return guard;
}

export interface RequireRoleOptions {
	detail?: string;
}

/**
 * Declarative Guard: Enforces that the active user/member possesses one of the allowed roles.
 * Checks `event.locals.user.role`, `event.locals.member.role`, and `event.locals.orgRole`.
 */
export function requireRole(roles: string | string[], options: RequireRoleOptions = {}): Guard {
	const allowedRoles = Array.isArray(roles) ? roles : [roles];

	const guard: Guard = (event: RequestEvent) => {
		const locals = event.locals as any;
		const user = locals?.user;

		if (!user) {
			return problemResponse({
				status: 401,
				title: 'Unauthorized',
				detail: 'Authentication required before role verification.'
			});
		}

		const userRole = user.role;
		const memberRole = locals.member?.role || locals.orgRole;

		const hasRole =
			(userRole && allowedRoles.includes(userRole)) ||
			(memberRole && allowedRoles.includes(memberRole));

		if (!hasRole) {
			return problemResponse({
				status: 403,
				title: 'Forbidden',
				detail:
					options.detail ||
					`Insufficient permissions. Requires one of: [${allowedRoles.join(', ')}].`,
				type: 'https://yaxa.dev/errors/forbidden',
				requiredRoles: allowedRoles
			});
		}
	};

	(guard as any)._yaxaGuard = {
		type: 'role',
		roles: allowedRoles,
		options
	} as YaxaGuardMetadata;

	return guard;
}

export interface RateLimitResult {
	allowed: boolean;
	remaining: number;
	/** Unix timestamp in milliseconds when the current window resets. */
	resetAt: number;
}

export interface RateLimitStore {
	consume: (
		key: string,
		points: number,
		windowMs: number
	) => Promise<RateLimitResult> | RateLimitResult;
}

export interface RateLimitOptions {
	/**
	 * Maximum allowed requests within the time window. Default: 60.
	 */
	points?: number;
	/**
	 * Window duration in seconds. Default: 60.
	 */
	windowSeconds?: number;
	/**
	 * Optional distributed rate-limit store (e.g. Redis / Upstash / KV).
	 * Defaults to an in-memory per-process `MemoryRateLimitStore`.
	 */
	store?: RateLimitStore;
	/**
	 * Trust reverse-proxy IP headers (`cf-connecting-ip`, `x-vercel-forwarded-for`,
	 * `x-nf-client-connection-ip`, `x-real-ip`, `x-forwarded-for`) ahead of `event.getClientAddress()`.
	 * Keep `false` on direct Node/Bun deployments unless behind a proxy that strips client-supplied headers.
	 * @default false
	 */
	trustProxy?: boolean;
	/**
	 * Custom cache key generator. Defaults to authenticated user ID or client IP address.
	 */
	keyGenerator?: (event: RequestEvent) => string;
	/**
	 * Custom error message.
	 */
	detail?: string;
}

interface RateLimitBucket {
	tokens: number;
	resetAt: number;
}

export class MemoryRateLimitStore implements RateLimitStore {
	private buckets = new Map<string, RateLimitBucket>();

	private pruneExpired(now: number): void {
		for (const [key, bucket] of this.buckets.entries()) {
			if (bucket.resetAt <= now) {
				this.buckets.delete(key);
			}
		}
	}

	consume(key: string, points: number, windowMs: number): RateLimitResult {
		const now = Date.now();
		if (this.buckets.size >= 500) {
			this.pruneExpired(now);
		}

		let bucket = this.buckets.get(key);

		if (!bucket || bucket.resetAt <= now) {
			bucket = { tokens: Math.max(0, points - 1), resetAt: now + windowMs };
			this.buckets.set(key, bucket);
			return { allowed: true, remaining: bucket.tokens, resetAt: bucket.resetAt };
		}

		if (bucket.tokens <= 0) {
			return { allowed: false, remaining: 0, resetAt: bucket.resetAt };
		}

		bucket.tokens -= 1;
		return { allowed: true, remaining: bucket.tokens, resetAt: bucket.resetAt };
	}
}

const defaultMemoryRateLimitStore = new MemoryRateLimitStore();

function extractProxyIp(request: Request): string | null {
	return (
		request.headers.get('cf-connecting-ip') ||
		request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ||
		request.headers.get('x-nf-client-connection-ip') ||
		request.headers.get('x-real-ip') ||
		request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
		null
	);
}

/**
 * Declarative Guard: Sliding-window rate limiter with pluggable `RateLimitStore`.
 * Defaults to an in-memory store; pass `store` for distributed serverless deployments.
 * Returns 429 Too Many Requests with a `Retry-After` header when exceeded.
 */
export function rateLimit(options: RateLimitOptions = {}): Guard {
	const points = options.points ?? 60;
	const windowMs = (options.windowSeconds ?? 60) * 1000;
	const store = options.store ?? defaultMemoryRateLimitStore;

	const guard: Guard = async (event: RequestEvent) => {
		let key: string;
		if (options.keyGenerator) {
			key = options.keyGenerator(event);
		} else {
			const userId = (event.locals as any)?.user?.id;
			let directIp: string | null = null;
			try {
				if (typeof event.getClientAddress === 'function') {
					directIp = event.getClientAddress() || null;
				}
			} catch {
				// Fallback when running in environments without getClientAddress
			}
			const proxyIp = extractProxyIp(event.request);
			const ip = (options.trustProxy ? proxyIp || directIp : directIp || proxyIp) || '127.0.0.1';

			key = userId ? `user:${userId}` : `ip:${ip}`;
		}

		const result = await store.consume(key, points, windowMs);

		if (!result.allowed) {
			const now = Date.now();
			const retryAfterSeconds = Math.max(1, Math.ceil((result.resetAt - now) / 1000));
			return problemResponse({
				status: 429,
				title: 'Too Many Requests',
				detail: options.detail || `Rate limit exceeded. Try again in ${retryAfterSeconds} seconds.`,
				type: 'https://yaxa.dev/errors/rate-limit-exceeded',
				headers: {
					'Retry-After': String(retryAfterSeconds),
					'X-RateLimit-Limit': String(points),
					'X-RateLimit-Remaining': '0',
					'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000))
				}
			});
		}
	};

	(guard as any)._yaxaGuard = {
		type: 'rateLimit',
		options: { points, windowSeconds: options.windowSeconds ?? 60 }
	} as YaxaGuardMetadata;

	return guard;
}

export interface RequireBearerOptions {
	/**
	 * Custom verifier receiving the extracted Bearer token.
	 * Return `true` or a user/principal object (attached to `event.locals.user` if unset) to allow,
	 * or `false` / `null` / `undefined` to reject with `401 Unauthorized`.
	 */
	verify?: (
		token: string,
		event: RequestEvent
	) =>
		| Promise<boolean | Record<string, any> | null | undefined>
		| boolean
		| Record<string, any>
		| null
		| undefined;
	/**
	 * Static list of accepted Bearer tokens (compared in constant time).
	 */
	tokens?: string[];
	/**
	 * Custom RFC 7807 detail message on failure.
	 */
	detail?: string;
}

function timingSafeStringEqual(a: string, b: string): boolean {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) {
		diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	}
	return diff === 0;
}

/**
 * Declarative Guard: Enforces `Authorization: Bearer <token>` authentication for mobile,
 * CLI, or machine-to-machine API endpoints.
 */
export function requireBearer(options: RequireBearerOptions = {}): Guard {
	const guard: Guard = async (event: RequestEvent) => {
		const authHeader = event.request.headers.get('authorization') || '';
		const match = authHeader.match(/^Bearer\s+(.+)$/i);
		const token = match?.[1]?.trim();

		if (!token) {
			return problemResponse({
				status: 401,
				title: 'Unauthorized',
				detail: options.detail || 'Bearer authorization token is required.',
				type: 'https://yaxa.dev/errors/unauthorized',
				headers: {
					'WWW-Authenticate': 'Bearer'
				}
			});
		}

		let authorized = false;
		let resolvedPrincipal: Record<string, any> | null = null;

		if (options.tokens && options.tokens.length > 0) {
			for (const candidate of options.tokens) {
				if (timingSafeStringEqual(token, candidate)) {
					authorized = true;
				}
			}
		}

		if (options.verify) {
			const verified = await options.verify(token, event);
			if (verified && typeof verified === 'object') {
				authorized = true;
				resolvedPrincipal = verified;
			} else if (verified === true) {
				authorized = true;
			} else if (!options.tokens || options.tokens.length === 0) {
				authorized = false;
			}
		} else if (!options.tokens || options.tokens.length === 0) {
			authorized = true;
		}

		if (!authorized) {
			return problemResponse({
				status: 401,
				title: 'Unauthorized',
				detail: options.detail || 'Invalid or expired Bearer authorization token.',
				type: 'https://yaxa.dev/errors/unauthorized',
				headers: {
					'WWW-Authenticate': 'Bearer error="invalid_token"'
				}
			});
		}

		if (event.locals && typeof event.locals === 'object') {
			(event.locals as any).bearerToken = token;
			if (resolvedPrincipal && !(event.locals as any).user) {
				(event.locals as any).user = resolvedPrincipal;
			}
		}
	};

	(guard as any)._yaxaGuard = {
		type: 'bearer',
		options: {}
	} as YaxaGuardMetadata;

	return guard;
}

export interface CsrfGuardOptions {
	/**
	 * Additional trusted origins allowed to make state-changing requests
	 * (e.g. ['https://app.example.com']). The request's own origin (`event.url.origin`)
	 * is always trusted automatically.
	 */
	trustedOrigins?: string[];
	/**
	 * When true, also requires a double-submit CSRF token where the header
	 * (default `x-csrf-token`) matches the cookie (default `yaxa_csrf`).
	 * @default false
	 */
	requireToken?: boolean;
	/**
	 * Header name for double-submit token verification.
	 * @default 'x-csrf-token'
	 */
	headerName?: string;
	/**
	 * Cookie name for double-submit token verification.
	 * @default 'yaxa_csrf'
	 */
	cookieName?: string;
	/**
	 * HTTP methods exempt from CSRF verification.
	 * @default ['GET', 'HEAD', 'OPTIONS']
	 */
	safeMethods?: string[];
	/**
	 * Skip CSRF checks when an `Authorization: Bearer <token>` header is present
	 * (useful for mobile/CLI clients that do not use ambient browser cookies).
	 * @default true
	 */
	allowBearer?: boolean;
	/**
	 * Custom RFC 7807 detail message on failure.
	 */
	detail?: string;
}

/**
 * Declarative Guard: Enforces Cross-Site Request Forgery (CSRF) protection on state-changing requests
 * via Origin/Referer host verification and optional double-submit token matching.
 */
export function csrfGuard(options: CsrfGuardOptions = {}): Guard {
	const safeMethods = (options.safeMethods ?? ['GET', 'HEAD', 'OPTIONS']).map((m) =>
		m.toUpperCase()
	);
	const headerName = options.headerName ?? 'x-csrf-token';
	const cookieName = options.cookieName ?? 'yaxa_csrf';
	const allowBearer = options.allowBearer ?? true;

	const guard: Guard = (event: RequestEvent) => {
		const method = event.request.method.toUpperCase();
		if (safeMethods.includes(method)) {
			return;
		}

		if (allowBearer) {
			const authHeader = event.request.headers.get('authorization') || '';
			if (/^Bearer\s+\S+/i.test(authHeader)) {
				return;
			}
		}

		const allowedOrigins = new Set<string>([event.url.origin, ...(options.trustedOrigins ?? [])]);

		const originHeader = event.request.headers.get('origin');
		const refererHeader = event.request.headers.get('referer');

		let sourceOrigin: string | null = originHeader;
		if (!sourceOrigin && refererHeader) {
			try {
				sourceOrigin = new URL(refererHeader).origin;
			} catch {
				sourceOrigin = null;
			}
		}

		if (!sourceOrigin || !allowedOrigins.has(sourceOrigin)) {
			return problemResponse({
				status: 403,
				title: 'Forbidden',
				detail:
					options.detail ||
					'CSRF verification failed: request origin does not match trusted origin.',
				type: 'https://yaxa.dev/errors/csrf-origin-mismatch'
			});
		}

		if (options.requireToken) {
			const headerToken = event.request.headers.get(headerName);
			const cookieToken = event.cookies?.get?.(cookieName);

			if (!headerToken || !cookieToken || headerToken !== cookieToken) {
				return problemResponse({
					status: 403,
					title: 'Forbidden',
					detail:
						options.detail ||
						'CSRF verification failed: missing or invalid double-submit CSRF token.',
					type: 'https://yaxa.dev/errors/csrf-token-invalid'
				});
			}
		}
	};

	(guard as any)._yaxaGuard = {
		type: 'csrf',
		options
	} as YaxaGuardMetadata;

	return guard;
}

/**
 * Combines multiple guards into a single composite guard.
 */
export function composeGuards(...guards: Guard[]): Guard {
	return async (event: RequestEvent) => {
		for (const guard of guards) {
			const result = await guard(event);
			if (result) return result;
		}
	};
}
