import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';
import { drizzle as drizzleLibsql } from 'drizzle-orm/libsql';
import { drizzle as drizzleD1 } from 'drizzle-orm/d1';
import { neon } from '@neondatabase/serverless';
import { createClient } from '@libsql/client';
import * as schemaPg from './schema-pg.js';
import * as schemaSqlite from './schema-sqlite.js';
import type { DbDriver } from './types.js';

export * from './types.js';
export { schemaPg, schemaSqlite };
export { parseDataTableQuery, createDataTableResponse } from './pagination.js';
export type {
	DataTableQueryParams,
	DataTableQueryOptions,
	DataTableResponse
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
			'[yaxa-svelte/db] DATABASE_URL is not configured. Set DATABASE_URL in your environment or pass { url } / { d1 } to getDb().'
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

/**
 * Creates or retrieves a Drizzle database client instance.
 * Supports switching between Neon (PostgreSQL), Turso (LibSQL/SQLite), and Cloudflare D1.
 */
export function getDb(config?: DbConfig): AnyDb {
	if (cachedDb && !config) {
		return cachedDb;
	}

	const procEnv = typeof process !== 'undefined' ? process.env : undefined;
	const lookupEnv = (key: string) => config?.env?.[key] ?? procEnv?.[key];

	const driver =
		config?.driver ||
		(config?.d1 ? 'd1' : undefined) ||
		(lookupEnv('DATABASE_DRIVER') as DbDriver) ||
		'neon';

	if (driver === 'd1' || config?.d1) {
		if (!config?.d1) {
			return createUnconfiguredDbProxy();
		}
		return drizzleD1(config.d1, { schema: schemaSqlite });
	}

	const url = config?.url || lookupEnv('DATABASE_URL');
	if (!url) {
		return createUnconfiguredDbProxy();
	}

	const authToken = config?.authToken || lookupEnv('DATABASE_AUTH_TOKEN');

	if (driver === 'turso' || driver === 'sqlite') {
		const client = createClient({
			url,
			authToken
		});
		const db = drizzleLibsql(client, { schema: schemaSqlite });
		if (!config) cachedDb = db;
		return db;
	}

	// Default to Neon Serverless Postgres
	const sql = neon(url);
	const db = drizzleNeon(sql, { schema: schemaPg });
	if (!config) cachedDb = db;
	return db;
}
