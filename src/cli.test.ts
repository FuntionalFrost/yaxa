import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { runYaxaCli, parseCliArgs } from '../bin/cli-core.mjs';

const tempDirs: string[] = [];

function makeTempDir(): string {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'yaxa-cli-test-'));
	tempDirs.push(dir);
	return dir;
}

afterEach(() => {
	while (tempDirs.length > 0) {
		const dir = tempDirs.pop()!;
		fs.rmSync(dir, { recursive: true, force: true });
	}
});

describe('Yaxa CLI (bin/yaxa.mjs)', () => {
	it('parses positional args and --flag / --key=value options', () => {
		expect(
			parseCliArgs(['init', '--adapter=cloudflare', '--name', 'Acme', '--force', '-h'])
		).toEqual({
			args: ['init'],
			flags: { adapter: 'cloudflare', name: 'Acme', force: true, help: true }
		});
	});

	it('scaffolds full Cloudflare + D1 + Auth + Billing project via yaxa init and skips existing files', async () => {
		const cwd = makeTempDir();
		const out: string[] = [];
		const err: string[] = [];

		const code = await runYaxaCli(
			['init', '--adapter=cloudflare', '--features=auth,db,health,cron,polar', '--name=Acme SaaS'],
			{ cwd, stdout: (s) => out.push(s), stderr: (s) => err.push(s) }
		);

		expect(code).toBe(0);
		expect(err).toEqual([]);
		expect(fs.existsSync(path.join(cwd, 'src/site.config.ts'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'src/app.css'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'src/hooks.server.ts'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'src/lib/server/db.ts'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'src/lib/server/auth.ts'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'src/routes/api/health/+server.ts'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'src/routes/api/cron/+server.ts'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'src/routes/api/webhooks/polar/+server.ts'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'wrangler.jsonc'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, '.env.example'))).toBe(true);

		const hooks = fs.readFileSync(path.join(cwd, 'src/hooks.server.ts'), 'utf8');
		expect(hooks).toContain('createYaxaAuthHook');
		expect(hooks).toContain('event.platform');

		// Re-running without --force skips existing files
		const out2: string[] = [];
		const code2 = await runYaxaCli(['init', '--adapter=cloudflare'], {
			cwd,
			stdout: (s) => out2.push(s)
		});
		expect(code2).toBe(0);
		expect(out2.some((line) => line.startsWith('[skipped] src/site.config.ts'))).toBe(true);
	});

	it('adds incremental features via yaxa add', async () => {
		const cwd = makeTempDir();
		expect(await runYaxaCli(['add', 'sse'], { cwd, stdout: () => {} })).toBe(0);
		expect(await runYaxaCli(['add', 'openapi'], { cwd, stdout: () => {} })).toBe(0);

		expect(fs.existsSync(path.join(cwd, 'src/routes/api/events/+server.ts'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'src/routes/api/docs/+server.ts'))).toBe(true);
	});

	it('generates endpoints, actions, policies, workers, and commands via make:*', async () => {
		const cwd = makeTempDir();
		const stdout = () => {};

		expect(await runYaxaCli(['make:endpoint', 'api/invoices'], { cwd, stdout })).toBe(0);
		expect(await runYaxaCli(['make:action', 'invoices/new'], { cwd, stdout })).toBe(0);
		expect(await runYaxaCli(['make:policy', 'invoice'], { cwd, stdout })).toBe(0);
		expect(await runYaxaCli(['make:worker', 'send-invoice'], { cwd, stdout })).toBe(0);
		expect(await runYaxaCli(['make:command', 'seed-demo'], { cwd, stdout })).toBe(0);

		expect(fs.existsSync(path.join(cwd, 'src/routes/api/invoices/+server.ts'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'src/routes/api/invoices/+server.test.ts'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'src/routes/invoices/new/+page.server.ts'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'src/lib/server/policies/invoice.policy.ts'))).toBe(true);
		expect(fs.existsSync(path.join(cwd, 'src/lib/server/workers/send-invoice.worker.ts'))).toBe(
			true
		);
		expect(fs.existsSync(path.join(cwd, 'src/lib/server/commands/seed-demo.command.ts'))).toBe(
			true
		);
	});

	it('discovers and executes custom project commands via yaxa list and yaxa run', () => {
		const cwd = makeTempDir();
		const cmdDir = path.join(cwd, 'src/lib/server/commands');
		fs.mkdirSync(cmdDir, { recursive: true });
		fs.writeFileSync(
			path.join(cmdDir, 'seed-demo.command.mjs'),
			`export default {
				name: 'seed-demo',
				description: 'Seeds sample records',
				async run(ctx) {
					ctx.log('SEEDED:' + ctx.flags.count + ':' + ctx.args.join(','));
					return 0;
				}
			};\n`,
			'utf8'
		);

		const cliBin = path.resolve('bin/yaxa.mjs');
		const listOut = execFileSync(process.execPath, [cliBin, 'list'], {
			cwd,
			encoding: 'utf8'
		});
		expect(listOut).toContain('seed-demo');
		expect(listOut).toContain('Seeds sample records');

		const runOut = execFileSync(
			process.execPath,
			[cliBin, 'run', 'seed-demo', 'users', '--count=5'],
			{ cwd, encoding: 'utf8' }
		);
		expect(runOut.trim()).toBe('SEEDED:5:users');
	});
});
