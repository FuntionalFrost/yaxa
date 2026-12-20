---
name: yaxa-ui-guide
description: Architectural and composition guide for Yaxa (Nuxt UI v4 equivalent for SvelteKit 2 & 3 & Svelte 5). MUST be used whenever writing, building, or modifying pages with Yaxa UI components, SaaS feature gating, SEO metadata, or server hooks.
---

# Yaxa UI Architecture Guide

**Yaxa** is the idiomatic Svelte 5 and SvelteKit 2 & 3 equivalent of Nuxt UI v4 / Nuxt UI Pro, styled with Tailwind CSS v4 design tokens and headless primitives powered by Bits UI.

---

## 1. Single Sources of Truth (DRY Principle)

Never hallucinate or rely on outdated prop assumptions. Yaxa strictly maintains two canonical inspection entry points:

1. **Public API & Export Index**: [`src/lib/index.ts`](file:///src/lib/index.ts)
   * The definitive index of every exported component, type definition, action, composable rune, and SEO utility.
2. **Component Catalog & Categorized Index**: [`src/routes/docs/_data/docs-nav.ts`](file:///src/routes/docs/_data/docs-nav.ts)
   * Contains all 114 visual components organized by category (`theming`, `ai`, `charts`, `elements`, `forms`, `layout`, `overlays`, `saas`, `seo`) with direct source paths.
3. **Component Props & Variants**: Inspect `<script module lang="ts">` in each component file
   * Every component defines its `Props` type and `tailwind-variants` (`tv`) contract inside `<script module lang="ts">` (e.g. [Button.svelte](file:///src/lib/components/elements/Button.svelte)).

---

## 2. Subpath Import Architecture

Always import from the specific subpath corresponding to the layer:

| Subpath | Description & Key Exports |
| :--- | :--- |
| `yaxa-svelte` | **Core UI Primitives, Docs & Content, Layouts, AI Primitives, Charts, Client RPC & Composables**: `Button`, `CopyButton`, `Input`, `InputTags`, `Modal`, `Drawer`, `Toast`, `Toaster`, `ActionBar`, `Banner`, `Tour`, `Spotlight`, `Callout`, `CodeGroup`, `Steps`, `Markdown`, `Collapsible`, `DataTable`, `KanbanBoard`, `Calendar`, `Marquee`, `ScrollArea`, `VirtualList`, `ResizablePanels`, `Carousel`, `DashboardShell`, `Combobox`, `MultiSelect`, `NumberInput`, `NavigationMenu`, `Stepper`, `Timeline`, `Tree`, `Terminal`, `OrgSwitcher`, `NotificationCenter`, `Testimonials`, `FAQ`, `FeatureGrid`, `Gate`, `YaxaApp`, `<ThemeStudio>`, `<AiChat>`, `<PromptBar>`, `<AiThought>`, `<AiToolCall>`, `useAiChat`, `<LineChart>`, `<AreaChart>`, `<BarChart>`, `<DonutChart>`, `<RadarChart>`, `<Sparkline>`, `<RichTextEditor>`, `<PhoneInput>`, `<CreditCardInput>`, `defineYaxaUi`, `setYaxaUiConfig`, `useComponentUi`, `mergeUi`, `createApiClient`, `createQuery`, `createMutation`, `defineFlags`, `useFeatureFlag`, `useIdle`, `useGate`, `useUpload`, `useSSE`, `useToast`, `toast`, `definePageSeo`, `defineSiteConfig`, `cn`, `tv`. |
| `yaxa-svelte/seo` | **Pure Zero-Dependency SEO & Agent Engine**: `<Seo>`, `<Favicons>`, `useSeo`, `createYaxaHook`, `YAXA_HOOK_ROUTES` (defers to user-defined SvelteKit route files when `event.route?.id === pathname`), `createRobotsHandler`, `createSitemapHandler`, `discoverRoutesFromPaths`, `createSitemapXslHandler`, `generateSitemapXsl`, `createManifestHandler`, `createOgImageHandler` (SVG & PNG fallback via `svgToPng`/`fallbackPng`/`ogImageFormat`), `generateOgSvg`, `createLlmsTxtHandler`, `generateLlmsTxt`, `createSkillHandler`, `generateSkillMd`, `defineSiteConfig`, `definePageSeo`, Schema.org generators (`generateFaqSchema`, `generateProductSchema`, `generateWebSiteSchema`, `generateOrganizationSchema`). 100% compatible with `@sveltejs/adapter-static` with zero DB/auth dependencies. |
| `yaxa-svelte/yaxa.css` | **Turnkey Tailwind CSS v4 Stylesheet**: Full standalone stylesheet importing `@import 'tailwindcss'`, `@plugin '@tailwindcss/typography'`, theme variables (`@theme`), harmonic radius multiplier scale, and adaptive scrollbars. |
| `yaxa-svelte/theme.css` | **Standalone Tailwind CSS v4 Design Tokens**: Pure `@theme` variables, `:root` CSS variables, dark mode variants, and harmonic radius scale without `@import 'tailwindcss'`. Ideal for custom Tailwind pipelines (automatically scans component templates via embedded `@source`). |
| `yaxa-svelte/server` | **100% Peer-Dependency-Free Server Pipeline, Security, Observability, OpenAPI, Real-Time SSE, AI Streaming & Jobs**: `yaxaEndpoint` (declarative guards, validation, W3C `traceparent`, `requestId`, `logger`, `Server-Timing`, `ctx.waitUntil`, `idempotency`, `invalidate` -> `X-Yaxa-Invalidate`), `yaxaFormAction` (progressive-enhancement form actions), `waitUntil`, `requireAuth`, `requireRole`, `requireBearer`, `definePolicy`, `authorize`, `requireCan`, `defineCommand` (with built-in `npx yaxa` CLI: `init`, `add`, `make:endpoint`, `make:action`, `make:policy`, `make:worker`, `make:command`, `run`, `list`), `createIdempotencyInterceptor`, `MemoryIdempotencyStore`, `createUpstashIdempotencyStore`, `createCloudflareKvIdempotencyStore`, `createHealthHandler`, `createCronHandler`, `rateLimit` (`trustProxy`, `MemoryRateLimitStore`, `createUpstashRateLimitStore`, `createCloudflareKvRateLimitStore`), `csrfGuard({ allowBearer })`, `createCorsHook`, `buildCorsHeaders`, `createSecurityHeadersHook`, `buildSecurityHeaders`, `createWebhookHandler`, `verifyWebhookSignature`, `createRequestLogger`, `createServerTiming`, `resolveTraceContext`, `createApiDocsHandler` (OpenAPI 3.1 & Scalar docs), `yaxaSSE`, `broadcast`, `createUpstashBroadcaster` (real-time Server-Sent Events & distributed channel broadcaster), `createAiStreamHandler` (AI SSE streaming bridge), `enqueueJob`, `defineWorker`, `createJobRunner` (with `.drain()` for graceful shutdown), `parseCursorQuery`, `createCursorResponse`, `eventBus` (in-process domain events). |
| `yaxa-svelte/auth` | **Better-Auth Integration**: `<SignInCard>`, `<SignUpCard>`, `<ResetPasswordCard>`, `<AuthCard>`, `<PasskeyUI>`, `<TwoFactorModal>`, `useAuth`, `createYaxaAuth` (with `d1` & `env`), `createYaxaAuthHook` (instance or per-request `(event) => auth` factory for edge platforms). |
| `yaxa-svelte/admin` | **Drizzle ORM Admin Suite**: `createYaxaAdminHook`, `<AdminDashboard>`, `<DevSandbox>`, `<RecordDrawer>`. |
| `yaxa-svelte/db` | **Multi-Dialect Drizzle Factory**: `createDb` (lazy dynamic imports), `getDb`, `parseCursorQuery`, `createCursorResponse`, `schemaPg`, `schemaSqlite` supporting Neon (PostgreSQL), Turso (LibSQL/SQLite), and Cloudflare D1 (`d1`, `env`) with users, sessions, subscriptions, organizations, members, and invitations. |
| `yaxa-svelte/polar` | **Polar.sh Billing Engine**: `createPolarCheckout`, `createPolarWebhookHandler` (HMAC verification, `env` & D1 support). |
| `yaxa-svelte/email` | **Resend Email Dispatchers**: `sendMagicLinkEmail`, `sendWelcomeEmail` (with `env` support). |
| `yaxa-svelte/storage` | **Presigned Uploads**: AWS S3 & Cloudflare R2 presigned URL generators (`createPresignedUploadUrl`, `createS3UploadHandler` with `env` / `platform.env`). |
| `yaxa-svelte/testing` | **Test Helpers**: `createMockSiteConfig`, `createMockUser`, `createTestWrapperProps`, `createMockRequestEvent`, `testEndpoint`. |
| `yaxa-svelte/vite` | **Vite Plugin**: `yaxa()` turnkey plugin and `scanSvelteKitRoutes` (automatic `src/routes/**/+page.svelte` sitemap route discovery, SSR/dedupe config, and Tailwind v4 validation). |

---

## 3. Idiomatic Svelte 5 Component Conventions

All Yaxa components follow strict Svelte 5 runes conventions:

### A. Variant-Driven Styling via `tailwind-variants`
Elements declare variants inside `<script module>` and resolve them reactively with `$derived`:
```svelte
<!-- Example Pattern -->
<script module lang="ts">
  import { tv, type VariantProps } from 'yaxa-svelte';
  export const buttonVariants = tv({
    base: 'inline-flex items-center justify-center font-medium ...',
    variants: {
      variant: { solid: '...', outline: '...', soft: '...', ghost: '...' },
      color: { primary: '...', neutral: '...', success: '...', warning: '...', error: '...' },
      size: { xs: '...', sm: '...', md: '...', lg: '...', xl: '...' }
    }
  });
  export type ButtonProps = VariantProps<typeof buttonVariants> & { ... };
</script>

<script lang="ts">
  let { variant = 'solid', color = 'primary', size = 'md', ...restProps }: ButtonProps = $props();
  let classes = $derived(buttonVariants({ variant, color, size, class: restProps.class }));
</script>
```

### B. Svelte 5 Snippets for Slots
Never use `<slot />` or `<svelte:fragment>`. Use Svelte 5 `Snippet` props:
```svelte
<Button leading={iconSnippet} trailing={chevronSnippet}>
  {#snippet iconSnippet()}
    <Icon name="arrow-left" />
  {/snippet}
  Save Changes
</Button>
```

### C. Standard Event Handlers
Never use Svelte 4 `on:click`. Use modern HTML/runes event handlers:
* `onclick={(e) => ...}`
* `onkeydown={(e) => ...}`
* `onchange={(e) => ...}`

### D. Universal Compound `ui` Prop, Global Defaults & Semantic `data-slot`
To achieve full Nuxt UI v4 parity, all **114** visual components across Elements, Forms (all 22 form controls, each also wired into `<FormField>`/`<Form>` `form-context`), Layout (all 9 layout components including `YaxaApp`, `Header`, `Footer`, `DashboardShell`, `ResizablePanels`, `Section`, `Card`, `Container`, `Divider`), Navigation (all 7), Overlays (all 14), Content (all 5), Charts (all 6), AI (all 4), Blocks (all 3), Legal/Theme (2), and SaaS/Auth (6 SaaS + 6 `yaxa-svelte/auth`) accept a typed `ui` slot-override prop and render semantic `data-slot="..."` attributes on internal DOM elements.

You can also define global defaults once via `<YaxaApp ui={...}>` (or `setYaxaUiConfig`), while overriding per component cleanly via `mergeUi`:
```svelte
<!-- Global defaults at root -->
<YaxaApp config={siteConfig} ui={{ button: { root: 'rounded-full' }, card: { root: 'rounded-2xl' } }}>
  <!-- Local override merges cleanly with global defaults -->
  <Card ui={{ root: 'rounded-xl', header: 'bg-neutral-50/50 p-6', body: 'space-y-4' }}>
    ...
  </Card>
</YaxaApp>

<!-- Or targeting via data-slot in Tailwind classes -->
<Card class="[&_[data-slot=header]]:border-b-2" />
```

### E. Platform-Adaptive Shortcuts (`<Kbd>`)
`<Kbd>` dynamically adapts modifier keys based on the user's operating system:
```svelte
<!-- Automatically displays ⌘K on macOS/iOS and Ctrl K on Windows/Linux -->
<Kbd combo={['meta', 'k']} size="xs" />
```

### F. Dark Mode Surface Elevation & Reduced Motion Compliance
* **Surface Elevation**: Elevated components (`Modal`, `Drawer`, `Card`, `CommandPalette`, active segmented `Tabs`) utilize `.yaxa-surface-elevated` for subtle inner rim lighting (`inset 0 0 0 1px rgba(255, 255, 255, 0.08)`) and high-fidelity depth in dark mode.
* **WCAG 2.2 AAA Motion**: `theme.css` enforces `@media (prefers-reduced-motion: reduce)` zero-specificity safeguards, while components support `motion-reduce:transition-none` and `motion-reduce:animate-none`.

### G. Atmospheric Utilities, Skeleton Recipes & Segmented Tabs
* **Atmospheric Utilities**: `theme.css` provides `@utility yaxa-grain` (tactile inline SVG data-URI noise texture) and `@utility yaxa-mesh-glow` (dark/light radial ambient gradient backdrops) with zero runtime bundle overhead.
* **Turnkey Skeleton Recipes**: `<Skeleton recipe="card" | "user" | "metric" | "table-row">` generates instant compound loading skeletons with circular avatars, badges, and staggered lines.
* **Segmented Sliding Tabs**: `<Tabs variant="segmented" />` features a dynamic sliding active indicator element that measures bounding box offsets and glides between tabs via CSS transitions with graceful SSR hydration fallback.

---

## 4. Context & Full-Stack SaaS Composition

### Root Layout (`<YaxaApp>`)
Wrap your application in `<YaxaApp>` inside `src/routes/+layout.svelte`. It provides dynamic theme tokens, SEO fallbacks, and auth context to descendant components:

**Option A (Turnkey Zero-Config)**:
```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
  import 'yaxa-svelte/yaxa.css';
  import { YaxaApp } from 'yaxa-svelte';
  import { siteConfig } from '../site.config';

  let { data, children } = $props();
</script>

<YaxaApp config={siteConfig} user={data?.user}>
  {@render children()}
</YaxaApp>
```

**Option B (Optimized Tailwind CSS v4 Pipeline)**:
```css
/* src/app.css */
@import 'tailwindcss';
@plugin '@tailwindcss/typography';
@import 'yaxa-svelte/theme.css';
```

Then in `src/routes/+layout.svelte`, import `../app.css` instead of `yaxa.css`:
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

### Feature & Plan Gating (`<Gate>` & `useGate`)
Declarative and programmatic tier and RBAC gating with automatic context fallback:
```svelte
<script lang="ts">
  import { Gate, useGate } from 'yaxa-svelte';

  const gate = useGate(); // accesses user from <YaxaApp> automatically
</script>

<!-- Declarative component gating -->
<Gate requiredPlan="pro" preview={true}>
  <ProAnalyticsDashboard />
</Gate>

<!-- Programmatic gating -->
{#if gate.allowsPlan('starter')}
  <ExportButton />
{/if}
```

### Type-Safe Page SEO (`definePageSeo`)
Return SEO definitions directly from `+page.ts` or `+page.server.ts`. `<YaxaApp>` automatically renders the meta tags, OpenGraph cards, and JSON-LD schemas:
```ts
// src/routes/dashboard/+page.ts
import { definePageSeo } from 'yaxa-svelte';

export const load = () => {
  return {
    seo: definePageSeo({
      title: 'Dashboard',
      description: 'Manage your SaaS analytics and subscription.',
      badge: 'App'
    })
  };
};
```

---

## 5. Verification Workflow for Coding Agents

When adding or refactoring code in a Yaxa project, always run the automated verification pipeline:

1. **Unit & Accessibility Tests**: `pnpm test` (Runs Vitest suite including `axe-core` automated accessibility audits)
2. **Type Check**: `pnpm check` (Runs `svelte-kit sync && svelte-check`)
3. **Lint & Formatting**: `pnpm lint` (Runs ESLint and Prettier)
4. **Production Build**: `pnpm build`
5. **Real-Browser E2E & WCAG 2 AA Contrast**: `pnpm test:e2e` (Runs Playwright Chromium route smoke, widget interactions, `375x812` mobile viewport, keyboard focus-trap, and light/dark `@axe-core/playwright` contrast audits)
6. **Package & Consumer Smoke Validation**: `pnpm package && pnpm publint && pnpm test:pack` (Builds `dist/`, validates `package.json` exports, and verifies a packed `.tgz` in an isolated client + SSR consumer build)
