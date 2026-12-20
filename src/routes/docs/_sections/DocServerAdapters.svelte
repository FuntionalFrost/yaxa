<script lang="ts">
	import Badge from '#lib/components/elements/Badge.svelte';
	import Callout from '#lib/components/content/Callout.svelte';
	import Card from '#lib/components/layout/Card.svelte';
	import CodeBlock from '#lib/components/elements/CodeBlock.svelte';
	import Tabs from '#lib/components/navigation/Tabs.svelte';

	let activeAdapter = $state('cloudflare');

	const adapterTabs = [
		{ value: 'cloudflare', label: 'Cloudflare Workers & D1' },
		{ value: 'vercel', label: 'Vercel & Netlify' },
		{ value: 'node', label: 'Node & Bun' },
		{ value: 'mobile', label: 'Mobile & Public APIs' },
		{ value: 'primitives', label: 'Policies, Forms & Idempotency' },
		{ value: 'ops', label: 'CLI, Health & Cron' }
	];

	const cfWorkerCode = `// src/hooks.server.ts
import { sequence } from '@sveltejs/kit/hooks';
import { createYaxaAuth, createYaxaAuthHook } from 'yaxa-svelte/auth';
import { createCorsHook, createSecurityHeadersHook } from 'yaxa-svelte/server';

export const handle = sequence(
	createCorsHook({ origin: ['https://app.example.com'] }),
	createSecurityHeadersHook(),
	createYaxaAuthHook({
		// Per-request factory binds Cloudflare platform.env & D1 cleanly
		auth: (event) =>
			createYaxaAuth({
				driver: 'd1',
				d1: event.platform?.env?.DB,
				env: event.platform?.env
			})
	})
);`;

	const cfRateLimitCode = `// src/routes/api/projects/+server.ts
import {
	yaxaEndpoint,
	rateLimit,
	createCloudflareKvRateLimitStore,
	createUpstashBroadcaster
} from 'yaxa-svelte/server';

export const POST = yaxaEndpoint({
	guards: [
		rateLimit({
			points: 30,
			windowSeconds: 60,
			trustProxy: true,
			store: (event) => createCloudflareKvRateLimitStore(event.platform!.env.RATE_LIMIT_KV)
		})
	],
	handle: async (ctx) => {
		ctx.waitUntil(fetch('https://analytics.example.com/ingest', { method: 'POST' }));
		return { ok: true };
	}
});`;

	const vercelCode = `// Distributed rate limiting & SSE across serverless instances
import {
	yaxaEndpoint,
	yaxaSSE,
	rateLimit,
	createUpstashRateLimitStore,
	createUpstashBroadcaster
} from 'yaxa-svelte/server';

const store = createUpstashRateLimitStore(); // UPSTASH_REDIS_REST_URL + TOKEN
const broadcaster = createUpstashBroadcaster();

export const POST = yaxaEndpoint({
	guards: [rateLimit({ points: 60, windowSeconds: 60, trustProxy: true, store })],
	handle: async (ctx) => {
		ctx.waitUntil(broadcaster.publish('org:1', 'updated', { by: ctx.user?.id }));
		return { ok: true };
	}
});

export const GET = yaxaSSE({ broadcaster, channel: 'org:1' });`;

	const nodeBunCode = `// src/lib/server/worker.ts — Graceful shutdown on Node & Bun
import { createJobRunner, defineWorker } from 'yaxa-svelte/server';
import { createDb } from 'yaxa-svelte/db';

const db = await createDb(); // Lazy-loads only the configured driver
const runner = createJobRunner({
	db,
	workers: [
		defineWorker('email.welcome', async (payload: { to: string }) => {
			console.log('Sending welcome email to', payload.to);
		})
	]
});

runner.start();

// Drain in-flight jobs cleanly before SIGTERM exits
process.on('SIGTERM', async () => {
	await runner.drain(30_000);
	process.exit(0);
});`;

	const mobileApiCode = `// Mobile / external API route with Bearer auth & CORS
import { z } from 'zod';
import { yaxaEndpoint, requireBearer, csrfGuard } from 'yaxa-svelte/server';
import { testEndpoint } from 'yaxa-svelte/testing';

export const POST = yaxaEndpoint({
	guards: [
		csrfGuard({ allowBearer: true }),
		requireBearer({
			verify: async (token) => (token === 'secret' ? { id: 'usr_1', role: 'member' } : null)
		})
	],
	schema: { body: z.object({ title: z.string().min(1) }) },
	handle: ({ body, user }) => ({ createdBy: user.id, title: body.title })
});`;

	const primitivesCode = `// Resource policy, idempotency, auto-invalidation & progressive form actions
import { z } from 'zod';
import {
	definePolicy,
	requireCan,
	yaxaEndpoint,
	yaxaFormAction,
	parseCursorQuery,
	createCursorResponse
} from 'yaxa-svelte/server';

const projectPolicy = definePolicy<{ id: string; role: string }, { ownerId: string }>({
	update: (user, proj) => proj.ownerId === user.id || user.role === 'admin'
});

export const PATCH = yaxaEndpoint({
	guards: [requireCan(projectPolicy, 'update', (e) => ({ ownerId: e.locals.user?.id }))],
	idempotency: { ttlSeconds: 300 }, // Replays duplicate Idempotency-Key safely
	invalidate: ['projects'], // Emits X-Yaxa-Invalidate -> createApiClient auto-invalidates QueryClient
	handle: async ({ body }) => ({ updated: true, body })
});

export const actions = {
	default: yaxaFormAction({
		schema: z.object({ title: z.string().min(3) }),
		handle: async ({ data }) => ({ saved: true, title: data.title })
	})
};`;

	const opsCode = `// Health probe, Cron trigger, & Custom Project CLI Command
import { createHealthHandler, createCronHandler, defineCommand } from 'yaxa-svelte/server';

// src/routes/api/health/+server.ts
export const GET_HEALTH = createHealthHandler({
	version: '1.0.0',
	checks: { db: async () => true }
});

// src/routes/api/cron/+server.ts
export const GET_CRON = createCronHandler({
	tasks: { cleanup: async () => ({ purged: 12 }) }
});

// src/lib/server/commands/seed-demo.command.ts (run with: npx yaxa run seed-demo)
export default defineCommand({
	name: 'seed-demo',
	description: 'Seed local development data',
	async run(ctx) {
		ctx.log(\`Seeding in \${ctx.cwd}\`);
	}
});`;
</script>

<div class="space-y-10">
	<header class="space-y-3 border-b border-neutral-200 pb-6 dark:border-neutral-800">
		<div class="flex flex-wrap items-center gap-2">
			<Badge variant="soft" color="primary">Production Ready</Badge>
			<Badge variant="outline">yaxa-svelte/server</Badge>
			<Badge variant="outline">yaxa-svelte/db</Badge>
		</div>
		<h1 class="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
			Server API &amp; Deployment Adapters
		</h1>
		<p class="max-w-3xl text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
			Zero-dependency server primitives engineered to run cleanly across
			<code class="text-primary-600 dark:text-primary-400">adapter-cloudflare</code>,
			<code class="text-primary-600 dark:text-primary-400">adapter-vercel</code>,
			<code class="text-primary-600 dark:text-primary-400">adapter-netlify</code>,
			<code class="text-primary-600 dark:text-primary-400">adapter-node</code>,
			<code class="text-primary-600 dark:text-primary-400">adapter-bun</code>, and
			<code class="text-primary-600 dark:text-primary-400">adapter-static</code>.
		</p>
	</header>

	<Callout type="tip" title="Zero Unused Driver Bundling">
		Use <code class="font-mono text-xs">await createDb()</code> from
		<code class="font-mono text-xs">yaxa-svelte/db</code> to dynamically import only your chosen
		database driver (<code class="font-mono text-xs">neon</code>,
		<code class="font-mono text-xs">turso</code>, or <code class="font-mono text-xs">d1</code>) so
		unused SDKs never inflate Edge or Workers bundles.
	</Callout>

	<section class="space-y-4">
		<Tabs items={adapterTabs} bind:value={activeAdapter} />

		{#if activeAdapter === 'cloudflare'}
			<div class="space-y-4">
				<CodeBlock filename="src/hooks.server.ts" language="typescript" code={cfWorkerCode} />
				<CodeBlock
					filename="src/routes/api/projects/+server.ts"
					language="typescript"
					code={cfRateLimitCode}
				/>
			</div>
		{:else if activeAdapter === 'vercel'}
			<CodeBlock
				filename="src/routes/api/events/+server.ts"
				language="typescript"
				code={vercelCode}
			/>
		{:else if activeAdapter === 'node'}
			<CodeBlock filename="src/lib/server/worker.ts" language="typescript" code={nodeBunCode} />
		{:else if activeAdapter === 'mobile'}
			<CodeBlock
				filename="src/routes/api/v1/items/+server.ts"
				language="typescript"
				code={mobileApiCode}
			/>
		{:else if activeAdapter === 'primitives'}
			<CodeBlock
				filename="src/routes/projects/[id]/+page.server.ts"
				language="typescript"
				code={primitivesCode}
			/>
		{:else}
			<CodeBlock
				filename="src/lib/server/commands/seed-demo.command.ts"
				language="typescript"
				code={opsCode}
			/>
		{/if}
	</section>

	<section class="grid gap-4 md:grid-cols-2">
		<Card class="p-5">
			<h2 class="text-base font-semibold text-neutral-900 dark:text-white">
				Cross-Platform Edge Primitives
			</h2>
			<ul class="mt-3 space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
				<li>
					<code class="font-mono text-xs">ctx.waitUntil(promise)</code> &amp;
					<code class="font-mono text-xs">waitUntil(event, promise)</code> auto-bind Cloudflare
					<code class="font-mono text-xs">platform.ctx</code> and Vercel/Netlify
					<code class="font-mono text-xs">platform.context</code>.
				</li>
				<li>
					<code class="font-mono text-xs">env?: Record&lt;string, string | undefined&gt;</code>
					supported across <code class="font-mono text-xs">db</code>,
					<code class="font-mono text-xs">auth</code>,
					<code class="font-mono text-xs">storage</code>,
					<code class="font-mono text-xs">email</code>, and
					<code class="font-mono text-xs">polar</code>.
				</li>
				<li>
					<code class="font-mono text-xs">rateLimit(&#123; trustProxy: false &#125;)</code>
					prevents <code class="font-mono text-xs">X-Forwarded-For</code> spoofing by default.
				</li>
				<li>
					<code class="font-mono text-xs">definePolicy</code> /
					<code class="font-mono text-xs">requireCan</code>,
					<code class="font-mono text-xs">yaxaFormAction</code>, and
					<code class="font-mono text-xs">idempotency</code> for safe mutations.
				</li>
			</ul>
		</Card>

		<Card class="p-5">
			<h2 class="text-base font-semibold text-neutral-900 dark:text-white">
				Distributed Stores, CLI &amp; Testing
			</h2>
			<ul class="mt-3 space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
				<li>
					<code class="font-mono text-xs">createUpstashRateLimitStore()</code>,
					<code class="font-mono text-xs">createCloudflareKvRateLimitStore(kv)</code>, &amp;
					<code class="font-mono text-xs">createUpstashBroadcaster()</code>.
				</li>
				<li>
					<code class="font-mono text-xs">X-Yaxa-Invalidate</code> auto-invalidates
					<code class="font-mono text-xs">QueryClient</code>, plus
					<code class="font-mono text-xs">parseCursorQuery()</code> &amp;
					<code class="font-mono text-xs">createHealthHandler()</code>.
				</li>
				<li>
					<code class="font-mono text-xs">npx yaxa init</code>,
					<code class="font-mono text-xs">yaxa make:*</code>,
					<code class="font-mono text-xs">defineCommand()</code>, and
					<code class="font-mono text-xs">testEndpoint()</code>.
				</li>
			</ul>
		</Card>
	</section>
</div>
