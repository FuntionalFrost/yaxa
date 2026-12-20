import type { RequestEvent } from '@sveltejs/kit';
import { problemResponse } from './problem.js';
import type { Guard } from './types.js';

export type PolicyRule<TUser = any, TResource = any> = (
	user: TUser,
	resource: TResource
) => boolean | Promise<boolean>;

export type PolicyRules<TUser = any, TResource = any> = Record<
	string,
	PolicyRule<TUser, TResource>
>;

export interface YaxaPolicy<
	TUser = any,
	TResource = any,
	TRules extends PolicyRules<TUser, TResource> = PolicyRules<TUser, TResource>
> {
	readonly rules: TRules;
	can: <K extends keyof TRules & string>(
		action: K,
		user: TUser | null | undefined,
		resource?: TResource
	) => Promise<boolean>;
	authorize: <K extends keyof TRules & string>(
		action: K,
		user: TUser | null | undefined,
		resource?: TResource
	) => Promise<void>;
	guard: <K extends keyof TRules & string>(
		action: K,
		loadResource?: (event: RequestEvent) => TResource | Promise<TResource>
	) => Guard;
}

/**
 * Defines a declarative resource-level authorization policy (RBAC/ABAC).
 *
 * @example
 * ```ts
 * const projectPolicy = definePolicy<User, Project>({
 *   update: (user, project) => project.ownerId === user.id || user.role === 'admin',
 *   delete: (user, project) => project.ownerId === user.id
 * });
 * ```
 */
export function definePolicy<
	TUser = any,
	TResource = any,
	TRules extends PolicyRules<TUser, TResource> = PolicyRules<TUser, TResource>
>(rules: TRules): YaxaPolicy<TUser, TResource, TRules> {
	const can = async <K extends keyof TRules & string>(
		action: K,
		user: TUser | null | undefined,
		resource?: TResource
	): Promise<boolean> => {
		if (!user) return false;
		const rule = rules[action];
		if (typeof rule !== 'function') return false;
		return Boolean(await rule(user, resource as TResource));
	};

	const authorizeFn = async <K extends keyof TRules & string>(
		action: K,
		user: TUser | null | undefined,
		resource?: TResource
	): Promise<void> => {
		if (!user) {
			throw problemResponse({
				status: 401,
				title: 'Unauthorized',
				detail: 'Authentication is required for this action.',
				type: 'https://yaxa.dev/errors/unauthorized'
			});
		}
		const allowed = await can(action, user, resource);
		if (!allowed) {
			throw problemResponse({
				status: 403,
				title: 'Forbidden',
				detail: `You do not have permission to perform '${action}'.`,
				type: 'https://yaxa.dev/errors/forbidden'
			});
		}
	};

	const policy: YaxaPolicy<TUser, TResource, TRules> = {
		rules,
		can,
		authorize: authorizeFn,
		guard: (action, loadResource) => requireCan(policy, action, loadResource)
	};

	return policy;
}

/**
 * Standalone authorization assertion that throws an RFC 7807 401/403 Response if denied.
 */
export async function authorize<
	TUser,
	TResource,
	TRules extends PolicyRules<TUser, TResource>,
	K extends keyof TRules & string
>(
	policy: YaxaPolicy<TUser, TResource, TRules>,
	action: K,
	user: TUser | null | undefined,
	resource?: TResource
): Promise<void> {
	await policy.authorize(action, user, resource);
}

/**
 * Declarative `Guard` enforcing a policy rule against `event.locals.user` and an optional loaded resource.
 */
export function requireCan<
	TUser,
	TResource,
	TRules extends PolicyRules<TUser, TResource>,
	K extends keyof TRules & string
>(
	policy: YaxaPolicy<TUser, TResource, TRules>,
	action: K,
	loadResource?: (event: RequestEvent) => TResource | Promise<TResource>
): Guard {
	const guard: Guard = async (event: RequestEvent) => {
		const user = (event.locals as any)?.user as TUser | null | undefined;
		if (!user) {
			return problemResponse({
				status: 401,
				title: 'Unauthorized',
				detail: 'Authentication is required for this action.',
				type: 'https://yaxa.dev/errors/unauthorized'
			});
		}

		const resource = loadResource ? await loadResource(event) : undefined;
		const allowed = await policy.can(action, user, resource);
		if (!allowed) {
			return problemResponse({
				status: 403,
				title: 'Forbidden',
				detail: `You do not have permission to perform '${action}'.`,
				type: 'https://yaxa.dev/errors/forbidden'
			});
		}
	};

	(guard as any)._meta = { type: 'policy', options: { action } };
	return guard;
}
