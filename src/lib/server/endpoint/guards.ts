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
	 * Custom cache key generator. Defaults to IP address or authenticated user ID.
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

const rateLimitStore = new Map<string, RateLimitBucket>();

// Periodic cleanup of stale rate-limit buckets (every 5 minutes)
if (typeof setInterval !== 'undefined') {
	const timer = setInterval(
		() => {
			const now = Date.now();
			for (const [key, bucket] of rateLimitStore.entries()) {
				if (bucket.resetAt <= now) {
					rateLimitStore.delete(key);
				}
			}
		},
		5 * 60 * 1000
	);
	if (timer && typeof timer === 'object' && 'unref' in timer) {
		(timer as any).unref();
	}
}

/**
 * Declarative Guard: In-memory sliding-window rate limiter.
 * Returns 429 Too Many Requests with a `Retry-After` header when exceeded.
 */
export function rateLimit(options: RateLimitOptions = {}): Guard {
	const points = options.points ?? 60;
	const windowMs = (options.windowSeconds ?? 60) * 1000;

	const guard: Guard = (event: RequestEvent) => {
		let key: string;
		if (options.keyGenerator) {
			key = options.keyGenerator(event);
		} else {
			const userId = (event.locals as any)?.user?.id;
			let clientIp = '127.0.0.1';
			try {
				if (typeof event.getClientAddress === 'function') {
					clientIp = event.getClientAddress();
				}
			} catch {
				// Fallback when running in environments without getClientAddress
			}
			const headerIp =
				event.request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
				event.request.headers.get('x-real-ip');
			const ip = headerIp || clientIp;

			key = userId ? `user:${userId}` : `ip:${ip}`;
		}

		const now = Date.now();
		let bucket = rateLimitStore.get(key);

		if (!bucket || bucket.resetAt <= now) {
			bucket = { tokens: points - 1, resetAt: now + windowMs };
			rateLimitStore.set(key, bucket);
			return;
		}

		if (bucket.tokens <= 0) {
			const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
			return problemResponse({
				status: 429,
				title: 'Too Many Requests',
				detail: options.detail || `Rate limit exceeded. Try again in ${retryAfterSeconds} seconds.`,
				type: 'https://yaxa.dev/errors/rate-limit-exceeded',
				headers: {
					'Retry-After': String(retryAfterSeconds),
					'X-RateLimit-Limit': String(points),
					'X-RateLimit-Remaining': '0',
					'X-RateLimit-Reset': String(Math.ceil(bucket.resetAt / 1000))
				}
			});
		}

		bucket.tokens -= 1;
	};

	(guard as any)._yaxaGuard = {
		type: 'rateLimit',
		options: { points, windowSeconds: options.windowSeconds ?? 60 }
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

	const guard: Guard = (event: RequestEvent) => {
		const method = event.request.method.toUpperCase();
		if (safeMethods.includes(method)) {
			return;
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
