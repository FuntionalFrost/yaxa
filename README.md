<div align="center">

# Yaxa

**The Intuitive Svelte UI & Solo SaaS Library**  
_Nuxt UI v4 & Nuxt UI Pro Equivalent for SvelteKit 2 & 3 & Svelte 5 with Built-in SEO & SaaS Parity._

[![Live Demo](https://img.shields.io/badge/Live_Demo-yaxa.vercel.app-000000?style=flat&logo=vercel&logoColor=white)](https://yaxa.vercel.app)
[![npm version](https://img.shields.io/npm/v/yaxa-svelte.svg?color=CB3837&logo=npm)](https://www.npmjs.com/package/yaxa-svelte)
[![npm downloads](https://img.shields.io/npm/dm/yaxa-svelte.svg?color=blue)](https://www.npmjs.com/package/yaxa-svelte)
[![Svelte 5](https://img.shields.io/badge/Svelte-5.0+-FF3E00?style=flat&logo=svelte&logoColor=white)](https://svelte.dev)
[![SvelteKit](https://img.shields.io/badge/SvelteKit-2_%26_3-FF3E00?style=flat&logo=svelte&logoColor=white)](https://kit.svelte.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Bits UI](https://img.shields.io/badge/Bits_UI-v2-18181b?style=flat)](https://bits-ui.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)
[![Security Policy](https://img.shields.io/badge/Security-Policy-blue.svg)](SECURITY.md)
[![Contributing](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Sponsor](https://img.shields.io/badge/Sponsor-%E2%99%A5-ea4aaa?style=flat&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/FuntionalFrost)

<br />

[**🚀 Live Demo**](https://yaxa.vercel.app) &nbsp;•&nbsp;
[**📚 Documentation**](https://yaxa.vercel.app/docs) &nbsp;•&nbsp;
[**🎨 Theme Studio**](https://yaxa.vercel.app/theme) &nbsp;•&nbsp;
[**💼 SaaS Showcase**](https://yaxa.vercel.app/saas) &nbsp;•&nbsp;
[**⚡ Scalar API Reference**](https://yaxa.vercel.app/api/docs)

</div>

---

## 🌟 Overview

**Yaxa** brings the full developer experience, visual elegance, and full-stack toolkit of **Nuxt UI** and the **Nuxt SEO + SaaS ecosystem** to **SvelteKit 2 & 3** and **Svelte 5**.

- 🎨 **Tailwind CSS v4 Native Tokens**: Styled with `@theme` variables; harmonic radius scale (`--radius-xs` to `--radius-4xl`), chart palette tokens (`--color-chart-1` to `--color-chart-5`), atmospheric utilities (`yaxa-grain` & `yaxa-mesh-glow`), and auto-adaptive scrollbars.
- 🎛️ **Visual Web Theme Studio**: Interactive runtime palette designer (`/theme` and `<ThemeStudio />`) with live sandbox preview and 1-click token export.
- 🤖 **AI-Native Primitives**: Drop-in `<AiChat>` (with built-in `<Markdown>` rendering), `<PromptBar>`, `<AiThought>`, and `<AiToolCall>` for conversational interfaces and agentic workflows.
- 📊 **Zero-Dependency SVG Charts**: Pure Svelte 5 `<LineChart>`, `<AreaChart>`, `<BarChart>`, `<DonutChart>`, `<RadarChart>`, and inline `<Sparkline>` with responsive tooltips, curved splines, and theme-palette synchronisation.
- ⚡ **Pure Svelte 5 Runes**: Built using `$state`, `$derived`, `$props`, and `$bindable` — zero Virtual DOM overhead.
- ♿ **Accessible by Default**: Headless primitives powered by **Bits UI**, verified with unit `axe-core` checks and real-browser Playwright WCAG 2 AA contrast audits (`pnpm test:e2e`).
- 🎨 **Uniform Slot Theming & App-Wide Defaults (`data-slot`, `ui`, `<YaxaApp ui={...}>`)**: 100% of visual primitives (114 components across Elements, Forms, Layout, Navigation, Overlays, Content, Charts, AI, Blocks, Legal/Theme, and SaaS/Auth) expose semantic `data-slot="..."` targets and typed `ui` slot overrides, with global design-system defaults via `defineYaxaUi` / `<YaxaApp ui={...}>` and automatic `tailwind-merge` resolution (`mergeUi`).
- 🚀 **100% DRY SEO Parity**: Automate dynamic Open Graph cards (`/api/og`), environment-aware `robots.txt`, XML sitemaps with human-readable `sitemap.xsl` stylesheets, PWA manifests, and Schema.org JSON-LD from a single `src/site.config.ts`.
- 🔐 **Batteries-Included SaaS Suite**: Pre-integrated **Better-Auth**, multi-dialect **Drizzle ORM** (Neon PostgreSQL & Turso LibSQL/SQLite), **Polar.sh** payments & webhook sync, and **Resend** transactional emails.
- 🧩 **114 Visual Components**: Elements, `<KanbanBoard>`, `<Calendar>`, `<DataTable>` with floating `<ActionBar>`, `<Banner>`, `<Tour>` / `<Spotlight>`, `<Marquee>`, `<ScrollArea>`, `<CopyButton>`, `<Markdown>` & `<Collapsible>`, compound `<Skeleton recipe="...">` layouts, AI primitives, charts, advanced forms (`<InputTags>`, `<RichTextEditor>`, `<PhoneInput>`, `<CreditCardInput>`), layout, overlays, `<NavigationMenu>`, sliding segmented `<Tabs>`, native `<Toast>` / `<Toaster>`, and drop-in SaaS widgets (`<AuthCard>`, `<UserMenu>`, `<PricingTable>`, `<SubscriptionCard>`).
- 🛠️ **Composable Runes**: `useShortcuts`, `useClipboard`, `useColorMode`, `useToast`, `useMediaQuery`, `useDebounce`, `useIdle`, `useGate`, `defineFlags`, `useFeatureFlag`, `useAuth` (`yaxa-svelte/auth`).

---

## 📦 Quickstart

### 1. Install Dependencies

Install `yaxa-svelte` along with Tailwind CSS v4:

```bash
# Core package (built-in SVG icons included; @lucide/svelte is optional)
pnpm add yaxa-svelte

# Tailwind CSS v4 (Dev Dependencies)
pnpm add -D tailwindcss @tailwindcss/vite @tailwindcss/typography
```

_(Optional full-stack SaaS features: `pnpm add better-auth drizzle-orm @polar-sh/sdk resend`)_

---

### 2. Configure `vite.config.ts`

Add Tailwind CSS and the `yaxa()` plugin to your Vite plugins:

```ts
// vite.config.ts
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { yaxa } from 'yaxa-svelte/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit(), yaxa()]
});
```

---

### 3. Define Your Site Configuration

Create `src/site.config.ts` — your single source of truth for branding, metadata, licensing, and SEO:

```ts
// src/site.config.ts
import { defineSiteConfig } from 'yaxa-svelte';

export const siteConfig = defineSiteConfig({
	name: 'My Indie SaaS',
	title: 'My Indie SaaS — Build Fast with SvelteKit',
	description: 'Fast, beautiful, accessible web applications.',
	url: 'https://my-app.com',
	// Single-email mode: Solo devs can set one email for contact, support & DPO
	email: 'hello@my-app.com',
	project: {
		license: 'MIT',
		type: 'open-source',
		repositoryUrl: 'https://github.com/my-org/my-app'
	},
	theme: {
		accent: 'svelte', // 'svelte' | 'emerald' | 'amber' | 'sky' | 'violet' | 'rose' | 'indigo'
		neutral: 'zinc', // 'zinc' | 'slate' | 'stone' | 'neutral'
		defaultMode: 'dark'
	},
	socials: {
		github: 'https://github.com/my-org/my-app'
	}
});
```

---

### 4. Import CSS & Wrap Root Layout

**Option A: Turnkey Zero-Config** (Default)
Import `yaxa-svelte/yaxa.css` and wrap your app in `<YaxaApp>`:

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
	import 'yaxa-svelte/yaxa.css';
	import { YaxaApp } from 'yaxa-svelte';
	import { siteConfig } from '../site.config'; // or $lib/site.config

	let { data, children } = $props();
</script>

<YaxaApp config={siteConfig} user={data?.user}>
	{@render children()}
</YaxaApp>
```

**Option B: Optimized Tailwind CSS v4 Pipeline** (Maximum build performance & deduplication)
If your project already imports Tailwind in `src/app.css`, simply import the standalone theme tokens (Tailwind v4 automatically scans Yaxa's components via `@source` embedded in `theme.css`):

```css
/* src/app.css */
@import 'tailwindcss';
@plugin '@tailwindcss/typography';
@import 'yaxa-svelte/theme.css';
```

Then in `src/routes/+layout.svelte`, simply import `../app.css` instead of `yaxa.css`:

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
	import '../app.css';
	import { YaxaApp } from 'yaxa-svelte';
	import { siteConfig } from '../site.config';

	let { data, children } = $props();
</script>

<YaxaApp config={siteConfig} user={data?.user}>
	{@render children()}
</YaxaApp>
```

---

## 🛡️ 1-Line Server SEO & Auth Automation

Handle **all 5 SEO endpoints** and **Better-Auth session parsing** in `src/hooks.server.ts`:

```ts
// src/hooks.server.ts
import { sequence } from '@sveltejs/kit/hooks';
import { createYaxaHook } from 'yaxa-svelte/seo';
import { createYaxaAuth, createYaxaAuthHook } from 'yaxa-svelte/auth';
import { siteConfig } from './site.config';

const yaxaHook = createYaxaHook(siteConfig);
const auth = createYaxaAuth();
const authHook = createYaxaAuthHook({
	auth,
	protectedPaths: ['/dashboard', '/settings', '/billing'],
	loginPath: '/login'
});

export const handle = sequence(yaxaHook, authHook);
```

> **Pure Static Sites (`@sveltejs/adapter-static`):** Import directly from `yaxa-svelte/seo` (`createSitemapHandler`, `createRobotsHandler`, `createOgImageHandler`, `generateSitemapXsl`) with `export const prerender = true`. Completely headless with **zero DB, auth, or server runtime peer dependencies**.

````

---

## 🛡️ Declarative Feature Gating (`<Gate />` & `useGate()`)

Declarative and programmatic subscription tier and RBAC gating with automatic Svelte 5 context fallback:

```svelte
<script lang="ts">
 import { Gate, useGate } from 'yaxa-svelte';

 const gate = useGate();
</script>

<!-- 0 props needed when wrapped in <YaxaApp user={data.user}> -->
<Gate requiredPlan="pro" preview={true}>
 <AdvancedAnalyticsWidget />
</Gate>
````

---

## 🗄️ Drizzle Admin & Introspection Suite (`yaxa-svelte/admin`)

Dual-mode Drizzle ORM administration and introspection suite with live CRUD table editor, developer sandbox, and user impersonation:

```ts
// Approach A (Zero-File Route Interceptor in src/hooks.server.ts)
import { sequence } from '@sveltejs/kit/hooks';
import { createYaxaAdminHook } from 'yaxa-svelte/admin';
import { db, schemaPg as schema } from 'yaxa-svelte/db'; // or your project's $lib/server/db

export const handle = sequence(createYaxaAdminHook({ db, schema, path: '/admin' }));
```

---

## ☁️ Cloud Storage (`useUpload()` & Presigned S3/R2 Uploads)

```svelte
<!-- Client Upload with Progress Tracking -->
<script lang="ts">
	import { useUpload } from 'yaxa-svelte';
	const uploader = useUpload({ endpoint: '/api/upload' });
</script>

<input type="file" onchange={(e) => uploader.upload(e.currentTarget.files[0])} />
```

---

## 💳 Polar.sh Payments & Webhook Synchronization

Create a webhook endpoint in `src/routes/api/webhooks/polar/+server.ts`:

```ts
// src/routes/api/webhooks/polar/+server.ts
import { createPolarWebhookHandler } from 'yaxa-svelte/polar';

export const POST = createPolarWebhookHandler();
```

---

## ⚡ Type-Safe Endpoint Pipeline (`yaxaEndpoint` & Declarative Guards)

Eliminate endpoint boilerplate in `+server.ts` with declarative auth guards, sliding-window rate limiting, multi-engine validation (Zod, Valibot, Standard Schema), and RFC 7807 Problem Details:

```ts
// src/routes/api/projects/+server.ts
import { yaxaEndpoint, requireAuth, requireRole, rateLimit } from 'yaxa-svelte/server';
import { z } from 'zod';

const CreateProjectSchema = z.object({
	name: z.string().min(3),
	description: z.string().optional()
});

export const POST = yaxaEndpoint({
	status: 201,
	guards: [
		requireAuth(),
		requireRole(['admin', 'owner']),
		rateLimit({ points: 20, windowSeconds: 60 })
	],
	schema: {
		body: CreateProjectSchema
	},
	handle: async ({ body, user, orgId }) => {
		// Guaranteed type-safe body, authenticated user, and active orgId
		return { id: 'proj_123', name: body.name, orgId };
	}
});
```

---

## 📜 Auto-Generated OpenAPI 3.1 & Interactive Docs (`/api/docs`)

Instantly generate an OpenAPI 3.1 specification and host interactive documentation ([Scalar](https://scalar.com/) or Swagger UI) directly from your `yaxaEndpoint` routes:

```ts
// src/routes/api/docs/+server.ts
import { createApiDocsHandler } from 'yaxa-svelte/server';
import { POST as createProject } from '../projects/+server';

export const GET = createApiDocsHandler({
	title: 'Acme SaaS API',
	version: '1.0.0',
	theme: 'scalar', // 'scalar' (default) | 'swagger'
	endpoints: {
		'/api/projects': {
			POST: createProject
		}
	}
});
```

- **Interactive Reference UI:** Open `/api/docs` in your browser (supports `?theme=scalar` (default) or `?theme=swagger`).
- **Live Demo:** Try it live on [yaxa.vercel.app/api/docs](https://yaxa.vercel.app/api/docs).
- **Raw OpenAPI 3.1 JSON:** Request `/api/docs?format=json` or send `Accept: application/json` for SDK generation.

---

## ⏱️ Embedded Background Workflows & Persistent Job Queue

Persistent, zero-infrastructure background task processing backed by your existing Drizzle database (Postgres or SQLite/Turso). Features atomic row leasing, exponential retry backoff with jitter, Dead-Letter Queue (DLQ), and dual execution models (Serverless Cron or long-running worker):

```ts
import { enqueueJob, defineWorker, createJobRunner, eventBus } from 'yaxa-svelte/server';

// 1. Decoupled domain events
eventBus.subscribe('user.created', async ({ userId, email }) => {
	// 2. Enqueue background job (optionally pass { db } or active transaction { tx } for transactional outbox)
	await enqueueJob(
		'send-welcome-email',
		{ userId, email },
		{
			// db,
			delay: '5m', // '30s', '5m', '2h', or ms
			priority: 10,
			maxAttempts: 5
		}
	);
});

// 3. Define worker
const emailWorker = defineWorker('send-welcome-email', async (payload, { job, logger }) => {
	logger.info(`Sending welcome email (attempt ${job.attempts + 1})`);
	await sendEmail(payload.email);
});

// 4. Run in Serverless Cron (Vercel Cron) or background container
export const runner = createJobRunner({
	// db, // Optional Drizzle client (defaults to in-memory store)
	workers: [emailWorker],
	batchSize: 10
});

// In src/routes/api/cron/jobs/+server.ts:
export const GET = async () => {
	const result = await runner.processNextBatch();
	return Response.json(result);
};
```

---

## 📡 Real-Time Server-Sent Events (`yaxaSSE`, `broadcast`, & `useSSE`)

Zero-infrastructure real-time communication across serverless and Node.js without third-party subscriptions. Features declarative SSE streaming, automatic keep-alive heartbeats, multi-channel pub/sub broadcasting, and a reactive Svelte 5 client rune with exponential reconnect backoff:

```ts
// 1. Server-Sent Events Endpoint (src/routes/api/events/+server.ts)
import { yaxaSSE, requireAuth } from 'yaxa-svelte/server';

export const GET = yaxaSSE({
	guards: [requireAuth()],
	channel: (event) => `org:${event.locals.orgId}`,
	keepAliveIntervalMs: 15000, // Heartbeat ping prevents proxy & Vercel timeouts
	onConnect: ({ send, user }) => {
		send('connected', { userId: user.id });
	}
});

// 2. Publish from anywhere (Endpoints, Webhooks, Background Workers)
import { broadcast } from 'yaxa-svelte/server';

await broadcast(`org:${orgId}`, 'invoice.settled', {
	invoiceId: 'inv_4982',
	amount: 29.0
});
```

```svelte
<!-- 3. Reactive Svelte 5 Client Rune -->
<script lang="ts">
	import { useSSE } from 'yaxa-svelte';

	const stream = useSSE('/api/events');

	// Typed event listeners with automatic cleanup
	stream.on('invoice.settled', (data) => {
		toast.success(`Payment settled: $${data.amount}`);
	});
</script>

<Badge color={stream.connected ? 'success' : 'neutral'}>
	{stream.connected ? 'Live Stream' : 'Connecting...'}
</Badge>
```

---

## 🤖 AI Streaming Bridge & Runes Chat (`useAiChat` & `createAiStreamHandler`)

Zero-boilerplate bridge connecting SvelteKit streaming endpoints directly to `<AiChat>`, with progressive text streaming, thought duration/step inspection, tool invocation cards, and abortable retries:

```ts
// 1. Server Streaming Endpoint (src/routes/api/ai/chat/+server.ts)
import { createAiStreamHandler, requireAuth } from 'yaxa-svelte/server';

export const POST = createAiStreamHandler({
	guards: [requireAuth()],
	// Built-in realistic mock streaming for instant zero-config dev & demos,
	// or provide your custom handler with Google Gemini, Anthropic, or OpenAI:
	handler: async function* ({ messages }) {
		yield { type: 'thought', thought: { running: true, text: 'Analyzing user request...' } };
		// Yield text deltas, thoughts, and tool call states
		yield { type: 'text', delta: 'Hello from your AI backend!' };
		yield { type: 'done' };
	}
});
```

```svelte
<!-- 2. Svelte 5 Client Chat (+page.svelte) -->
<script lang="ts">
	import { AiChat, useAiChat } from 'yaxa-svelte';

	const chat = useAiChat({ api: '/api/ai/chat' });
</script>

<AiChat
	messages={chat.messages}
	loading={chat.loading}
	onsend={(text) => chat.send(text)}
	onstop={() => chat.stop()}
	onretry={(msg) => chat.retry(msg)}
/>
```

---

## 🔗 End-to-End Type-Safe Client RPC (`createApiClient`)

Zero-codegen end-to-end type safety bridging your server `yaxaEndpoint` routes directly into Svelte 5 components and universal `load` functions. Adds less than 500 bytes gzipped to your client bundle:

```ts
// 1. Define Route Type Map (src/lib/api.ts)
export type AppApi = {
	'/api/projects': typeof import('../routes/api/projects/+server');
	'/api/projects/[id]': typeof import('../routes/api/projects/[id]/+server');
};
```

```svelte
<!-- 2. Type-Safe Client in Svelte 5 (+page.svelte) -->
<script lang="ts">
	import { createApiClient } from 'yaxa-svelte';
	import type { AppApi } from '$lib/api';

	const api = createApiClient<AppApi>();

	async function createProject() {
		// ✨ Autocompleted URL, body, query, and response!
		const { data, error, ok } = await api['/api/projects'].post({
			body: { name: 'Apollo SaaS' },
			query: { notify: true }
		});

		if (error) {
			// 🛡️ Strongly typed RFC 7807 ProblemDetails
			toast.error(error.title, error.detail);
			return;
		}

		toast.success(`Created ${data.name} (#${data.id})`);
	}
</script>
```

```ts
// 3. Universal SSR Load Function with SvelteKit fetch (src/routes/projects/+page.ts)
export const load = async ({ fetch }) => {
	const api = createApiClient<AppApi>({ fetch });
	const { data: projects } = await api['/api/projects'].get();
	return { projects: projects ?? [] };
};
```

---

## ⚡ Runes-Native Reactive Query & Realtime RPC (`createQuery`, `createMutation`)

A zero-overhead, runes-native query and mutation cache built specifically for Svelte 5. Features request coalescing, stale-while-revalidate, window focus revalidation, optimistic updates with automatic rollback, and live SSE cache invalidation:

```svelte
<!-- src/routes/projects/+page.svelte -->
<script lang="ts">
	import { api } from '$lib/api';
	import { createQuery, createMutation } from 'yaxa-svelte';

	let activeOrg = $state('org_123');

	// 1. Reactive Query: auto-refetches when activeOrg changes
	const projects = createQuery(() => api['/api/projects'].get({ query: { orgId: activeOrg } }), {
		staleTimeMs: 15_000,
		refetchOnWindowFocus: true,
		subscribeToSse: `org:${activeOrg}/projects` // ⚡ Live SSE invalidation
	});

	// 2. Optimistic Mutation with Automatic Rollback on RFC 7807 Error
	const createProject = createMutation(
		(name: string) => api['/api/projects'].post({ body: { name, orgId: activeOrg } }),
		{
			onMutate: (name) => {
				const previous = projects.data;
				projects.optimisticUpdate((curr) => [
					{ id: 'temp-' + Date.now(), name, status: 'creating' },
					...(curr ?? [])
				]);
				return { previous }; // Snapshot for rollback
			},
			onError: (err, _name, context) => {
				if (context?.previous) projects.setData(context.previous);
				toast.error(err.title, err.detail);
			},
			onSettled: () => projects.invalidate()
		}
	);
</script>

{#if projects.isLoading}
	<Skeleton count={3} class="h-10 w-full" />
{:else if projects.data}
	<ul>
		{#each projects.data as project}
			<li class={project.id.startsWith('temp-') ? 'opacity-50' : ''}>
				{project.name}
			</li>
		{/each}
	</ul>
{/if}

<Button onclick={() => createProject.mutate('New Project')} loading={createProject.isPending}>
	Create Project
</Button>
```

---

## 📦 Subpath Exports Architecture

| Subpath                 | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| :---------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `yaxa-svelte`           | Core UI Primitives, Content (`<Markdown />`, `<Collapsible />`, `<Callout />`, `<CodeGroup />`, `<Steps />`), Enterprise Views (`<KanbanBoard />`, `<Calendar />`), SEO Components, `<Gate />`, Feature Flags (`defineFlags`, `useFeatureFlag`), Type-Safe Client RPC (`createApiClient`), Runes Query Engine (`createQuery`, `createMutation`, `QueryClient`), Theme System & Composables                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `yaxa-svelte/seo`       | Standalone SEO & Agent Engine: Sitemaps, robots.txt, XSL stylesheets, OpenGraph SVG & PNG fallback (`ogImageFormat`, `svgToPng`, `fallbackPng`), Schema.org JSON-LD (FAQPage, Product), WebManifest, llms.txt, skill.md, `useSeo()` runes, and prerendering utilities (Zero DB/Auth dependencies; 100% compatible with `@sveltejs/adapter-static`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `yaxa-svelte/admin`     | Drizzle ORM Schema Introspection, `<AdminDashboard />`, `createYaxaAdminHook`, `createDrizzleAdmin`, `<DevSandbox />` (with live Feature Flag overrides), `<RecordDrawer />`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `yaxa-svelte/server`    | 100% Peer-Dependency-Free Server Toolkit: `yaxaEndpoint` Pipeline (`ctx.waitUntil`, `waitUntil`, `idempotency`, `invalidate` -> `X-Yaxa-Invalidate`), Progressive Form Actions (`yaxaFormAction`), Policy Engine (`definePolicy`, `requireCan`, `authorize`), Custom CLI Commands (`defineCommand` + `npx yaxa` CLI: `init`, `add`, `make:endpoint`, `make:action`, `make:policy`, `make:worker`, `make:command`, `run`), Idempotency (`createIdempotencyInterceptor`, `MemoryIdempotencyStore`, `createUpstashIdempotencyStore`, `createCloudflareKvIdempotencyStore`), Health & Cron (`createHealthHandler`, `createCronHandler`), W3C Distributed Tracing (`traceparent`, `requestId`), Contextual Logger & `Server-Timing` Metrics, Declarative Guards (`requireAuth`, `requireRole`, `requireBearer`, `rateLimit` with `trustProxy` & `RateLimitStore`, `createUpstashRateLimitStore`, `createCloudflareKvIdempotencyStore`, `createCloudflareKvRateLimitStore`, `csrfGuard`), CORS (`createCorsHook`, `buildCorsHeaders`), Security Headers (`createSecurityHeadersHook`), HMAC Webhooks (`createWebhookHandler`, `verifyWebhookSignature`), OpenAPI 3.1 & Scalar Docs, RFC 7807, Real-Time SSE (`yaxaSSE`, `broadcast`, `createUpstashBroadcaster`), AI Streaming (`createAiStreamHandler`), Background Jobs (`enqueueJob`, `createJobRunner` with `.drain()`), Cursor Pagination (`parseCursorQuery`, `createCursorResponse`), and `eventBus` |
| `yaxa-svelte/auth`      | Better-Auth client & server integration (`useAuth`, `<SignInCard />`, `<SignUpCard />`, `<ResetPasswordCard />`, `<AuthCard />`, `<PasskeyUI />`, `<TwoFactorModal />`, `createYaxaAuth`, per-request `createYaxaAuthHook`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `yaxa-svelte/db`        | Multi-dialect Drizzle ORM lazy factory (`createDb`, `getDb`, `parseCursorQuery`, `createCursorResponse`, `schemaPg`, `schemaSqlite`) for Neon (PostgreSQL), Turso (SQLite/LibSQL), and Cloudflare D1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `yaxa-svelte/polar`     | Polar.sh billing, customer portal sessions, and webhook synchronization (with `env` / D1 support)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `yaxa-svelte/email`     | Resend transactional email templates with `env` support and automatic development console fallback                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `yaxa-svelte/storage`   | AWS S3 and Cloudflare R2 presigned upload URL generators (with `env` / `platform.env` support)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `yaxa-svelte/testing`   | Test mocks & utilities (`createMockSiteConfig`, `createMockUser`, `createTestWrapperProps`, `testEndpoint`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `yaxa-svelte/vite`      | Turnkey Vite plugin (`yaxa()`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `yaxa-svelte/yaxa.css`  | Standalone turnkey Tailwind CSS v4 stylesheet with base styling, `@theme`, and scrollbars                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `yaxa-svelte/theme.css` | Pure Tailwind CSS v4 design tokens, `:root` variables, and harmonic radius scale without `@import 'tailwindcss'`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

---

## 🧩 Component Library

| Category               | Components                                                                                                                                                                                                                                                                                                                                                  |
| :--------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Theming & Studio**   | `<ThemeStudio>`, `theme`, `ACCENT_PALETTES`, `NEUTRAL_PALETTES`, `RADIUS_PRESETS`, Harmonic Radius Multiplier Scale, Chart Palette Series Tokens                                                                                                                                                                                                            |
| **AI Primitives**      | `<AiChat>` (with built-in `<Markdown>` rendering), `<PromptBar>`, `<AiThought>`, `<AiToolCall>`, `useAiChat`                                                                                                                                                                                                                                                |
| **Charts (Pure SVG)**  | `<LineChart>`, `<AreaChart>`, `<BarChart>`, `<DonutChart>`, `<RadarChart>`, `<Sparkline>` (0 external charting dependencies, auto-responsive, dark/light theme aware)                                                                                                                                                                                       |
| **SaaS & Auth Suite**  | `<Gate>` (with `flag` & `requiredPlan`), `<UserMenu>`, `<OrgSwitcher>`, `<PricingCard>`, `<PricingTable>`, `<SubscriptionCard>`, `useGate`, `defineFlags`, `useFeatureFlag`, `useUpload` (Root); `<SignInCard>`, `<SignUpCard>`, `<ResetPasswordCard>`, `<AuthCard>`, `<PasskeyUI>`, `<TwoFactorModal>`, `useAuth` (`yaxa-svelte/auth`)                     |
| **Admin Suite**        | `<AdminDashboard>`, `<RecordDrawer>`, `<DevSandbox>`, `<ImpersonationBanner>`, `createYaxaAdminHook`, `createDrizzleAdmin`                                                                                                                                                                                                                                  |
| **Docs & Content**     | `<Markdown>` (Zero-dependency GFM renderer), `<Collapsible>`, `<Callout>` (`note`, `tip`, `important`, `warning`, `caution`, `danger`), `<CodeGroup>` (Synced multi-tab code blocks with `syncKey`), `<Steps>` (Numbered vertical step guides), `<CodeDiff>`, `<CodeBlock>`                                                                                 |
| **Elements & Data**    | `<DataTable>` (Client & Server Modes), `<KanbanBoard>`, `<Calendar>`, `Button`, `ButtonGroup`, `CopyButton`, `Badge`, `Avatar`, `AvatarGroup`, `Chip`, `Meter`, `MetricCard`, `Kbd`, `Icon`, `Spinner`, `Progress`, `Skeleton`, `Link`, `Logo`, `Marquee`, `ScrollArea`, `Tree`, `Timeline`, `Terminal`, `VirtualList`, `Carousel`                          |
| **Forms (Auto-Wired)** | `<Form>`, `<FormField>`, `Input`, `InputOTP`, `Textarea`, `Checkbox`, `Switch`, `Select`, `Combobox`, `MultiSelect`, `NumberInput`, `PhoneInput`, `CreditCardInput`, `RadioGroup`, `Slider`, `ColorPicker`, `ToggleGroup`, `DatePicker`, `DateRangePicker`, `Dropzone`, `<RichTextEditor>`                                                                  |
| **Layout & Blocks**    | `Container`, `Header`, `Footer`, `Section`, `Card`, `Divider`, `YaxaApp`, `DashboardShell` (with independent sidebar tokens), `ResizablePanels`, Page Blocks (`Hero`, `SaaS Metrics`, `FAQ`, `Testimonials`, `FeatureGrid`)                                                                                                                                 |
| **Overlays & Nav**     | `ActionBar` (Floating bulk-action bar), `Banner` (Announcement bar), `Tour` / `Spotlight` (Product onboarding), `Tabs`, `Breadcrumb`, `Pagination`, `CommandPalette` (`⌘K`), `DropdownMenu`, `ContextMenu`, `Modal`, `Drawer`, `Slideover`, `Popover`, `Tooltip` (with `arrow={false}` & `unstyled`), `Alert`, `Accordion`, `NotificationCenter`, `Stepper` |
| **Motion & Actions**   | `springTilt`, `smoothSlide`, `staggerFly`, `autosize`, `clickOutside`, `portal`, `sortableItem`, `infiniteScrollAction`                                                                                                                                                                                                                                     |
| **Composables**        | `useGate`, `defineFlags`, `useFeatureFlag`, `useUpload`, `useClipboard`, `useShortcuts`, `useColorMode`, `useToast`, `useMediaQuery`, `useDebounce`, `useIdle`, `useInfiniteScroll`, `useSortable`, `useDataTable`, `useLocale` (Root); `useAuth` (`yaxa-svelte/auth`)                                                                                      |

---

## 🎨 Interactive Live Themes

Yaxa includes first-class support for instant dynamic CSS accent and neutral variables via `theme`:

```ts
import { theme } from 'yaxa-svelte';

// Change theme accent dynamically at runtime:
theme.setAccent('svelte'); // Svelte Flame (#ff3e00)
theme.setAccent('emerald'); // Emerald Mint (#10b981)
theme.setAccent('sky'); // Sky Cyan (#0ea5e9)
```

---

## 🤝 Contributing

Contributions are always welcome! Please read our [Contributing Guidelines](CONTRIBUTING.md) and [Security Policy](SECURITY.md) before submitting pull requests.

1. Fork the repository: `git clone https://github.com/FuntionalFrost/yaxa.git`
2. Install dependencies: `pnpm install`
3. Start development server: `pnpm dev`
4. Run verification gates: `pnpm lint && pnpm check && pnpm test && pnpm build && pnpm test:e2e` (plus `pnpm package && pnpm publint && pnpm test:pack` before publishing)

---

## 💖 Sponsors & Backing

If you find Yaxa helpful for your applications or business, consider supporting its continuous development and maintenance:

[![Sponsor on GitHub](https://img.shields.io/badge/Sponsor_on_GitHub-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/FuntionalFrost)

- **[GitHub Sponsors](https://github.com/sponsors/FuntionalFrost)**: Fund ongoing feature additions, bug fixes, SvelteKit version tracking, and documentation improvements.

---

## 📄 License

[MIT License](LICENSE) © 2026 Yaxa Contributors.
