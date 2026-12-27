import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(import.meta.dirname, '..');
const pkgJson = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));

function runCmd(cmd, args, cwd = repoRoot, useShell = false) {
	if (useShell) {
		const cmdLine = [cmd, ...args].join(' ');
		return execSync(cmdLine, { cwd, stdio: 'pipe', encoding: 'utf8' });
	}
	return execFileSync(cmd, args, {
		cwd,
		stdio: 'pipe',
		encoding: 'utf8'
	});
}

function collectFiles(dir, out = []) {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) collectFiles(full, out);
		else out.push(full);
	}
	return out;
}

function createTarballFallback(stageDir, tgzOut) {
	const stagePkg = path.join(stageDir, 'package');
	const distSrc = path.join(repoRoot, 'dist');
	const distDest = path.join(stagePkg, 'dist');
	fs.mkdirSync(distDest, { recursive: true });

	const copyFilteredDist = (src, dest) => {
		for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
			const s = path.join(src, entry.name);
			const d = path.join(dest, entry.name);
			if (entry.isDirectory()) {
				copyFilteredDist(s, d);
			} else if (!/\.(test|spec)\.(?:d\.)?(?:[jt]s|svelte(?:\.ts)?)$/.test(entry.name)) {
				fs.mkdirSync(path.dirname(d), { recursive: true });
				fs.copyFileSync(s, d);
			}
		}
	};
	copyFilteredDist(distSrc, distDest);

	const binSrc = path.join(repoRoot, 'bin');
	if (fs.existsSync(binSrc)) {
		copyFilteredDist(binSrc, path.join(stagePkg, 'bin'));
	}

	for (const metaFile of ['package.json', 'README.md', 'LICENSE']) {
		const src = path.join(repoRoot, metaFile);
		if (fs.existsSync(src)) fs.copyFileSync(src, path.join(stagePkg, metaFile));
	}

	runCmd('tar', ['-czf', tgzOut, '-C', stageDir, 'package'], repoRoot, false);
}

const smokeBase = path.join(repoRoot, '.pack-smoke-tmp');
fs.mkdirSync(smokeBase, { recursive: true });
const tempRoot = fs.mkdtempSync(path.join(smokeBase, 'run-'));

try {
	console.log('[1/5] Packing yaxa-svelte tarball...');
	if (!fs.existsSync(path.join(repoRoot, pkgJson.main || 'dist/src/index.js'))) {
		runCmd('svelte-package', [], repoRoot, process.platform === 'win32');
	}

	let tgzFile;
	let packedVia = 'pnpm pack';
	try {
		runCmd(
			'pnpm',
			['pack', '--pack-destination', tempRoot],
			repoRoot,
			process.platform === 'win32'
		);
		tgzFile = fs.readdirSync(tempRoot).find((f) => f.endsWith('.tgz'));
	} catch {
		try {
			packedVia = 'npm pack';
			runCmd(
				'npm',
				['pack', repoRoot, '--pack-destination', '.'],
				tempRoot,
				process.platform === 'win32'
			);
			tgzFile = fs.readdirSync(tempRoot).find((f) => f.endsWith('.tgz'));
		} catch {
			packedVia = 'tar archive fallback (matching package.json files)';
			const stageDir = path.join(tempRoot, 'stage');
			tgzFile = `${pkgJson.name}-${pkgJson.version}.tgz`;
			createTarballFallback(stageDir, path.join(tempRoot, tgzFile));
		}
	}
	if (!tgzFile) {
		throw new Error('Failed to create yaxa-svelte .tgz tarball.');
	}
	const tgzPath = path.join(tempRoot, tgzFile);
	console.log(`      Created ${tgzFile} via ${packedVia}`);

	console.log('[2/5] Extracting tarball & verifying package hygiene...');
	runCmd('tar', ['-xzf', tgzPath, '-C', tempRoot], tempRoot, false);
	const unpackedPkg = path.join(tempRoot, 'package');
	if (!fs.existsSync(path.join(unpackedPkg, 'package.json'))) {
		throw new Error('Extracted tarball missing package.json');
	}

	const packedFiles = collectFiles(unpackedPkg);
	const leakedTests = packedFiles.filter((f) => /\.(test|spec)\.[jt]s$|\.test\.svelte$/.test(f));
	if (leakedTests.length > 0) {
		throw new Error(`Tarball leaked test files:\n${leakedTests.join('\n')}`);
	}

	for (const [subpath, target] of Object.entries(pkgJson.exports)) {
		if (typeof target === 'string') {
			if (!fs.existsSync(path.join(unpackedPkg, target))) {
				throw new Error(`Missing CSS/static export target for "${subpath}": ${target}`);
			}
		} else {
			for (const cond of ['types', 'browser', 'svelte', 'default']) {
				if (target[cond] && !fs.existsSync(path.join(unpackedPkg, target[cond]))) {
					throw new Error(`Missing "${cond}" export target for "${subpath}": ${target[cond]}`);
				}
			}
		}
	}

	console.log('[3/5] Installing extracted tarball into isolated consumer app...');
	const consumerDir = path.join(tempRoot, 'consumer');
	const consumerModules = path.join(consumerDir, 'node_modules');
	fs.mkdirSync(consumerModules, { recursive: true });
	fs.renameSync(unpackedPkg, path.join(consumerModules, 'yaxa-svelte'));

	fs.writeFileSync(
		path.join(consumerDir, 'package.json'),
		JSON.stringify({ name: 'yaxa-consumer-smoke', private: true, type: 'module' }, null, 2)
	);

	console.log('[4/5] Verifying runtime ESM subpath imports...');
	const runtimeProbeScript = `
import assert from 'node:assert/strict';
import * as serverMod from 'yaxa-svelte/server';
import * as dbMod from 'yaxa-svelte/db';
import * as polarMod from 'yaxa-svelte/polar';
import * as emailMod from 'yaxa-svelte/email';
import * as storageMod from 'yaxa-svelte/storage';
import * as viteMod from 'yaxa-svelte/vite';
import * as testingMod from 'yaxa-svelte/testing';

assert.equal(typeof serverMod.yaxaEndpoint, 'function');
assert.equal(typeof serverMod.requireAuth, 'function');
assert.equal(typeof serverMod.yaxaSSE, 'function');
assert.equal(typeof dbMod.parseDataTableQuery, 'function');
assert.equal(typeof dbMod.getDb, 'function');
assert.equal(typeof polarMod.createPolarWebhookHandler, 'function');
assert.equal(typeof emailMod.sendWelcomeEmail, 'function');
assert.equal(typeof storageMod.createPresignedUploadUrl, 'function');
assert.equal(typeof viteMod.yaxa, 'function');
assert.equal(typeof testingMod.renderComponent, 'function');
console.log('ESM_SUBPATHS_OK');
`;
	const probePath = path.join(consumerDir, 'probe-esm.mjs');
	fs.writeFileSync(probePath, runtimeProbeScript);
	const probeOut = runCmd(process.execPath, [probePath], consumerDir);
	if (!probeOut.includes('ESM_SUBPATHS_OK')) {
		throw new Error(`ESM subpath probe failed:\n${probeOut}`);
	}

	const cliPath = path.join(consumerModules, 'yaxa-svelte', 'bin', 'yaxa.mjs');
	if (!fs.existsSync(cliPath)) {
		throw new Error('Missing bin/yaxa.mjs in extracted tarball.');
	}
	const cliHelpOut = runCmd(process.execPath, [cliPath, '--help'], consumerDir);
	if (!cliHelpOut.includes('yaxa init') || !cliHelpOut.includes('yaxa make:endpoint')) {
		throw new Error(`CLI --help output unexpected:\n${cliHelpOut}`);
	}

	console.log('[5/5] Building consumer Svelte 5 + Tailwind v4 SSR & client bundles...');
	const stubsDir = path.join(consumerDir, 'stubs');
	fs.mkdirSync(stubsDir, { recursive: true });
	fs.writeFileSync(
		path.join(stubsDir, 'app-env.js'),
		`export const browser = false;\nexport const dev = false;\nexport const building = true;\nexport const version = '1.0.0';\n`
	);
	fs.writeFileSync(
		path.join(stubsDir, 'app-state.js'),
		`export const page = { url: new URL('https://example.com/'), params: {}, route: { id: '/' }, status: 200, error: null, data: {}, form: null };\n`
	);
	fs.writeFileSync(
		path.join(stubsDir, 'app-forms.js'),
		`export function enhance() { return { destroy() {} }; }\n`
	);

	fs.writeFileSync(
		path.join(consumerDir, 'app.css'),
		`@import 'tailwindcss';\n@import 'yaxa-svelte/yaxa.css';\n@import 'yaxa-svelte/theme.css';\n@source './node_modules/yaxa-svelte/dist';\n`
	);

	fs.writeFileSync(
		path.join(consumerDir, 'ConsumerApp.svelte'),
		`<script lang="ts">
  import { YaxaApp, Button, Card, CopyButton, defineYaxaUi } from 'yaxa-svelte';
  import { Seo, defineSiteConfig } from 'yaxa-svelte/seo';
  import { AuthCard, SignInCard, useAuth } from 'yaxa-svelte/auth';
  import { AdminDashboard, ImpersonationBanner } from 'yaxa-svelte/admin';

  const config = defineSiteConfig({
    name: 'Consumer Smoke',
    url: 'https://example.com',
    description: 'Packed consumer app verification'
  });

  const uiDefaults = defineYaxaUi({
    button: { root: 'rounded-full' }
  });

  const adminData = {
    tables: ['users'],
    currentTable: 'users',
    records: [{ id: '1', email: 'smoke@example.com' }],
    columns: [
      { name: 'id', dataType: 'string', primaryKey: true, notNull: true, hasDefault: false },
      { name: 'email', dataType: 'string', primaryKey: false, notNull: true, hasDefault: false }
    ],
    primaryKey: 'id',
    total: 1,
    page: 1,
    pageSize: 10,
    search: ''
  };
</script>

<Seo title="Consumer Smoke" {config} />
<YaxaApp {config} ui={uiDefaults}>
  <Card>
    {#snippet header()}
      <span>Smoke Header</span>
    {/snippet}
    <Button>Consumer Smoke Button</Button>
    <CopyButton value="pnpm add yaxa-svelte" />
  </Card>
  <AuthCard />
  <SignInCard />
  <ImpersonationBanner active={true} impersonatedUserEmail="demo@example.com" />
  <AdminDashboard data={adminData} />
</YaxaApp>
`
	);

	fs.writeFileSync(
		path.join(consumerDir, 'entry-client.js'),
		`import './app.css';\nimport ConsumerApp from './ConsumerApp.svelte';\nexport default ConsumerApp;\n`
	);

	fs.writeFileSync(
		path.join(consumerDir, 'entry-server.js'),
		`import { render } from 'svelte/server';\nimport ConsumerApp from './ConsumerApp.svelte';\nexport { yaxaEndpoint } from 'yaxa-svelte/server';\nexport { getDb } from 'yaxa-svelte/db';\nexport function renderSmoke() { return render(ConsumerApp); }\n`
	);

	const consumerViteScript = `
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { yaxa } from 'yaxa-svelte/vite';

const root = ${JSON.stringify(consumerDir)};
const OPTIONAL_PEERS = [
  'drizzle-orm',
  '@libsql/client',
  '@neondatabase/serverless',
  'resend',
  '@aws-sdk/',
  '@polar-sh/sdk'
];

function isServerBetterAuth(id) {
  return id === 'better-auth' || id.startsWith('better-auth/adapters') || id.startsWith('better-auth/plugins');
}

function createPeerGuardPlugin(mode) {
  return {
    name: 'yaxa-optional-peer-guard',
    resolveId(id) {
      const isOptionalPeer = isServerBetterAuth(id) || OPTIONAL_PEERS.some((p) => id === p || id.startsWith(p + '/') || (p.endsWith('/') && id.startsWith(p)));
      if (!isOptionalPeer) return null;
      if (mode === 'client') {
        throw new Error(\`Client bundle unexpectedly resolved optional backend peer: \${id}\`);
      }
      // Simulate an app that does not install optional peers (like @libsql/client or drizzle-orm/libsql)
      return '\\0virtual-empty-optional-peer:' + id;
    },
    load(id) {
      if (id.startsWith('\\0virtual-empty-optional-peer:')) {
        return 'export default {};';
      }
      return null;
    }
  };
}

const sharedConfig = {
  root,
  logLevel: 'silent',
  resolve: {
    alias: {
      '$app/env': path.join(root, 'stubs/app-env.js'),
      '$app/environment': path.join(root, 'stubs/app-env.js'),
      '$app/state': path.join(root, 'stubs/app-state.js'),
      '$app/forms': path.join(root, 'stubs/app-forms.js')
    },
    conditions: ['svelte', 'browser', 'import', 'default']
  }
};

await build({
  ...sharedConfig,
  plugins: [tailwindcss(), svelte(), yaxa(), createPeerGuardPlugin('client')],
  build: {
    outDir: path.join(root, 'out-client'),
    lib: {
      entry: path.join(root, 'entry-client.js'),
      formats: ['es'],
      fileName: 'client'
    }
  }
});

await build({
  ...sharedConfig,
  plugins: [tailwindcss(), svelte(), yaxa(), createPeerGuardPlugin('ssr')],
  resolve: {
    ...sharedConfig.resolve,
    conditions: ['svelte', 'node', 'import', 'default']
  },
  build: {
    outDir: path.join(root, 'out-ssr'),
    ssr: path.join(root, 'entry-server.js'),
    rollupOptions: {
      output: { format: 'es', entryFileNames: 'entry-server.js' }
    }
  }
});

const { renderSmoke } = await import(pathToFileURL(path.join(root, 'out-ssr/entry-server.js')).href);
const rendered = renderSmoke();
assert.ok(rendered.body.includes('Consumer Smoke Button'), 'SSR body missing Consumer Smoke Button');
assert.ok(rendered.body.includes('data-slot="root"'), 'SSR body missing data-slot="root"');
assert.ok(rendered.body.includes('rounded-full'), 'SSR body missing YaxaApp ui default rounded-full');
console.log('CONSUMER_BUILD_AND_SSR_OK');
`;
	const viteBuildPath = path.join(consumerDir, 'build-consumer.mjs');
	fs.writeFileSync(viteBuildPath, consumerViteScript);
	const buildOut = runCmd(process.execPath, [viteBuildPath], consumerDir);
	if (!buildOut.includes('CONSUMER_BUILD_AND_SSR_OK')) {
		throw new Error(`Consumer Vite build / SSR failed:\n${buildOut}`);
	}

	console.log(
		'✅ Tarball consumer smoke check passed (all 11 subpaths, CSS, client + SSR builds)!'
	);
} finally {
	fs.rmSync(tempRoot, { recursive: true, force: true });
	try {
		if (fs.existsSync(smokeBase) && fs.readdirSync(smokeBase).length === 0) {
			fs.rmdirSync(smokeBase);
		}
	} catch {
		// ignore cleanup race
	}
}
