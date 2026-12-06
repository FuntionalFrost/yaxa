import { describe, it, expect } from 'vitest';
import { getDb } from './index.js';

describe('getDb adapter compatibility', () => {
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

	it('creates a Cloudflare D1 Drizzle instance when d1 binding is supplied', () => {
		const fakeD1 = {
			prepare: () => ({}),
			batch: async () => [],
			exec: async () => ({}),
			dump: async () => new ArrayBuffer(0)
		};

		const db = getDb({ driver: 'd1', d1: fakeD1 });
		expect(db).toBeDefined();
		expect(typeof (db as any).select).toBe('function');
	});
});
