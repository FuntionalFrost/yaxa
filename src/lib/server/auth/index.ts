import { betterAuth, type BetterAuthOptions } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { organization, twoFactor } from 'better-auth/plugins';
import { schemaPg, schemaSqlite, getDb, type AnyDb, type DbDriver } from '../db/index.js';

export interface YaxaAuthConfig {
	db?: AnyDb;
	driver?: DbDriver;
	/** Cloudflare D1 database binding when `driver: 'd1'`. */
	d1?: any;
	/** Optional environment lookup map (e.g. `event.platform.env` on Cloudflare Workers). */
	env?: Record<string, string | undefined>;
	secret?: string;
	baseURL?: string;
	organization?: {
		enabled?: boolean;
		allowUserToCreateOrganization?: boolean;
		creatorRole?: 'owner' | 'admin';
		membershipLimit?: number;
	};
	passkey?: {
		enabled?: boolean;
		rpID?: string;
		rpName?: string;
		origin?: string;
	};
	twoFactor?: {
		enabled?: boolean;
		issuer?: string;
		otpOptions?: {
			digits?: number;
			period?: number;
		};
	};
	socialProviders?: {
		github?: {
			clientId: string;
			clientSecret: string;
		};
		google?: {
			clientId: string;
			clientSecret: string;
		};
		discord?: {
			clientId: string;
			clientSecret: string;
		};
	};
	emailAndPassword?: {
		enabled: boolean;
		requireEmailVerification?: boolean;
		sendResetPassword?: (data: { user: any; url: string; token: string }) => Promise<void>;
		sendEmailVerification?: (data: { user: any; url: string; token: string }) => Promise<void>;
	};
	magicLink?: {
		enabled: boolean;
		sendMagicLink?: (data: { email: string; token: string; url: string }) => Promise<void>;
	};
}

/**
 * Creates and initializes a Better-Auth instance pre-configured for Yaxa, Drizzle, Multi-Tenant Organizations, and 2FA.
 */
export function createYaxaAuth(config: YaxaAuthConfig = {}) {
	const procEnv = typeof process !== 'undefined' ? process.env : undefined;
	const lookupEnv = (key: string) => config.env?.[key] ?? procEnv?.[key];

	const driver =
		config.driver ||
		(config.d1 ? 'd1' : undefined) ||
		(lookupEnv('DATABASE_DRIVER') as DbDriver) ||
		'neon';

	const database =
		config.db ||
		getDb(
			config.env || config.d1 || config.driver
				? { driver, d1: config.d1, env: config.env }
				: undefined
		);

	const plugins: any[] = [];
	if (config.organization?.enabled ?? true) {
		plugins.push(
			organization({
				allowUserToCreateOrganization: config.organization?.allowUserToCreateOrganization ?? true,
				creatorRole: config.organization?.creatorRole ?? 'owner',
				membershipLimit: config.organization?.membershipLimit
			})
		);
	}

	if (config.twoFactor?.enabled ?? true) {
		plugins.push(
			twoFactor({
				issuer: config.twoFactor?.issuer || lookupEnv('PUBLIC_APP_NAME') || 'App',
				otpOptions: config.twoFactor?.otpOptions
			})
		);
	}

	const authOptions: BetterAuthOptions = {
		secret:
			config.secret ||
			lookupEnv('BETTER_AUTH_SECRET') ||
			'yaxa-default-super-secret-key-change-in-prod-123456789',
		baseURL:
			config.baseURL ||
			lookupEnv('PUBLIC_APP_URL') ||
			lookupEnv('BETTER_AUTH_URL') ||
			'http://localhost:5173',
		database: drizzleAdapter(database as any, {
			provider: driver === 'neon' ? 'pg' : 'sqlite',
			schema: driver === 'neon' ? schemaPg : schemaSqlite
		}),
		plugins,
		emailAndPassword: {
			enabled: config.emailAndPassword?.enabled ?? true,
			requireEmailVerification: config.emailAndPassword?.requireEmailVerification ?? false,
			sendResetPassword: config.emailAndPassword?.sendResetPassword
		},
		socialProviders: {
			...(config.socialProviders?.github
				? {
						github: {
							clientId: config.socialProviders.github.clientId,
							clientSecret: config.socialProviders.github.clientSecret
						}
					}
				: typeof process !== 'undefined' &&
					  process.env.GITHUB_CLIENT_ID &&
					  process.env.GITHUB_CLIENT_SECRET
					? {
							github: {
								clientId: process.env.GITHUB_CLIENT_ID,
								clientSecret: process.env.GITHUB_CLIENT_SECRET
							}
						}
					: {}),
			...(config.socialProviders?.google
				? {
						google: {
							clientId: config.socialProviders.google.clientId,
							clientSecret: config.socialProviders.google.clientSecret
						}
					}
				: typeof process !== 'undefined' &&
					  process.env.GOOGLE_CLIENT_ID &&
					  process.env.GOOGLE_CLIENT_SECRET
					? {
							google: {
								clientId: process.env.GOOGLE_CLIENT_ID,
								clientSecret: process.env.GOOGLE_CLIENT_SECRET
							}
						}
					: {})
		}
	};

	return betterAuth(authOptions);
}

export type YaxaAuth = ReturnType<typeof createYaxaAuth>;
export { createYaxaAuthHook } from './hook.js';
export type { YaxaAuthHookOptions } from './hook.js';
