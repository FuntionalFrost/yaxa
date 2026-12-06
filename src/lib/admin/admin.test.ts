import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { pgTable, varchar, boolean } from 'drizzle-orm/pg-core';
import {
	introspectTables,
	DrizzleAdminService,
	createDrizzleAdmin,
	createYaxaAdminHook,
	AdminDashboard,
	DevSandbox,
	ImpersonationBanner,
	RecordDrawer
} from './index.js';
import { renderComponent, createMockRequestEvent } from '#lib/testing/index.js';

const mockUsers = sqliteTable('users', {
	id: text('id').primaryKey(),
	email: text('email').notNull(),
	age: integer('age')
});

const mockPosts = pgTable('posts', {
	id: varchar('id', { length: 64 }).primaryKey(),
	title: varchar('title', { length: 200 }).notNull(),
	published: boolean('published').default(false)
});

function createFakeDb(rows: Record<string, unknown>[] = []) {
	const inserted: unknown[] = [];
	const updated: unknown[] = [];
	const deleted: unknown[] = [];

	return {
		inserted,
		updated,
		deleted,
		select: vi.fn((fields?: unknown) => {
			const chain = {
				from: vi.fn(() => chain),
				where: vi.fn(() => chain),
				orderBy: vi.fn(() => chain),
				limit: vi.fn(() => chain),
				offset: vi.fn(async () => rows),
				then: (resolve: (val: unknown) => void) => resolve(fields ? [{ count: rows.length }] : rows)
			};
			return chain;
		}),
		insert: vi.fn(() => ({
			values: vi.fn((vals: unknown) => {
				inserted.push(vals);
				return {
					returning: async () => [vals]
				};
			})
		})),
		update: vi.fn(() => ({
			set: vi.fn((vals: unknown) => {
				updated.push(vals);
				return {
					where: vi.fn(async () => ({ changes: 1 }))
				};
			})
		})),
		delete: vi.fn(() => ({
			where: vi.fn(async (cond: unknown) => {
				deleted.push(cond);
				return { changes: 1 };
			})
		}))
	};
}

describe('yaxa-svelte/admin', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	describe('introspectTables & DrizzleAdminService', () => {
		it('introspects SQLite and PostgreSQL Drizzle schemas while skipping non-tables', () => {
			const tableMap = introspectTables({
				mockUsers,
				mockPosts,
				helperConstant: { notATable: true }
			});

			expect(tableMap.has('users')).toBe(true);
			expect(tableMap.has('mockUsers')).toBe(true);
			expect(tableMap.has('posts')).toBe(true);
			expect(tableMap.has('helperConstant')).toBe(false);

			const usersInfo = tableMap.get('users')!.info;
			expect(usersInfo.primaryKey).toBe('id');
			expect(usersInfo.columns.map((c) => c.name)).toEqual(['id', 'email', 'age']);
			expect(usersInfo.columns.find((c) => c.name === 'email')?.notNull).toBe(true);
		});

		it('queries table data, coerces creates with auto-UUID, updates, and deletes records', async () => {
			const db = createFakeDb([{ id: 'u_1', email: 'ada@example.com', age: 30 }]);
			const service = new DrizzleAdminService({
				db,
				schema: { mockUsers }
			});

			expect(service.getTableList()).toEqual(['users']);

			const data = await service.getTableData({
				tableName: 'users',
				page: 1,
				search: 'ada'
			});
			expect(data.currentTable).toBe('users');
			expect(data.total).toBe(1);
			expect(data.records).toHaveLength(1);

			const missing = await service.getTableData({ tableName: 'missing_tbl' });
			expect(missing.records).toEqual([]);
			expect(missing.total).toBe(0);

			await service.createRecord('users', { email: 'grace@example.com', age: '42' });
			expect(db.inserted).toHaveLength(1);
			const created = db.inserted[0] as Record<string, unknown>;
			expect(typeof created.id).toBe('string');
			expect(created.email).toBe('grace@example.com');
			expect(created.age).toBe(42);

			await service.updateRecord('users', 'u_1', { id: 'should_skip', age: '31' });
			expect(db.updated[0]).toEqual({ age: 31 });

			await service.deleteRecord('users', 'u_1');
			expect(db.deleted).toHaveLength(1);
		});

		it('creates SvelteKit load & actions with requireAuth protection', async () => {
			const db = createFakeDb([{ id: 'u_1', email: 'ada@example.com' }]);
			let allowed = false;
			const admin = createDrizzleAdmin({
				db,
				schema: { mockUsers },
				requireAuth: async () => allowed
			});

			const deniedLoad = await admin.load(
				createMockRequestEvent({ url: 'https://app.test/admin' })
			);
			expect(deniedLoad).toEqual({ status: 401, error: 'Unauthorized' });

			allowed = true;
			const allowedLoad = await admin.load(
				createMockRequestEvent({ url: 'https://app.test/admin?table=users' })
			);
			expect('adminData' in allowedLoad && allowedLoad.adminData?.currentTable).toBe('users');

			const formData = new FormData();
			formData.set('_table', 'users');
			formData.set('email', 'new@example.com');
			const createResult = await admin.actions.create(
				createMockRequestEvent({
					url: 'https://app.test/admin?/create',
					method: 'POST',
					body: formData
				})
			);
			expect(createResult).toEqual({ success: true });
		});
	});

	describe('createYaxaAdminHook', () => {
		it('enforces requireAuth 401 and handles tables API + zero-file HTML shell safely', async () => {
			const db = createFakeDb([{ id: 'u_1', email: '<script>alert(1)</script>@test.dev' }]);
			let authorized = false;

			const hook = createYaxaAdminHook({
				db,
				schema: { mockUsers },
				path: '/admin',
				title: 'Custom Admin',
				requireAuth: async () => authorized
			});

			const resolve = vi.fn(async () => new Response('Not Found', { status: 404 }));

			const unauthRes = await hook({
				event: createMockRequestEvent({ url: 'https://app.test/admin/api/tables' }),
				resolve
			});
			expect(unauthRes.status).toBe(401);

			authorized = true;
			const tablesRes = await hook({
				event: createMockRequestEvent({ url: 'https://app.test/admin/api/tables' }),
				resolve
			});
			expect(tablesRes.status).toBe(200);
			expect(await tablesRes.json()).toEqual({ tables: ['users'] });

			const postRes = await hook({
				event: createMockRequestEvent({
					url: 'https://app.test/admin/api/record',
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ table: 'users', data: { email: 'api@test.dev' } })
				}),
				resolve
			});
			expect(postRes.status).toBe(200);
			expect((await postRes.json()).success).toBe(true);

			const htmlRes = await hook({
				event: createMockRequestEvent({ url: 'https://app.test/admin?table=users' }),
				resolve
			});
			expect(htmlRes.status).toBe(200);
			const html = await htmlRes.text();
			expect(html).toContain('Custom Admin');
			expect(html).not.toContain('<script>alert(1)</script>');
			expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;@test.dev');
		});
	});

	describe('Admin UI Components', () => {
		it('renders AdminDashboard, DevSandbox, ImpersonationBanner, and RecordDrawer cleanly', () => {
			const adminData = {
				tables: ['users', 'posts'],
				currentTable: 'users',
				records: [{ id: 'u_1', email: 'admin@yaxa.dev', age: 28 }],
				columns: [
					{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
					{
						name: 'email',
						dataType: 'string',
						primaryKey: false,
						notNull: true,
						hasDefault: false
					},
					{ name: 'age', dataType: 'number', primaryKey: false, notNull: false, hasDefault: false }
				],
				primaryKey: 'id',
				total: 1,
				page: 1,
				pageSize: 10,
				search: ''
			};

			const { target: dash, cleanup: cleanupDash } = renderComponent(AdminDashboard, {
				data: adminData
			});
			expect(dash.textContent).toContain('Yaxa Admin Introspection Suite');
			expect(dash.textContent).toContain('admin@yaxa.dev');
			cleanupDash();

			const { target: sandbox, cleanup: cleanupSandbox } = renderComponent(DevSandbox, {});
			expect(sandbox.textContent).toContain('Email');
			cleanupSandbox();

			const { target: banner, cleanup: cleanupBanner } = renderComponent(ImpersonationBanner, {
				impersonatedUser: { id: 'u_2', name: 'Ada Lovelace', email: 'ada@yaxa.dev' }
			});
			expect(banner.textContent).toContain('Ada Lovelace');
			expect(banner.textContent).toContain('Exit Impersonation');
			cleanupBanner();

			const { target: drawer, cleanup: cleanupDrawer } = renderComponent(RecordDrawer, {
				open: false,
				record: { id: 'u_1', email: 'admin@yaxa.dev' },
				columns: adminData.columns,
				primaryKey: 'id',
				tableName: 'users'
			});
			expect(drawer).toBeTruthy();
			cleanupDrawer();
		});

		it('invokes ontablechange callback and renders centered empty state without crashing', () => {
			const ontablechange = vi.fn();
			const { target, cleanup } = renderComponent(AdminDashboard, {
				data: {
					tables: ['user', 'account'],
					currentTable: 'account',
					records: [],
					columns: [
						{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false }
					],
					primaryKey: 'id',
					total: 0,
					page: 1,
					pageSize: 10,
					search: ''
				},
				ontablechange
			});

			expect(target.textContent).toContain('No records found in table account.');
			// Empty state renders outside <table> so wide tables do not push it off-screen
			expect(target.querySelector('table tbody')).toBeNull();

			const userBtn = Array.from(target.querySelectorAll('aside button')).find((btn) =>
				btn.textContent?.includes('user')
			);
			expect(userBtn).toBeTruthy();
			(userBtn as HTMLButtonElement).click();
			expect(ontablechange).toHaveBeenCalledWith('user');
			cleanup();
		});

		it('invokes custom onsendtestemail callback in DevSandbox without hitting network', async () => {
			const onsendtestemail = vi.fn(async ({ to, template }) => ({
				success: true,
				message: `Preview ${template} -> ${to}`
			}));
			const { target, cleanup } = renderComponent(DevSandbox, { onsendtestemail });

			const sendBtn = Array.from(target.querySelectorAll('button')).find((btn) =>
				btn.textContent?.includes('Send Test Email')
			);
			expect(sendBtn).toBeTruthy();
			(sendBtn as HTMLButtonElement).click();

			await vi.waitFor(() => {
				expect(onsendtestemail).toHaveBeenCalledWith({
					to: 'developer@example.com',
					template: 'magic_link'
				});
				expect(target.textContent).toContain('Preview magic_link -> developer@example.com');
			});
			cleanup();
		});
	});
});
