# Changelog

All notable changes to `yaxa-svelte` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.19.0] - 2026-12-31

### Added

- **Expanded `<CodeBlock>` Syntax Highlighting**: Added zero-dependency highlighting for PowerShell (`powershell`, `pwsh`, `ps1`), `markup` (HTML/XML/SVG alias), C23 & C++23 (`c`, `c23`, `h`, `cpp`, `c++`, `cxx`, `cc`, `hpp`, `hxx`, `hh`, `cpp23`), Java 21/25 (`java`), C# 12/13 (`csharp`, `cs`, `c#`, `dotnet`), Kotlin 2.x (`kotlin`, `kt`, `kts`), Mermaid (`mermaid`, `mmd`), Jinja/Jinja2 (`jinja`, `jinja2`, `j2`), Obsidian `.canvas` (JSON alias), JSDoc/Javadoc/KDoc (`/** ... */` `@tag` + `{Type}`), TypeScript 7.1 (`import source`), Python 3.14/3.15 (`lazy import`/`lazy from`, `t"..."` t-strings, `Template`/`Interpolation`), and Svelte 5 `{@attach}`.
- **Expanded `<CodeGroup>` Language Inference**: Auto-detects `.ps1`/`.psm1`/`.psd1`, `.c`/`.h`, `.cpp`/`.cc`/`.cxx`/`.hpp`/`.hxx`, `.rs`, `.go`, `.java`, `.cs`, `.kt`/`.kts`, `.mmd`/`.mermaid`, `.j2`/`.jinja`/`.jinja2`, `.canvas`, `.toml`, and `.html`/`.xml`/`.svg`.
- **Enhanced `<Markdown>` Rendering**: Added XSS-safe `![alt](src)` image rendering (`https://`, `http://`, `/`, `./`, `../` allowlist), `__bold__` and `_italic_` underscore emphasis (preserving `snake_case` identifiers), and `~~~` tilde-fenced code blocks.

## [2.18.1] - 2026-12-27

### Fixed

- **Optional-Peer & Client Barrel Isolation (Vite 8 / Rolldown)**:
  - Replaced bare string-literal dynamic imports for optional database/ORM peers (`@libsql/client`, `drizzle-orm/libsql`, `drizzle-orm/d1`, `@neondatabase/serverless`, `drizzle-orm/neon-http`, `drizzle-orm`) with `importOptionalPeer()` (`src/lib/utils/optional-peer.ts`), eliminating `[MISSING_EXPORT]` build failures on `__vite-optional-peer-dep:*` stubs when only one DB driver is installed.
  - Added pure UI-only `"browser"` export barrels (`src/lib/admin/client.ts`, `src/lib/auth/client.ts`) for `yaxa-svelte/admin` and `yaxa-svelte/auth`, and lazy-loaded `email`/`storage` helpers inside `createYaxaAdminHook`, so client bundles never pull in server handlers or backend SDKs; enforced by `src/lib/root-purity.test.ts` and `scripts/verify-consumer-pack.mjs`.
- **Svelte 5.63+ & `svelte-check` 4.8+ Compatibility**: Fixed TypeScript narrowing in `<PricingCard>`, migrated remaining `use:` action directives (`<PromptBar>`, `<FeatureGrid>`, `<Testimonials>`, `<Form>`, `<Textarea>`, `<CommandPalette>`, and docs) to Svelte 5 `{@attach fromAction(...)}`, and cleaned up component runes/keying diagnostics (`0 errors, 0 warnings`).
- **Admin WCAG 2 AA Contrast (`yaxa-svelte/admin`)**: Updated muted label and pagination footer text classes in `<AdminDashboard>` to `text-neutral-600 dark:text-neutral-400` so `/admin` passes WCAG 2 AA contrast in both light and dark modes.

### Changed

- **Interactive Docs & E2E Coverage**: Added live `<InputTags>` and `<NavigationMenu>` sandboxes to `/docs/comp-forms` and `/docs/comp-overlays`, and expanded `e2e/a11y-contrast.spec.ts` to cover `/docs/install`, `/docs/server-adapters`, and `/admin` (13 routes / 26 tests).
- **Dependency Updates**: Updated runtime and dev dependencies (`bits-ui`, `tailwind-variants`, `svelte`, `@sveltejs/kit`, `@sveltejs/package` v4 with `dist/src` + `dist/types` export paths, `@lucide/svelte`, `better-auth`, etc.).

## [2.18.0] - 2026-12-20

### Added

- **Project Scaffolding & Custom CLI (`yaxa`)**: Added `bin/yaxa.mjs`, `bin/cli-core.mjs`, and `defineCommand()` supporting `init`, `add`, `make:endpoint`, `make:action`, `make:policy`, `make:worker`, `make:command`, `list`, and `run`.
- **Server Primitives (`yaxa-svelte/server`)**:
  - Added `yaxaFormAction` for typed SvelteKit form actions with Zod validation, auth/role guards, and structured error mapping.
  - Added declarative RBAC/ABAC policy engine (`definePolicy`, `authorize`, `requireCan`).
  - Added idempotency support (`createIdempotencyInterceptor`, `MemoryIdempotencyStore`, `createUpstashIdempotencyStore`, `createCloudflareKvIdempotencyStore`, and `yaxaEndpoint({ idempotency })`).
  - Added `createHealthHandler` and `createCronHandler` for standardized readiness/health probes and authenticated scheduled jobs.
- **Automatic Query Invalidation**: Added `yaxaEndpoint({ invalidate })` emitting `X-Yaxa-Invalidate` response headers automatically consumed by `createApiClient` and wired into `QueryClient`.
- **Cursor Pagination (`yaxa-svelte/server`, `yaxa-svelte/db`)**: Added `parseCursorQuery` and `createCursorResponse` for keyset/cursor-based pagination.
- **New UI Primitives (`yaxa-svelte`)**: Added `<NavigationMenu>` (animated accessible mega-menu navigation) and `<InputTags>` (tag-pill input with delimiters, validation, `maxTags`, and hidden `FormData` inputs), registered in `YaxaUiConfig` (114 visual components total).

### Changed

- **Docs & Metadata Sync**: Updated documentation pages, `COMPONENTS.md`, `static/SKILL.md`, and `llms.txt` to reflect 2.18.0 APIs and components.

## [2.17.0] - 2026-12-12

### Added

- **Lazy Per-Driver Database Loading (`yaxa-svelte/db`)**: Added async `createDb(config?)` (`src/lib/server/db/index.ts`) using dynamic `import(...)` for `@neondatabase/serverless` + `drizzle-orm/neon-http`, `@libsql/client` + `drizzle-orm/libsql`, and `drizzle-orm/d1` so unused database drivers are never bundled or loaded; updated synchronous `getDb(config?)` with a lazy-resolving Drizzle proxy for backwards compatibility.
- **Distributed Real-Time SSE Broadcaster (`yaxa-svelte/server`)**: Added zero-dependency `createUpstashBroadcaster()` (`src/lib/server/realtime/upstash-broadcaster.ts`) backed by Upstash Redis REST `/publish` and shared per-channel `/subscribe` SSE streams over `fetch` for multi-instance `yaxaSSE` and `broadcast()` fan-out.
- **Edge `env` Parity Across `storage`, `email`, and `polar`**: Added `env?: Record<string, string | undefined>` support across `getS3Client()` / `createPresignedUploadUrl()` / `createS3UploadHandler()` (`src/lib/server/storage/index.ts`, with automatic `event.platform.env` forwarding), `getResendClient()` / `sendMagicLinkEmail()` / `sendWelcomeEmail()` (`src/lib/server/email/index.ts`), and `getPolarClient()` / `createPolarCheckout()` / `createPolarWebhookHandler()` (`src/lib/server/polar/index.ts`, `src/lib/server/polar/webhook.ts`, including Cloudflare D1 support).
- **Adapter Documentation & Agent Context Sync**: Added `/docs/server-adapters` (`src/routes/docs/_sections/DocServerAdapters.svelte`) covering Cloudflare Workers/D1/KV, Vercel, Netlify, Node, Bun, and mobile/public API backends; registered it in `docs-nav.ts`, `src/routes/docs/[slug]/+page.ts`, and `e2e/smoke.spec.ts`, and synchronized `README.md`, `COMPONENTS.md`, `static/SKILL.md`, and `static/skills.md`.
- **CI Coverage, Auto-Tagging & Cross-Browser Scripts**: Added `.github/workflows/auto-tag.yml` (creates GitHub Releases & dispatches `publish-github-packages.yml` after `CI` succeeds on `main`), switched CI unit tests to `pnpm test:coverage`, and added `test:coverage` and `test:e2e:all` scripts in `package.json`.

### Fixed

- **Cross-Browser Keyboard Accessibility (`axe-core`)**: Added `tabindex={0}`, `role="region"`, `aria-label`, and `focus-visible` ring styles to overflowing `<pre>` regions in `<CodeBlock>`, `<CodeDiff>`, and `<RecordDrawer>` so keyboard-only users can scroll them and `scrollable-region-focusable` passes across Chromium, Firefox, and WebKit.

## [2.16.0] - 2026-12-06

### Added

- **Distributed Rate Limiting & Anti-Spoofing (`yaxa-svelte/server`)**:
  - Added pluggable `RateLimitStore` / `RateLimitResult` contract, `MemoryRateLimitStore` (lazy expired-bucket pruning without global-scope `setInterval` for Cloudflare Workers compatibility), and zero-dependency `createUpstashRateLimitStore()` & `createCloudflareKvRateLimitStore()` adapters (`src/lib/server/endpoint/ratelimit-stores.ts`).
  - Added `trustProxy?: boolean` (default `false`) to `rateLimit()`: keys strictly by `event.getClientAddress()` unless opted in, preventing `X-Forwarded-For` spoofing while supporting `cf-connecting-ip`, `x-vercel-forwarded-for`, `x-nf-client-connection-ip`, `x-real-ip`, and `x-forwarded-for` when trusted.
- **Mobile & Public API Guards & CORS (`yaxa-svelte/server`, `yaxa-svelte/testing`)**:
  - Added `buildCorsHeaders()` and `createCorsHook()` (`src/lib/server/security/cors.ts`) with origin allowlists, wildcard/callback matching, credentials, exposed headers, and automatic `OPTIONS` preflight handling.
  - Added `requireBearer()` guard and `csrfGuard({ allowBearer: true })` (`src/lib/server/endpoint/guards.ts`), plus `testEndpoint()` in `yaxa-svelte/testing` (`src/lib/testing/index.ts`) for zero-server endpoint testing.
- **Multi-Adapter Edge & Node/Bun Ergonomics**:
  - Added `waitUntil(event, promise)` (`src/lib/server/endpoint/wait-until.ts`) and `ctx.waitUntil` on `YaxaEndpointContext` delegating to Cloudflare `platform.ctx.waitUntil` and Vercel/Netlify `platform.context.waitUntil`.
  - Added `'d1'` driver (`drizzle-orm/d1`) and `env` support to `getDb()` (`src/lib/server/db/index.ts`) and `createYaxaAuth()` (`src/lib/server/auth/index.ts`), plus per-request `auth: (event) => YaxaAuth` factory support in `createYaxaAuthHook()` (`src/lib/server/auth/hook.ts`).
  - Added `runner.drain(timeoutMs)` to `createJobRunner()` (`src/lib/server/jobs/runner.ts`) for graceful `SIGTERM` shutdown on Node & Bun, and SQLite/D1 job table mapping in `resolveJobTable()`.

### Fixed

- **Static Build & Unconfigured DB Safety**: Updated `createRobotsHandler()` (`src/lib/site/robots.ts`) to ignore SvelteKit's synthetic `http://sveltekit-prerender` origin during `@sveltejs/adapter-static` builds when `config.url` is empty, and replaced dummy `ep-cool-db` fallbacks in `getDb()` with a lazy unconfigured proxy that only throws when a query method is invoked.

## [2.15.0] - 2026-12-06

### Added

- **Interactive `/admin` Showcase & Callbacks (`yaxa-svelte/admin`)**:
  - Replaced `src/routes/admin/+page.server.ts` with a prerendered in-memory showcase (`src/routes/admin/+page.ts`, `src/routes/admin/demo-data.ts`) and linked `/admin` from `DocAdminSuite.svelte`, `SITEMAP_STATIC_ROUTES`, and `static/llms.txt`.
  - Added `ontablechange`, `onsearch`, `onpagechange`, centered empty-state rendering, and `onsendtestemail`/`onupload` forwarding to `<AdminDashboard>`, plus `onsendtestemail`/`onupload` callbacks to `<DevSandbox>` (`src/lib/admin/admin.test.ts`, `e2e/smoke.spec.ts`).

### Changed

- **App-Agnostic Library Defaults**:
  - Removed hardcoded demo/brand defaults across `robots.ts`, `og.ts` (opt-in `pills` + exported `OgImageParams`), `auth/index.ts`, `<UserMenu>`, `<PricingTable>`, and `<Logo>` so consumer apps inherit clean, brand-neutral defaults.

## [2.14.1] - 2026-12-05

### Fixed & Changed

- **Drizzle Job Runner Persistence (`yaxa-svelte/server`)**: Updated `createJobRunner` (`src/lib/server/jobs/runner.ts`) to query, atomically claim, and persist completions, backoff retries, and dead-letter failures against the Drizzle `yaxa_job` table when `options.db` is provided (keeping `memoryJobStore` fallback and zero static DB driver imports when omitted).
- **Docs & Copy Accuracy**: Synchronized `README.md`, `COMPONENTS.md`, `src/routes/+page.svelte`, `static/SKILL.md`, `static/skills.md`, `static/llms.txt`, and docs sections (`DocIntro.svelte`, `DocSaasSuite.svelte`, `docs-nav.ts`) to reflect `112` visual components (`30` Elements in breakdown), SVG/PNG OG generation, and accurate `defineWorker` / `eventBus.subscribe` / `eventBus.publish` signatures.

## [2.14.0] - 2026-12-01

### Added

- **Raster PNG Open Graph Support & Fallback (`yaxa-svelte/seo`)**:
  - Extended `createOgImageHandler` (`src/lib/site/og.ts`) with `?format=png|svg`, optional `svgToPng` rasterizer callback, and `fallbackPng` byte/loader support (`image/png`), plus added `<tspan>` multi-line word wrapping for long titles and descriptions in `generateOgSvg`.
  - Added `seo.ogImageFormat` (`SiteConfig['seo']`), `ogImage.format` (`PageSeoConfig`), `<meta property="og:image:type">` output in `<Seo>`, and generated a branded `1200x630` raster `static/og.png` wired as the site's default Open Graph card and `/api/og?format=png` fallback.

### Changed

- **Docs & Installation Copy**: Synchronized `README.md`, `src/site.config.ts`, `static/SKILL.md`, `static/skills.md`, `static/llms.txt`, and docs routes (`DocInstall.svelte`, `DocBlocks.svelte`, `DocSeoOg.svelte`) to reflect 112 visual components, optional `@lucide/svelte` installation (`pnpm add yaxa-svelte`), and `sv create` setup commands.

## [2.13.1] - 2026-11-29

### Added

- **Package & Module Verification**:
  - Added isolated tarball consumer smoke check (`pnpm test:pack` / `scripts/verify-consumer-pack.mjs` + `.github/workflows/ci.yml` & `.github/workflows/publish-github-packages.yml`) verifying zero leaked test files, all 11 subpath exports in native Node ESM, Tailwind CSS v4 imports, and Vite client + Svelte 5 SSR builds.
  - Added unit and DOM test suites for `yaxa-svelte/admin` (`src/lib/admin/admin.test.ts`), `yaxa-svelte/auth` (`src/lib/auth/auth.test.ts`), `src/lib/motion/transitions.ts` (`src/lib/motion/transitions.test.ts`), and remaining composables (`src/lib/composables/composables-extra.test.ts`: `useShortcuts`, `useFormAction`, `useDataTable`, `useUpload`, `useSortable`, `useInfiniteScroll`, `useLocale`).
  - Expanded `e2e/interactions.spec.ts` to cover overlays (`<Accordion>`, `Filters Popover`, `<Toast>`) and interactive `/saas` flows (`<Gate>`, `<PricingTable>`, `<TwoFactorModal>`, `<AuthCard>`), and added opt-in Firefox/WebKit cross-browser configuration in `playwright.config.ts` (`PLAYWRIGHT_ALL_BROWSERS=1`) + `.github/workflows/ci.yml`.
- **Release Automation**:
  - Updated `.github/workflows/publish-github-packages.yml` to trigger automatically on `v*` tag pushes in addition to published GitHub Releases and `workflow_dispatch`, with an idempotent already-published version check.

### Fixed

- **Native Node.js ESM Imports**: Added explicit `.js` / `/index.js` relative ESM extensions across 64 TypeScript source files (`167` import/export specifiers) under `src/lib/{server,site,admin,auth,testing,vite}`, and updated `src/lib/server/server-purity.test.ts` to trace `.js` specifiers.
- **Testing Utilities & Diagnostics**: Preserved `FormData` and `URLSearchParams` bodies cleanly in `createMockRequestEvent` (`yaxa-svelte/testing`), and cleared the remaining `a11y_no_noninteractive_tabindex` warning in `<VirtualList>` (`0 errors, 0 warnings` from `svelte-check`).

## [2.13.0] - 2026-11-28

### Added

- **112/112 Visual Component Slot Parity (`data-slot`, `ui`, `<YaxaApp ui={...}>`)**:
  - Rolled out typed `ui?: <Name>Slots` props, `data-slot="..."` markers, and `useComponentUi`/`mergeUi` global defaults across the remaining 41 visual components spanning AI, Blocks, Charts, Legal/Theme, Elements, Overlays, SaaS, and Auth, registering all 112 visual primitives in `src/lib/theme/ui-config.ts`, exporting `*Slots`/`*Props` types from `src/lib/index.ts` and `src/lib/auth/index.ts`, and adding DOM slot tests in `src/lib/components/slot-theming-longtail.test.ts`.
- **Expanded E2E & Mobile Viewport Coverage (`e2e/`)**:
  - Expanded `e2e/smoke.spec.ts` across all 18 documentation sections plus `/`, `/theme`, `/saas`, and SEO/PWA endpoints, expanded `e2e/a11y-contrast.spec.ts` to 20 light/dark WCAG 2 AA checks across 10 routes, and added `e2e/mobile-viewport.spec.ts` (`375x812` horizontal overflow & mobile drawer checks) plus `e2e/interactions.spec.ts`.

### Fixed

- **ARIA & WCAG 2 AA Contrast**:
  - Removed nested interactive clear buttons inside `<Popover.Trigger>` in `<Combobox>` and `<MultiSelect>`, and updated `<VirtualList>` to semantic `role="region"` / `role="list"` / `role="listitem"` roles.
  - Resolved light/dark WCAG 2 AA contrast issues across `<Calendar>`, `<Terminal>`, `<Timeline>`, `<Stepper>`, `<PricingCard>`, `<PricingTable>`, `<SubscriptionCard>`, `<AuthCard>`, and docs/`/saas` showcase routes, and added missing `name` props to `<FormField>` demos in `DocForms.svelte`.

## [2.12.0] - 2026-11-27

### Added

- **App-Wide Global UI Defaults (`<YaxaApp ui={...}>`) & Slot Parity**:
  - Added global component slot defaults via `defineYaxaUi`, `setYaxaUiConfig`, `getYaxaUiConfig`, `useComponentUi`, and `mergeUi` (`src/lib/theme/ui-config.ts`) across all core UI, Form, Layout, Navigation, Overlay, Content, and SVG Chart primitives, with `tailwind-merge` conflict resolution, nested scoping (`src/lib/theme/ui-config.test.ts`), and DOM slot coverage (`src/lib/components/slot-theming.test.ts`).
  - `<Marquee>` (`marqueeVariants`), `<ScrollArea>` (`scrollAreaVariants`), and `<CopyButton>` (`copyButtonVariants`) primitives.
  - Wired the remaining 8 form controls (`ColorPicker`, `DatePicker`, `DateRangePicker`, `Dropzone`, `RadioGroup`, `RichTextEditor`, `Slider`, `ToggleGroup`) into `form-context` for full `FormField` attribute propagation (`src/lib/components/forms/form-context-integration.test.ts`).
- **Real-Browser Playwright E2E & WCAG 2 AA Contrast Suite**:
  - Added Playwright E2E suite (`pnpm test:e2e`, `e2e/`) covering route smoke checks, `<Modal>`/`<Slideover>`/`<Drawer>` keyboard focus-trap verification (`e2e/keyboard-focus.spec.ts`), and light/dark WCAG 2 AA `@axe-core/playwright` audits.

## [2.11.0] - 2026-11-22

### Added

- **UI, Overlay & Chart Primitives**:
  - `<Banner>` (`bannerVariants`), `<Tour>` / `<Spotlight>` (`tourVariants`), `<AreaChart>` (`areaChartVariants`), and `<RadarChart>` (`radarChartVariants`).
- **Automatic Sitemap Route Discovery (`yaxa-svelte/vite` & `yaxa-svelte/seo`)**:
  - Auto-discovers static `src/routes/**/+page.svelte` pages via `scanSvelteKitRoutes` and `discoverRoutesFromPaths`, exported `YAXA_HOOK_ROUTES`, added `routeId` to `createMockRequestEvent`, and added `sitemap.dynamicRoutes` / `sitemap.dynamicUrls`.
- **Quality & Documentation Parity**:
  - Added `src/lib/a11y.test.ts` (`axe-core`), `src/routes/routes.smoke.test.ts`, and `pnpm publint` CI checks; synchronized `static/skills.md` with `static/SKILL.md` and updated `static/llms.txt`.

### Changed

- **`yaxa-svelte/seo` (`createYaxaHook`)**: Replaced duplicated conditional checks with a declarative `handlers` table over `YAXA_HOOK_ROUTES` so `/robots.txt`, `/sitemap.xml`, `/sitemap.xsl`, `/site.webmanifest`, `/api/og`, `/llms.txt`, `/skill.md`, and `/.well-known/skill.md` consistently defer to SvelteKit `resolve(event)` whenever an explicit user `+server.ts` route exists (`event.route?.id === pathname`).

### Fixed

- **Accessibility (`axe-core`)**: Removed nested interactive `role="button"` card container around quick-move buttons in `<KanbanBoard>` and wrapped weekday headers/7-day rows in `role="row"` inside `<Calendar>`.

## [2.10.1] - 2026-11-18

### Fixed

- Guarded `url.searchParams` access in `createOgImageHandler` (`yaxa-svelte/seo`) during SvelteKit prerender link crawling so builds with hybrid SSG pages never crash with `url_search_unavailable_prerender`.
- Deferred `/api/og` in `createYaxaHook` when an explicit `src/routes/api/og/+server.ts` (`prerender = false`) route exists so hybrid Vercel builds do not emit a static `/api/og` file that shadows query parameters.
- Normalized `repository.url` in `package.json` to `git+https://github.com/FuntionalFrost/yaxa.git` to satisfy `publint` (`INVALID_REPOSITORY_VALUE`).

### Changed

- Enabled `svelte/require-each-key: error` in `eslint.config.js` and added explicit keys to all `{#each}` blocks across components and docs routes.
- Enabled hybrid build-time prerendering for documentation, marketing, and legal routes and wired `SITEMAP_STATIC_ROUTES` cleanly through `src/hooks.server.ts`.

## [2.10.0] - 2026-11-15

### Added

- **Content & Productivity Components**:
  - `<Markdown>` zero-dependency XSS-safe GFM renderer with fenced code blocks (`<CodeBlock>`) and GitHub alerts (`<Callout>`).
  - `<Collapsible>` animated disclosure container with `not-prose` isolation.
  - `<KanbanBoard>` multi-column drag-and-drop & keyboard-accessible task board with WIP limits.
  - `<Calendar>` 42-cell month and 7-day week event calendar grid with `formatIsoDate` / `parseIsoDate` helpers.
  - `<Sparkline>` inline SVG trend sparkline with auto positive/negative directional coloring.
  - `<ActionBar>` floating bottom/top bulk action toolbar with `Escape` dismissal.
- **Feature Flags**:
  - `defineFlags`, `useFeatureFlag`, `evaluateFeatureFlag`, `setFeatureFlagOverride`, `clearFeatureFlagOverrides`, and `<Gate flag="...">` support with deterministic FNV-1a rollouts and `<DevSandbox>` live toggles.
- **Server Security & Webhooks (`yaxa-svelte/server`)**:
  - Zero-dependency `csrfGuard`, `buildSecurityHeaders`, `createSecurityHeadersHook`, `verifyWebhookSignature`, and `createWebhookHandler` using the Web Crypto API.
- **Packaging Purity**:
  - Added automated `package.json` `"exports"` and `"svelte"` condition verification tests in `src/lib/root-purity.test.ts` and excluded `*.test.*` from `dist/`.

## [2.9.0] - 2026-11-10

### Added

- Docs & prose content primitives: `<Callout>`, `<CodeGroup>` (with `syncKey` synchronization), and `<Steps>`.
- Zero-dependency server observability (`yaxa-svelte/server`): `createRequestLogger`, `createServerTiming`, `resolveTraceContext`, and `parseTraceparent`.
- Package funding and GitHub Sponsors manifest.

## [2.8.1] - 2026-11-08

### Changed

- Strictly isolated Better-Auth cards (`<AuthCard>`, `<SignInCard>`, `<SignUpCard>`, `<ResetPasswordCard>`, `<PasskeyUI>`, `<TwoFactorModal>`) and `useAuth` to `yaxa-svelte/auth`, keeping root `yaxa-svelte` and `yaxa-svelte/server` 100% peer-dependency-free.

## [2.8.0] - 2026-11-06

### Added

- Standalone `yaxa-svelte/seo` subpath entry point for `@sveltejs/adapter-static` and lightweight sites.
- Server AI stream bridge (`createAiStreamHandler`) and turnkey auth components.

## [2.7.0] - 2026-11-04

### Added

- Runes-native query cache engine (`QueryClient`, `createQuery`, `createMutation`) with request coalescing, SWR, window focus/online revalidation, SSE cache invalidation, and RFC 7807 Problem Details handling.
- Scalar interactive OpenAPI 3.1 API documentation handler.
