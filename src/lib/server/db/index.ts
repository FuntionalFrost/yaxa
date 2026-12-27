import type { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';
import type { drizzle as drizzleLibsql } from 'drizzle-orm/libsql';
import type { drizzle as drizzleD1 } from 'drizzle-orm/d1';
import * as schemaPg from './schema-pg.js';
import * as schemaSqlite from './schema-sqlite.js';
import type { DbDriver } from './types.js';
import { importOptionalPeer } from '../../utils/optional-peer.js';

export * from './types.js';
export { schemaPg, schemaSqlite };
export {
	parseDataTableQuery,
	createDataTableResponse,
	parseCursorQuery,
	createCursorResponse
} from './pagination.js';
export type {
	DataTableQueryParams,
	DataTableQueryOptions,
	DataTableResponse,
	CursorQueryParams,
	CursorQueryOptions,
	CursorResponse
} from './pagination.js';

export interface DbConfig {
	driver?: DbDriver;
	url?: string;
	authToken?: string;
	/** Cloudflare D1 database binding (from `event.platform.env.DB`) when `driver: 'd1'`. */
	d1?: any;
	/** Optional environment lookup map (e.g. `event.platform.env` on Cloudflare Workers). */
	env?: Record<string, string | undefined>;
}

export type AnyDb =
	| ReturnType<typeof drizzleNeon<typeof schemaPg>>
	| ReturnType<typeof drizzleLibsql<typeof schemaSqlite>>
	| ReturnType<typeof drizzleD1<typeof schemaSqlite>>;

let cachedDb: AnyDb | null = null;

function createUnconfiguredDbProxy(): AnyDb {
	const err = () =>
		new Error(
			'[yaxa-svelte/db] DATABASE_URL is not configured. Set DATABASE_URL in your environment or pass { url } / { d1 } to createDb() / getDb().'
		);
	return new Proxy({} as AnyDb, {
		get(_target, prop) {
			if (prop === 'then' || prop === Symbol.toStringTag) return undefined;
			return () => {
				throw err();
			};
		}
	});
}

function createLazyDbProxy(dbPromise: Promise<AnyDb>): AnyDb {
	const makeChainProxy = (
		ops: Array<{ type: 'get'; prop: string | symbol } | { type: 'call'; args: unknown[] }>
	): any =>
		new Proxy(() => {}, {
			get(_target, prop) {
				if (prop === 'then' || prop === 'catch' || prop === 'finally') {
					const execPromise = dbPromise.then((db) => {
						let cur: any = db;
						let parent: any = db;
						for (const op of ops) {
							if (op.type === 'get') {
								parent = cur;
								cur = cur?.[op.prop];
							} else {
								cur = typeof cur === 'function' ? cur.apply(parent, op.args) : cur;
							}
						}
						return cur;
					});
					return (execPromise as any)[prop].bind(execPromise);
				}
				if (prop === Symbol.toStringTag) return undefined;
				return makeChainProxy([...ops, { type: 'get', prop }]);
			},
			apply(_target, _thisArg, args) {
				return makeChainProxy([...ops, { type: 'call', args }]);
			}
		});

	return new Proxy({} as AnyDb, {
		get(_target, prop) {
			if (prop === 'then' || prop === Symbol.toStringTag) return undefined;
			return makeChainProxy([{ type: 'get', prop }]);
		}
	});
}

function resolveDbConfig(config?: DbConfig) {
	const procEnv = typeof process !== 'undefined' ? process.env : undefined;
	const lookupEnv = (key: string) => config?.env?.[key] ?? procEnv?.[key];

	const driver =
		config?.driver ||
		(config?.d1 ? 'd1' : undefined) ||
		(lookupEnv('DATABASE_DRIVER') as DbDriver) ||
		'neon';

	const url = config?.url || lookupEnv('DATABASE_URL');
	const authToken = config?.authToken || lookupEnv('DATABASE_AUTH_TOKEN');

	return { driver, url, authToken };
}

/**
 * Asynchronously creates or retrieves a Drizzle database client instance using lazy dynamic imports
 * so unused database drivers (`@neondatabase/serverless`, `@libsql/client`, `drizzle-orm/d1`) are
 * never loaded or bundled unless selected.
 */
export async function createDb(config?: DbConfig): Promise<AnyDb> {
	if (cachedDb && !config) {
		return cachedDb;
	}

	const { driver, url, authToken } = resolveDbConfig(config);

	if (driver === 'd1' || config?.d1) {
		if (!config?.d1) {
			throw new Error(
				"[yaxa-svelte/db] Cloudflare D1 binding is not configured. Pass { driver: 'd1', d1: event.platform.env.DB } to createDb()."
			);
		}
		const { drizzle } = await importOptionalPeer<typeof import('drizzle-orm/d1')>(
			'drizzle-orm/d1',
			'Cloudflare D1 database driver'
		);
		return drizzle(config.d1, { schema: schemaSqlite });
	}

	if (!url) {
		throw new Error(
			'[yaxa-svelte/db] DATABASE_URL is not configured. Set DATABASE_URL in your environment or pass { url } / { d1 } to createDb().'
		);
	}

	if (driver === 'turso' || driver === 'sqlite') {
		const [{ createClient }, { drizzle }] = await Promise.all([
			importOptionalPeer<typeof import('@libsql/client')>(
				'@libsql/client',
				'Turso / LibSQL database driver'
			),
			importOptionalPeer<typeof import('drizzle-orm/libsql')>(
				'drizzle-orm/libsql',
				'Turso / LibSQL database driver'
			)
		]);
		const client = createClient({ url, authToken });
		const db = drizzle(client, { schema: schemaSqlite });
		if (!config) cachedDb = db;
		return db;
	}

	// Default to Neon Serverless Postgres
	const [{ neon }, { drizzle }] = await Promise.all([
		importOptionalPeer<typeof import('@neondatabase/serverless')>(
			'@neondatabase/serverless',
			'Neon Serverless Postgres driver'
		),
		importOptionalPeer<typeof import('drizzle-orm/neon-http')>(
			'drizzle-orm/neon-http',
			'Neon Serverless Postgres driver'
		)
	]);
	const sql = neon(url);
	const db = drizzle(sql, { schema: schemaPg });
	if (!config) cachedDb = db;
	return db;
}

/**
 * Synchronously retrieves a Drizzle database client instance (or a lazy-loading proxy when
 * `createDb()` has not been awaited yet). Keeps module initialization safe during `vite build`
 * and avoids static top-level imports of unused database drivers.
 */
export function getDb(config?: DbConfig): AnyDb {
	if (cachedDb && !config) {
		return cachedDb;
	}

	const { driver, url } = resolveDbConfig(config);

	if (driver === 'd1' || config?.d1) {
		if (!config?.d1) {
			return createUnconfiguredDbProxy();
		}
		return createLazyDbProxy(createDb(config));
	}

	if (!url) {
		return createUnconfiguredDbProxy();
	}

	return createLazyDbProxy(createDb(config));
}
