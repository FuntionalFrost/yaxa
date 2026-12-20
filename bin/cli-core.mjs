import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const VALID_ADAPTERS = new Set(['cloudflare', 'vercel', 'netlify', 'node', 'bun', 'static']);
const VALID_DBS = new Set(['neon', 'turso', 'd1']);
const VALID_FEATURES = new Set([
	'auth',
	'db',
	'polar',
	'admin',
	'openapi',
	'sse',
	'jobs',
	'cors',
	'health',
	'cron'
]);

/**
 * Parses CLI argv into positional args and `--flag` / `--key=value` options.
 * @param {string[]} argv
 * @returns {{ args: string[]; flags: Record<string, string | boolean> }}
 */
export function parseCliArgs(argv) {
	/** @type {string[]} */
	const args = [];
	/** @type {Record<string, string | boolean>} */
	const flags = {};

	for (let i = 0; i < argv.length; i++) {
		const token = argv[i];
		if (token === '--') {
			args.push(...argv.slice(i + 1));
			break;
		}
		if (token.startsWith('--')) {
			const eqIdx = token.indexOf('=');
			if (eqIdx !== -1) {
				flags[token.slice(2, eqIdx)] = token.slice(eqIdx + 1);
			} else {
				const key = token.slice(2);
				const next = argv[i + 1];
				if (next && !next.startsWith('-')) {
					flags[key] = next;
					i++;
				} else {
					flags[key] = true;
				}
			}
		} else if (token === '-h') {
			flags.help = true;
		} else if (token === '-f') {
			flags.force = true;
		} else {
			args.push(token);
		}
	}

	return { args, flags };
}

/** @param {string} input */
function toKebab(input) {
	return input
		.trim()
		.replace(/([a-z0-9])([A-Z])/g, '$1-$2')
		.replace(/[^a-zA-Z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.toLowerCase();
}

/** @param {string} input */
function toPascal(input) {
	return toKebab(input)
		.split('-')
		.filter(Boolean)
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join('');
}

/** @param {string} input */
function toCamel(input) {
	const pascal = toPascal(input);
	return pascal ? pascal.charAt(0).toLowerCase() + pascal.slice(1) : 'item';
}

/**
 * @param {string} raw
 * @param {string} [defaultPrefix]
 */
function normalizeRoutePath(raw, defaultPrefix = '') {
	let cleaned = raw.trim().replace(/^\/+|\/+$/g, '');
	cleaned = cleaned.replace(/^src\/routes\//, '');
	if (defaultPrefix && !cleaned.startsWith(`${defaultPrefix}/`) && cleaned !== defaultPrefix) {
		cleaned = `${defaultPrefix}/${cleaned}`;
	}
	return cleaned;
}

/**
 * @param {string} cwd
 * @param {string} relPath
 * @param {string} content
 * @param {{ force?: boolean; dryRun?: boolean }} [options]
 */
function writeScaffoldFile(cwd, relPath, content, options = {}) {
	const { force = false, dryRun = false } = options;
	const absPath = path.resolve(cwd, relPath);
	const exists = fs.existsSync(absPath);

	if (exists && !force) {
		return { path: relPath, status: 'skipped' };
	}

	if (!dryRun) {
		fs.mkdirSync(path.dirname(absPath), { recursive: true });
		fs.writeFileSync(absPath, content, 'utf8');
	}

	return { path: relPath, status: exists ? 'overwritten' : 'created' };
}

/** @param {string} appName */
function buildSiteConfigTemplate(appName) {
	return `import { defineSiteConfig } from 'yaxa-svelte/seo';

export const siteConfig = defineSiteConfig({
\tname: ${JSON.stringify(appName)},
\ttitle: ${JSON.stringify(`${appName} — Built with Yaxa`)},
\tdescription: 'Full-stack SvelteKit application powered by yaxa-svelte.',
\turl: '',
\tseo: {
\t\togImageFormat: 'svg'
\t}
});
`;
}

function buildAppCssTemplate() {
	return `@import 'yaxa-svelte/yaxa.css';
`;
}

/**
 * @param {string} adapter
 * @param {string} dbDriver
 */
function buildDbTemplate(adapter, dbDriver) {
	if (dbDriver === 'd1' || adapter === 'cloudflare') {
		return `import { createDb, getDb, schemaSqlite } from 'yaxa-svelte/db';

export { schemaSqlite as schema };

/**
 * Resolves a Drizzle D1 client bound to Cloudflare \`event.platform.env.DB\`.
 */
export async function getRequestDb(platformEnv?: Record<string, any>) {
\treturn createDb({
\t\tdriver: 'd1',
\t\td1: platformEnv?.DB,
\t\tenv: platformEnv
\t});
}

export { createDb, getDb };
`;
	}

	const schemaImport = dbDriver === 'turso' ? 'schemaSqlite' : 'schemaPg';
	return `import { createDb, getDb, ${schemaImport} } from 'yaxa-svelte/db';

export { ${schemaImport} as schema };
export const db = getDb({ driver: '${dbDriver}' });
export { createDb, getDb };
`;
}

/**
 * @param {string} adapter
 * @param {string} dbDriver
 */
function buildAuthTemplate(adapter, dbDriver) {
	if (adapter === 'cloudflare' || dbDriver === 'd1') {
		return `import { createYaxaAuth } from 'yaxa-svelte/auth';

export function getAuth(platformEnv?: Record<string, any>) {
\treturn createYaxaAuth({
\t\tdriver: 'd1',
\t\td1: platformEnv?.DB,
\t\tenv: platformEnv
\t});
}
`;
	}

	return `import { createYaxaAuth } from 'yaxa-svelte/auth';

export const auth = createYaxaAuth({
\tdriver: '${dbDriver}'
});
`;
}

/**
 * @param {string} adapter
 * @param {string} dbDriver
 * @param {Set<string>} features
 */
function buildHooksTemplate(adapter, dbDriver, features) {
	const hasAuth = features.has('auth');
	const hasAdmin = features.has('admin');
	const hasCors = features.has('cors');
	const isCf = adapter === 'cloudflare' || dbDriver === 'd1';

	const imports = [`import { sequence } from '@sveltejs/kit/hooks';`];
	const serverImports = ['createSecurityHeadersHook', 'createYaxaHook'];
	if (hasCors) serverImports.unshift('createCorsHook');
	imports.push(`import { ${serverImports.join(', ')} } from 'yaxa-svelte/server';`);

	if (hasAuth) {
		imports.push(`import { createYaxaAuthHook } from 'yaxa-svelte/auth';`);
		imports.push(
			isCf
				? `import { getAuth } from '#lib/server/auth.js';`
				: `import { auth } from '#lib/server/auth.js';`
		);
	}
	if (hasAdmin) {
		imports.push(`import { createYaxaAdminHook } from 'yaxa-svelte/admin';`);
		imports.push(
			isCf
				? `import { getRequestDb, schema } from '#lib/server/db.js';`
				: `import { db, schema } from '#lib/server/db.js';`
		);
	}
	imports.push(`import { siteConfig } from './site.config.js';`);

	const hooks = [];
	if (hasCors) {
		hooks.push(`\tcreateCorsHook({ origin: '*' })`);
	}
	hooks.push(`\tcreateSecurityHeadersHook()`);
	hooks.push(`\tcreateYaxaHook({ config: siteConfig })`);
	if (hasAuth) {
		hooks.push(
			isCf
				? `\tcreateYaxaAuthHook({ auth: (event) => getAuth((event.platform as any)?.env) })`
				: `\tcreateYaxaAuthHook({ auth })`
		);
	}
	if (hasAdmin) {
		hooks.push(
			isCf
				? `\tasync ({ event, resolve }) => {\n\t\tconst db = await getRequestDb((event.platform as any)?.env);\n\t\treturn createYaxaAdminHook({ db, schema })({ event, resolve });\n\t}`
				: `\tcreateYaxaAdminHook({ db, schema })`
		);
	}

	return `${imports.join('\n')}\n\nexport const handle = sequence(\n${hooks.join(',\n')}\n);\n`;
}

/**
 * @param {string} feature
 * @param {string} adapter
 * @param {string} dbDriver
 * @returns {Array<[string, string]>}
 */
function buildFeatureFiles(feature, adapter, dbDriver) {
	const isCf = adapter === 'cloudflare' || dbDriver === 'd1';
	switch (feature) {
		case 'db':
			return [['src/lib/server/db.ts', buildDbTemplate(adapter, dbDriver)]];
		case 'auth':
			return [['src/lib/server/auth.ts', buildAuthTemplate(adapter, dbDriver)]];
		case 'health':
			return [
				[
					'src/routes/api/health/+server.ts',
					`import { createHealthHandler } from 'yaxa-svelte/server';

export const GET = createHealthHandler({
\tversion: '1.0.0',
\tchecks: {
\t\tapp: () => true
\t}
});
`
				]
			];
		case 'cron':
			return [
				[
					'src/routes/api/cron/+server.ts',
					`import { createCronHandler } from 'yaxa-svelte/server';

export const GET = createCronHandler({
\ttasks: {
\t\theartbeat: async () => ({ ok: true, at: new Date().toISOString() })
\t}
});
`
				]
			];
		case 'openapi':
			return [
				[
					'src/routes/api/docs/+server.ts',
					`import { createApiDocsHandler } from 'yaxa-svelte/server';

export const GET = createApiDocsHandler({
\ttitle: 'API Documentation',
\tversion: '1.0.0'
});
`
				]
			];
		case 'sse':
			return [
				[
					'src/routes/api/events/+server.ts',
					`import { yaxaSSE, requireAuth } from 'yaxa-svelte/server';

export const GET = yaxaSSE({
\tguards: [requireAuth()],
\tchannel: (event) => \`user:\${(event.locals as any).user?.id}\`
});
`
				]
			];
		case 'polar':
			return [
				[
					'src/routes/api/webhooks/polar/+server.ts',
					`import { createPolarWebhookHandler } from 'yaxa-svelte/polar';

export const POST = createPolarWebhookHandler({
\tdriver: '${isCf ? 'd1' : dbDriver}'
});
`
				]
			];
		case 'jobs':
			return [
				[
					'src/lib/server/jobs.ts',
					`import { createJobRunner, defineWorker, enqueueJob } from 'yaxa-svelte/server';

export const welcomeEmailWorker = defineWorker('email.welcome', async (payload: { to: string }) => {
\tconsole.log('[job:email.welcome]', payload.to);
});

export function startJobRunner(db?: any) {
\tconst runner = createJobRunner({
\t\tdb,
\t\tworkers: [welcomeEmailWorker]
\t});
\trunner.start();
\treturn runner;
}

export { enqueueJob };
`
				]
			];
		default:
			return [];
	}
}

/**
 * @param {string} adapter
 * @param {string} dbDriver
 * @param {Set<string>} features
 */
function buildEnvExample(adapter, dbDriver, features) {
	const lines = [`PUBLIC_APP_URL="http://localhost:5173"`, `PUBLIC_APP_NAME="My Yaxa App"`];
	if (features.has('db') && dbDriver !== 'd1') {
		lines.push(`DATABASE_DRIVER="${dbDriver}"`);
		lines.push(`DATABASE_URL="https://..."`);
		if (dbDriver === 'turso') lines.push(`DATABASE_AUTH_TOKEN=""`);
	}
	if (features.has('auth')) {
		lines.push(`BETTER_AUTH_SECRET="replace-with-32-plus-char-random-secret"`);
		lines.push(`BETTER_AUTH_URL="http://localhost:5173"`);
	}
	if (features.has('polar')) {
		lines.push(`POLAR_ACCESS_TOKEN=""`);
		lines.push(`POLAR_WEBHOOK_SECRET=""`);
		lines.push(`POLAR_ENVIRONMENT="sandbox"`);
	}
	if (features.has('cron')) {
		lines.push(`CRON_SECRET="replace-with-cron-secret"`);
	}
	if (adapter === 'cloudflare') {
		lines.push(`# Cloudflare Workers: bind DB (D1) and RATE_LIMIT_KV in wrangler.jsonc`);
	}
	return `${lines.join('\n')}\n`;
}

/** @param {string} appName */
function buildWranglerConfig(appName) {
	const slug = toKebab(appName) || 'yaxa-app';
	return `{
\t"$schema": "node_modules/wrangler/config-schema.json",
\t"name": ${JSON.stringify(slug)},
\t"main": ".svelte-kit/cloudflare/_worker.js",
\t"compatibility_date": "2026-01-01",
\t"compatibility_flags": ["nodejs_compat"],
\t"assets": {
\t\t"binding": "ASSETS",
\t\t"directory": ".svelte-kit/cloudflare"
\t},
\t"d1_databases": [
\t\t{
\t\t\t"binding": "DB",
\t\t\t"database_name": ${JSON.stringify(`${slug}-db`)},
\t\t\t"database_id": "REPLACE_WITH_D1_DATABASE_ID"
\t\t}
\t]
}
`;
}

/**
 * @param {string} cwd
 * @returns {Promise<Map<string, any>>}
 */
async function discoverCustomCommands(cwd) {
	const searchDirs = [path.resolve(cwd, 'src/lib/server/commands'), path.resolve(cwd, 'commands')];
	const discovered = new Map();

	for (const dir of searchDirs) {
		if (!fs.existsSync(dir)) continue;
		const entries = fs.readdirSync(dir, { withFileTypes: true });
		for (const entry of entries) {
			if (!entry.isFile()) continue;
			if (!/\.command\.(ts|js|mjs)$/i.test(entry.name)) continue;
			const fullPath = path.join(dir, entry.name);
			const fallbackName = entry.name.replace(/\.command\.(ts|js|mjs)$/i, '');
			try {
				const mod = await import(pathToFileURL(fullPath).href);
				const def = mod.default ?? mod.command ?? mod;
				if (def && typeof def.run === 'function') {
					const name = typeof def.name === 'string' && def.name ? def.name : fallbackName;
					if (!discovered.has(name)) {
						discovered.set(name, { ...def, name, filePath: fullPath });
					}
				}
			} catch (err) {
				discovered.set(fallbackName, {
					name: fallbackName,
					description: `(Failed to load: ${err instanceof Error ? err.message : String(err)})`,
					filePath: fullPath,
					loadError: err
				});
			}
		}
	}

	return discovered;
}

/** @param {Map<string, any>} customCommands */
function formatHelp(customCommands) {
	const lines = [
		'yaxa — Zero-glue bootstrapping, generators, and custom CLI for yaxa-svelte',
		'',
		'Usage:',
		'  yaxa init [--adapter=vercel|cloudflare|netlify|node|bun|static] [--db=neon|turso|d1] [--features=auth,db,health,...] [--name="My App"] [--force] [--dry-run]',
		'  yaxa add <feature> [--adapter=...] [--db=...] [--force]',
		'  yaxa make:endpoint <routePath> [--force]',
		'  yaxa make:action <routePath> [--force]',
		'  yaxa make:policy <name> [--force]',
		'  yaxa make:worker <name> [--force]',
		'  yaxa make:command <name> [--force]',
		'  yaxa run <command> [...args]',
		'  yaxa list',
		'',
		'Features for `init` / `add`:',
		'  auth, db, polar, admin, openapi, sse, jobs, cors, health, cron'
	];

	if (customCommands && customCommands.size > 0) {
		lines.push('', 'Project Commands (src/lib/server/commands/*.command.{ts,js,mjs}):');
		for (const [name, cmd] of customCommands.entries()) {
			lines.push(`  ${name.padEnd(20)} ${cmd.description || ''}`);
		}
	}

	return lines.join('\n');
}

/**
 * Executes the Yaxa CLI with `argv` and returns a process exit code (`0` on success).
 * @param {string[]} argv
 * @param {{ cwd?: string; stdout?: (msg: string) => void; stderr?: (msg: string) => void }} [options]
 * @returns {Promise<number>}
 */
export async function runYaxaCli(argv, options = {}) {
	const cwd = options.cwd ?? process.cwd();
	/** @type {(msg: string) => void} */
	const stdout = options.stdout ?? ((msg) => console.log(msg));
	/** @type {(msg: string) => void} */
	const stderr = options.stderr ?? ((msg) => console.error(msg));
	const { args, flags } = parseCliArgs(argv);

	const command = args[0];
	const force = Boolean(flags.force);
	const dryRun = Boolean(flags['dry-run'] || flags.dryRun);

	if (!command || command === 'help' || flags.help) {
		const custom = await discoverCustomCommands(cwd);
		stdout(formatHelp(custom));
		return 0;
	}

	if (command === 'list') {
		const custom = await discoverCustomCommands(cwd);
		stdout(formatHelp(custom));
		return 0;
	}

	if (command === 'init') {
		const adapter = String(flags.adapter || 'vercel').toLowerCase();
		if (!VALID_ADAPTERS.has(adapter)) {
			stderr(`Unknown adapter '${adapter}'. Expected: ${Array.from(VALID_ADAPTERS).join(', ')}`);
			return 1;
		}
		const dbDriver = String(flags.db || (adapter === 'cloudflare' ? 'd1' : 'neon')).toLowerCase();
		if (!VALID_DBS.has(dbDriver)) {
			stderr(`Unknown database '${dbDriver}'. Expected: ${Array.from(VALID_DBS).join(', ')}`);
			return 1;
		}
		const appName = typeof flags.name === 'string' && flags.name ? flags.name : 'My Yaxa App';
		const rawFeatures =
			typeof flags.features === 'string'
				? flags.features
						.split(',')
						.map((f) => f.trim().toLowerCase())
						.filter(Boolean)
				: adapter === 'static'
					? []
					: ['auth', 'db', 'health'];

		const features = new Set();
		for (const f of rawFeatures) {
			if (!VALID_FEATURES.has(f)) {
				stderr(`Unknown feature '${f}'. Expected: ${Array.from(VALID_FEATURES).join(', ')}`);
				return 1;
			}
			features.add(f);
		}
		if (features.has('auth') || features.has('admin')) {
			features.add('db');
		}

		const writes = [
			['src/site.config.ts', buildSiteConfigTemplate(appName)],
			['src/app.css', buildAppCssTemplate()],
			['.env.example', buildEnvExample(adapter, dbDriver, features)]
		];

		if (adapter !== 'static') {
			writes.push(['src/hooks.server.ts', buildHooksTemplate(adapter, dbDriver, features)]);
		}
		if (adapter === 'cloudflare') {
			writes.push(['wrangler.jsonc', buildWranglerConfig(appName)]);
		}
		for (const feat of features) {
			writes.push(...buildFeatureFiles(feat, adapter, dbDriver));
		}

		for (const [relPath, content] of writes) {
			const res = writeScaffoldFile(cwd, relPath, content, { force, dryRun });
			stdout(`[${res.status}] ${res.path}`);
		}
		stdout(
			`\nInitialized Yaxa (${adapter}${adapter === 'static' ? '' : `, db=${dbDriver}`}, features=${Array.from(features).join(',') || 'seo'}).`
		);
		return 0;
	}

	if (command === 'add') {
		const feature = (args[1] || '').toLowerCase();
		if (!feature || !VALID_FEATURES.has(feature)) {
			stderr(
				`Invalid or missing feature '${feature}'. Available: ${Array.from(VALID_FEATURES).join(', ')}`
			);
			return 1;
		}
		const adapter = String(flags.adapter || 'vercel').toLowerCase();
		const dbDriver = String(flags.db || (adapter === 'cloudflare' ? 'd1' : 'neon')).toLowerCase();
		const files = buildFeatureFiles(feature, adapter, dbDriver);

		if (files.length === 0) {
			stdout(
				`Feature '${feature}' is wired directly in src/hooks.server.ts (e.g. createCorsHook / createYaxaAdminHook).`
			);
			return 0;
		}

		for (const [relPath, content] of files) {
			const res = writeScaffoldFile(cwd, relPath, content, { force, dryRun });
			stdout(`[${res.status}] ${res.path}`);
		}
		return 0;
	}

	if (command === 'make:endpoint') {
		const raw = args[1];
		if (!raw) {
			stderr('Usage: yaxa make:endpoint <routePath>');
			return 1;
		}
		const routePath = normalizeRoutePath(raw, 'api');
		const resource = toCamel(routePath.split('/').pop() || 'item');

		const serverCode = `import { z } from 'zod';
import { yaxaEndpoint, requireAuth } from 'yaxa-svelte/server';

const Create${toPascal(resource)}Schema = z.object({
\tname: z.string().min(1)
});

export const GET = yaxaEndpoint({
\tsummary: 'List ${resource}',
\tguards: [requireAuth()],
\thandle: async ({ user }) => {
\t\treturn { items: [], ownerId: user.id };
\t}
});

export const POST = yaxaEndpoint({
\tsummary: 'Create ${resource}',
\tstatus: 201,
\tguards: [requireAuth()],
\tidempotency: { ttlSeconds: 300 },
\tinvalidate: ['${resource}'],
\tschema: { body: Create${toPascal(resource)}Schema },
\thandle: async ({ body, user }) => {
\t\treturn { id: crypto.randomUUID(), name: body.name, ownerId: user.id };
\t}
});
`;
		const testCode = `import { describe, it, expect } from 'vitest';
import { testEndpoint } from 'yaxa-svelte/testing';
import { GET, POST } from './+server.js';

describe('/${routePath}', () => {
\tit('rejects unauthenticated requests and creates ${resource} when authenticated', async () => {
\t\tconst unauth = await testEndpoint(GET, { locals: { user: null } });
\t\texpect(unauth.status).toBe(401);

\t\tconst created = await testEndpoint(POST, {
\t\t\tmethod: 'POST',
\t\t\tlocals: { user: { id: 'usr_1' } },
\t\t\tbody: { name: 'Example' }
\t\t});
\t\texpect(created.status).toBe(201);
\t});
});
`;

		const r1 = writeScaffoldFile(cwd, `src/routes/${routePath}/+server.ts`, serverCode, {
			force,
			dryRun
		});
		const r2 = writeScaffoldFile(cwd, `src/routes/${routePath}/+server.test.ts`, testCode, {
			force,
			dryRun
		});
		stdout(`[${r1.status}] ${r1.path}`);
		stdout(`[${r2.status}] ${r2.path}`);
		return 0;
	}

	if (command === 'make:action') {
		const raw = args[1];
		if (!raw) {
			stderr('Usage: yaxa make:action <routePath>');
			return 1;
		}
		const routePath = normalizeRoutePath(raw);
		const actionCode = `import { z } from 'zod';
import { yaxaFormAction, requireAuth } from 'yaxa-svelte/server';

export const actions = {
\tdefault: yaxaFormAction({
\t\tguards: [requireAuth()],
\t\tschema: z.object({
\t\t\ttitle: z.string().min(2)
\t\t}),
\t\thandle: async ({ data, user }) => {
\t\t\treturn { success: true, title: data.title, userId: user.id };
\t\t}
\t})
};
`;
		const res = writeScaffoldFile(cwd, `src/routes/${routePath}/+page.server.ts`, actionCode, {
			force,
			dryRun
		});
		stdout(`[${res.status}] ${res.path}`);
		return 0;
	}

	if (command === 'make:policy') {
		const raw = args[1];
		if (!raw) {
			stderr('Usage: yaxa make:policy <name>');
			return 1;
		}
		const kebab = toKebab(raw);
		const camel = toCamel(raw);
		const pascal = toPascal(raw);
		const code = `import { definePolicy } from 'yaxa-svelte/server';

export interface ${pascal}User {
\tid: string;
\trole?: string;
}

export interface ${pascal}Record {
\tid: string;
\townerId: string;
}

export const ${camel}Policy = definePolicy<${pascal}User, ${pascal}Record>({
\tview: (user, record) => record.ownerId === user.id || user.role === 'admin',
\tcreate: (user) => Boolean(user.id),
\tupdate: (user, record) => record.ownerId === user.id || user.role === 'admin',
\tdelete: (user, record) => record.ownerId === user.id
});
`;
		const res = writeScaffoldFile(cwd, `src/lib/server/policies/${kebab}.policy.ts`, code, {
			force,
			dryRun
		});
		stdout(`[${res.status}] ${res.path}`);
		return 0;
	}

	if (command === 'make:worker') {
		const raw = args[1];
		if (!raw) {
			stderr('Usage: yaxa make:worker <name>');
			return 1;
		}
		const kebab = toKebab(raw);
		const camel = toCamel(raw);
		const pascal = toPascal(raw);
		const code = `import { defineWorker } from 'yaxa-svelte/server';

export interface ${pascal}Payload {
\tid: string;
}

export const ${camel}Worker = defineWorker('${kebab}', async (payload: ${pascal}Payload, ctx) => {
\tctx.logger.info('Processing ${kebab} job', { id: payload.id, jobId: ctx.job.id });
});
`;
		const res = writeScaffoldFile(cwd, `src/lib/server/workers/${kebab}.worker.ts`, code, {
			force,
			dryRun
		});
		stdout(`[${res.status}] ${res.path}`);
		return 0;
	}

	if (command === 'make:command') {
		const raw = args[1];
		if (!raw) {
			stderr('Usage: yaxa make:command <name>');
			return 1;
		}
		const kebab = toKebab(raw);
		const code = `import { defineCommand } from 'yaxa-svelte/server';

export default defineCommand({
\tname: '${kebab}',
\tdescription: 'Custom ${kebab} CLI command',
\tasync run(ctx) {
\t\tctx.log(\`Running ${kebab} with args=\${JSON.stringify(ctx.args)} flags=\${JSON.stringify(ctx.flags)}\`);
\t}
});
`;
		const res = writeScaffoldFile(cwd, `src/lib/server/commands/${kebab}.command.ts`, code, {
			force,
			dryRun
		});
		stdout(`[${res.status}] ${res.path}`);
		return 0;
	}

	// Custom project commands: `yaxa run <name> [...args]` or `yaxa <name> [...args]`
	const customName = command === 'run' ? args[1] : command;
	const customArgs = command === 'run' ? args.slice(2) : args.slice(1);
	if (!customName) {
		stderr('Usage: yaxa run <commandName> [...args]');
		return 1;
	}

	const customCommands = await discoverCustomCommands(cwd);
	const matched = customCommands.get(customName);
	if (!matched) {
		stderr(`Unknown command '${command}'. Run 'yaxa --help' to see available commands.`);
		return 1;
	}
	if (matched.loadError) {
		stderr(
			`Failed to load command '${customName}': ${matched.loadError instanceof Error ? matched.loadError.message : String(matched.loadError)}`
		);
		return 1;
	}

	const result = await matched.run({
		args: customArgs,
		flags,
		cwd,
		log: stdout,
		error: stderr
	});

	return typeof result === 'number' ? result : 0;
}
