import { describe, it, expect } from 'vitest';
import { createDb, getDb } from './index.js';

describe('getDb and createDb adapter compatibility', () => {
	it('returns an unconfigured proxy without crashing at module init, then throws on query', () => {
		const prevUrl = process.env.DATABASE_URL;
		delete process.env.DATABASE_URL;
		try {
			const db = getDb({ env: {} });
			expect(db).toBeDefined();
			expect(() => (db as any).select()).toThrow('[yaxa-svelte/db] DATABASE_URL is not configured');
		} finally {
			if (prevUrl !== undefined) {
				process.env.DATABASE_URL = prevUrl;
			}
		}
	});

	it('creates a Cloudflare D1 Drizzle instance lazily via createDb and getDb', async () => {
		const fakeD1 = {
			prepare: () => ({}),
			batch: async () => [],
			exec: async () => ({}),
			dump: async () => new ArrayBuffer(0)
		};

		const asyncDb = await createDb({ driver: 'd1', d1: fakeD1 });
		expect(asyncDb).toBeDefined();
		expect(typeof (asyncDb as any).select).toBe('function');

		const syncDb = getDb({ driver: 'd1', d1: fakeD1 });
		expect(syncDb).toBeDefined();
		expect(typeof (syncDb as any).select).toBe('function');
	});

	it('throws a clear error when createDb is called without DATABASE_URL or D1 binding', async () => {
		const prevUrl = process.env.DATABASE_URL;
		delete process.env.DATABASE_URL;
		try {
			await expect(createDb({ env: {} })).rejects.toThrow(
				'[yaxa-svelte/db] DATABASE_URL is not configured'
			);
			await expect(createDb({ driver: 'd1', env: {} })).rejects.toThrow(
				'[yaxa-svelte/db] Cloudflare D1 binding is not configured'
			);
		} finally {
			if (prevUrl !== undefined) {
				process.env.DATABASE_URL = prevUrl;
			}
		}
	});
});
