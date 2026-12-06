import type {
	AdminColumnInfo,
	DevSandboxEmailPayload,
	DevSandboxEmailResult
} from '#lib/admin/types.js';

export async function demoSendTestEmail(
	payload: DevSandboxEmailPayload
): Promise<DevSandboxEmailResult> {
	await new Promise((r) => setTimeout(r, 250));
	const label =
		payload.template === 'magic_link' ? 'Magic Link Sign-In Email' : 'Welcome Onboarding Email';
	return {
		success: true,
		message: `Simulated ${label} preview for ${payload.to} (browser demo — connect createYaxaAdminHook for live Resend delivery).`
	};
}

export async function demoUploadFile(
	file: File,
	onProgress: (percent: number) => void
): Promise<{ url: string }> {
	onProgress(35);
	await new Promise((r) => setTimeout(r, 180));
	onProgress(100);
	await new Promise((r) => setTimeout(r, 120));
	if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
		return { url: URL.createObjectURL(file) };
	}
	return { url: `#uploaded-${encodeURIComponent(file.name)}` };
}

export interface DemoTableConfig {
	name: string;
	primaryKey: string;
	columns: AdminColumnInfo[];
	rows: Record<string, unknown>[];
}

export const DEMO_TABLES: DemoTableConfig[] = [
	{
		name: 'user',
		primaryKey: 'id',
		columns: [
			{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
			{ name: 'name', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{ name: 'email', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{ name: 'role', dataType: 'string', primaryKey: false, notNull: false, hasDefault: true },
			{
				name: 'emailVerified',
				dataType: 'boolean',
				primaryKey: false,
				notNull: true,
				hasDefault: true
			},
			{ name: 'createdAt', dataType: 'date', primaryKey: false, notNull: true, hasDefault: true }
		],
		rows: [
			{
				id: 'usr_01J9X1A',
				name: 'Elena Rostova',
				email: 'elena@indiesoft.io',
				role: 'admin',
				emailVerified: true,
				createdAt: '2026-11-18T10:15:00Z'
			},
			{
				id: 'usr_01J9X2B',
				name: 'Marcus Vance',
				email: 'marcus@starlightlabs.dev',
				role: 'owner',
				emailVerified: true,
				createdAt: '2026-11-20T14:32:00Z'
			},
			{
				id: 'usr_01J9X3C',
				name: 'Priya Nair',
				email: 'priya@aurora-cloud.io',
				role: 'user',
				emailVerified: true,
				createdAt: '2026-11-22T09:05:00Z'
			},
			{
				id: 'usr_01J9X4D',
				name: 'Liam OConnor',
				email: 'liam@northstack.co',
				role: 'user',
				emailVerified: false,
				createdAt: '2026-11-24T17:44:00Z'
			},
			{
				id: 'usr_01J9X5E',
				name: 'Sofia Lindqvist',
				email: 'sofia@nordicops.se',
				role: 'admin',
				emailVerified: true,
				createdAt: '2026-11-26T11:20:00Z'
			},
			{
				id: 'usr_01J9X6F',
				name: 'Kenji Takahashi',
				email: 'kenji@kestrel-ai.jp',
				role: 'user',
				emailVerified: true,
				createdAt: '2026-11-27T04:12:00Z'
			},
			{
				id: 'usr_01J9X7G',
				name: 'Camille Laurent',
				email: 'camille@atelierweb.fr',
				role: 'user',
				emailVerified: true,
				createdAt: '2026-11-28T13:50:00Z'
			},
			{
				id: 'usr_01J9X8H',
				name: 'Mateo Alvarez',
				email: 'mateo@solara.mx',
				role: 'user',
				emailVerified: true,
				createdAt: '2026-11-29T19:08:00Z'
			},
			{
				id: 'usr_01J9X9J',
				name: 'Hannah Becker',
				email: 'hannah@kranz-saas.de',
				role: 'owner',
				emailVerified: true,
				createdAt: '2026-11-30T08:40:00Z'
			},
			{
				id: 'usr_01J9XAK',
				name: 'Devon Brooks',
				email: 'devon@ridgeview.app',
				role: 'user',
				emailVerified: true,
				createdAt: '2026-12-01T16:05:00Z'
			},
			{
				id: 'usr_01J9XBL',
				name: 'Nadia Kowalski',
				email: 'nadia@balticgrid.pl',
				role: 'user',
				emailVerified: false,
				createdAt: '2026-12-02T12:25:00Z'
			},
			{
				id: 'usr_01J9XCM',
				name: 'Noah Patel',
				email: 'noah@veridian.uk',
				role: 'admin',
				emailVerified: true,
				createdAt: '2026-12-03T15:10:00Z'
			}
		]
	},
	{
		name: 'organization',
		primaryKey: 'id',
		columns: [
			{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
			{ name: 'name', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{ name: 'slug', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{ name: 'createdAt', dataType: 'date', primaryKey: false, notNull: true, hasDefault: true }
		],
		rows: [
			{
				id: 'org_acme_01',
				name: 'Acme SaaS Corp',
				slug: 'acme-saas',
				createdAt: '2026-11-18T10:20:00Z'
			},
			{
				id: 'org_star_02',
				name: 'Starlight Labs',
				slug: 'starlight-labs',
				createdAt: '2026-11-20T14:45:00Z'
			},
			{
				id: 'org_aurora_03',
				name: 'Aurora Cloud',
				slug: 'aurora-cloud',
				createdAt: '2026-11-22T09:30:00Z'
			}
		]
	},
	{
		name: 'member',
		primaryKey: 'id',
		columns: [
			{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
			{
				name: 'organizationId',
				dataType: 'string',
				primaryKey: false,
				notNull: true,
				hasDefault: false
			},
			{ name: 'userId', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{ name: 'role', dataType: 'string', primaryKey: false, notNull: true, hasDefault: true },
			{ name: 'createdAt', dataType: 'date', primaryKey: false, notNull: true, hasDefault: true }
		],
		rows: [
			{
				id: 'mem_01',
				organizationId: 'org_acme_01',
				userId: 'usr_01J9X1A',
				role: 'owner',
				createdAt: '2026-11-18T10:20:00Z'
			},
			{
				id: 'mem_02',
				organizationId: 'org_star_02',
				userId: 'usr_01J9X2B',
				role: 'owner',
				createdAt: '2026-11-20T14:45:00Z'
			},
			{
				id: 'mem_03',
				organizationId: 'org_acme_01',
				userId: 'usr_01J9X5E',
				role: 'admin',
				createdAt: '2026-11-26T11:30:00Z'
			}
		]
	},
	{
		name: 'subscription',
		primaryKey: 'id',
		columns: [
			{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
			{ name: 'userId', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{ name: 'tier', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{ name: 'status', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{
				name: 'interval',
				dataType: 'string',
				primaryKey: false,
				notNull: false,
				hasDefault: false
			},
			{
				name: 'cancelAtPeriodEnd',
				dataType: 'boolean',
				primaryKey: false,
				notNull: true,
				hasDefault: true
			}
		],
		rows: [
			{
				id: 'sub_polar_901',
				userId: 'usr_01J9X1A',
				tier: 'enterprise',
				status: 'active',
				interval: 'year',
				cancelAtPeriodEnd: false
			},
			{
				id: 'sub_polar_902',
				userId: 'usr_01J9X2B',
				tier: 'pro',
				status: 'active',
				interval: 'month',
				cancelAtPeriodEnd: false
			},
			{
				id: 'sub_polar_903',
				userId: 'usr_01J9X4D',
				tier: 'pro',
				status: 'trialing',
				interval: 'month',
				cancelAtPeriodEnd: true
			}
		]
	},
	{
		name: 'yaxa_job',
		primaryKey: 'id',
		columns: [
			{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
			{ name: 'queue', dataType: 'string', primaryKey: false, notNull: true, hasDefault: true },
			{ name: 'name', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{ name: 'status', dataType: 'string', primaryKey: false, notNull: true, hasDefault: true },
			{ name: 'priority', dataType: 'integer', primaryKey: false, notNull: true, hasDefault: true },
			{ name: 'attempts', dataType: 'integer', primaryKey: false, notNull: true, hasDefault: true }
		],
		rows: [
			{
				id: 'job_179647_a1',
				queue: 'default',
				name: 'send-welcome-email',
				status: 'completed',
				priority: 10,
				attempts: 1
			},
			{
				id: 'job_179647_b2',
				queue: 'billing',
				name: 'sync-polar-invoice',
				status: 'pending',
				priority: 5,
				attempts: 0
			},
			{
				id: 'job_179647_c3',
				queue: 'default',
				name: 'generate-weekly-digest',
				status: 'processing',
				priority: 0,
				attempts: 1
			}
		]
	},
	{
		name: 'customer',
		primaryKey: 'id',
		columns: [
			{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
			{ name: 'userId', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{
				name: 'polarCustomerId',
				dataType: 'string',
				primaryKey: false,
				notNull: true,
				hasDefault: false
			}
		],
		rows: [
			{
				id: 'cust_01',
				userId: 'usr_01J9X1A',
				polarCustomerId: 'polar_cust_88412'
			},
			{
				id: 'cust_02',
				userId: 'usr_01J9X2B',
				polarCustomerId: 'polar_cust_88419'
			}
		]
	},
	{
		name: 'passkey',
		primaryKey: 'id',
		columns: [
			{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
			{ name: 'name', dataType: 'string', primaryKey: false, notNull: false, hasDefault: false },
			{ name: 'userId', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{
				name: 'deviceType',
				dataType: 'string',
				primaryKey: false,
				notNull: true,
				hasDefault: false
			}
		],
		rows: [
			{
				id: 'pk_macbook_01',
				name: 'MacBook Pro Touch ID',
				userId: 'usr_01J9X1A',
				deviceType: 'platform'
			}
		]
	},
	{
		name: 'invitation',
		primaryKey: 'id',
		columns: [
			{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
			{ name: 'email', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{ name: 'role', dataType: 'string', primaryKey: false, notNull: false, hasDefault: false },
			{ name: 'status', dataType: 'string', primaryKey: false, notNull: true, hasDefault: true }
		],
		rows: [
			{
				id: 'inv_01',
				email: 'designer@indiesoft.io',
				role: 'member',
				status: 'pending'
			}
		]
	},
	{
		name: 'account',
		primaryKey: 'id',
		columns: [
			{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
			{
				name: 'accountId',
				dataType: 'string',
				primaryKey: false,
				notNull: true,
				hasDefault: false
			},
			{
				name: 'providerId',
				dataType: 'string',
				primaryKey: false,
				notNull: true,
				hasDefault: false
			},
			{ name: 'userId', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false }
		],
		rows: [
			{
				id: 'acc_01',
				accountId: 'gh_1094821',
				providerId: 'github',
				userId: 'usr_01J9X1A'
			}
		]
	},
	{
		name: 'session',
		primaryKey: 'id',
		columns: [
			{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
			{ name: 'userId', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false },
			{
				name: 'ipAddress',
				dataType: 'string',
				primaryKey: false,
				notNull: false,
				hasDefault: false
			},
			{ name: 'expiresAt', dataType: 'date', primaryKey: false, notNull: true, hasDefault: false }
		],
		rows: [
			{
				id: 'sess_demo_01',
				userId: 'usr_01J9X1A',
				ipAddress: '198.51.100.42',
				expiresAt: '2026-12-12T00:00:00Z'
			}
		]
	},
	{
		name: 'two_factor',
		primaryKey: 'id',
		columns: [
			{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
			{ name: 'userId', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false }
		],
		rows: []
	},
	{
		name: 'verification',
		primaryKey: 'id',
		columns: [
			{ name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
			{
				name: 'identifier',
				dataType: 'string',
				primaryKey: false,
				notNull: true,
				hasDefault: false
			},
			{ name: 'expiresAt', dataType: 'date', primaryKey: false, notNull: true, hasDefault: false }
		],
		rows: []
	}
];
