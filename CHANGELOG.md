# Changelog

All notable changes to `yaxa-svelte` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **UI & Overlay Primitives**:
  - `<Banner>` (`bannerVariants`) dismissible announcement / maintenance bar with `solid`, `subtle`, and `outline` variants, sticky option, optional `localStorage` persistence (`id`), and granular `ui` slots.
  - `<Tour>` / `<Spotlight>` (`tourVariants`) step-by-step interactive onboarding overlay with target element spotlighting, keyboard navigation (`Escape`, `ArrowLeft`, `ArrowRight`), progress indicator, and `oncomplete` / `onskip` / `onstepchange` hooks.
  - `<Marquee>` (`marqueeVariants`) infinite horizontal/vertical ticker with pause-on-hover, reverse mode, and edge fade gradients.
  - `<ScrollArea>` (`scrollAreaVariants`) accessible scroll viewport with edge fade masks and custom thin scrollbars.
  - `<CopyButton>` (`copyButtonVariants`) standalone 1-click clipboard button with bindable `copied` state, customizable `timeout`, and labeled/icon-only modes.
- **Native SVG Charts**:
  - `<AreaChart>` (`areaChartVariants`) smooth and stacked SVG area charts with unique gradient IDs (`$props.id()`), hover crosshair tooltips, and theme token synchronization.
  - `<RadarChart>` (`radarChartVariants`) multi-axis polygon spider chart with configurable rings (`levels`), vertex dots, semi-transparent fills, and legend.
- **Automatic Sitemap Route Discovery (`yaxa-svelte/vite` & `yaxa-svelte/seo`)**:
  - `yaxa()` Vite plugin now auto-discovers static `src/routes/**/+page.svelte` pages via `scanSvelteKitRoutes` and `discoverRoutesFromPaths`, feeding them into `createSitemapHandler` and `createYaxaHook` automatically while merging explicit `staticRoutes` overrides.
  - Exported `YAXA_HOOK_ROUTES` (`yaxa-svelte/seo`), `discoverRoutesFromPaths` (`yaxa-svelte/seo`), and `scanSvelteKitRoutes` (`yaxa-svelte/vite`), and added `routeId` support to `createMockRequestEvent` (`yaxa-svelte/testing`).
- **Quality, Accessibility & Release Tooling**:
  - Automated WCAG/ARIA accessibility test suite (`src/lib/a11y.test.ts`) powered by `axe-core`, filesystem-to-sitemap parity and Hybrid SSG prerender invariant tests (`src/routes/routes.smoke.test.ts`), and unit/DOM coverage for `yaxa-svelte/admin`, `yaxa-svelte/auth`, `motion/transitions`, and remaining composables (`useShortcuts`, `useFormAction`, `useDataTable`, `useUpload`, `useSortable`, `useInfiniteScroll`, `useLocale`).
  - Real-browser Playwright E2E suite (`pnpm test:e2e`, `e2e/`) covering full-catalog route smoke checks (`e2e/smoke.spec.ts` across all 18 docs sections, `/`, `/theme`, `/saas`, and SEO/PWA endpoints), `<Modal>`/`<Slideover>`/`<Drawer>` keyboard focus-trap verification (`e2e/keyboard-focus.spec.ts`), real-browser widget & SaaS/overlay flows (`e2e/interactions.spec.ts`), `375x812` mobile viewport overflow and navigation drawer checks (`e2e/mobile-viewport.spec.ts`), light/dark real-CSS WCAG 2 AA `axe-core` contrast audits (`e2e/a11y-contrast.spec.ts`), and opt-in cross-browser Firefox/WebKit CI execution (`PLAYWRIGHT_ALL_BROWSERS=1`).
  - Added `publint` (`pnpm publint`), an isolated tarball consumer smoke check (`pnpm test:pack` / `scripts/verify-consumer-pack.mjs` verifying all 11 subpaths, Tailwind CSS v4 imports, client & SSR compilation), and explicit `.js` ESM relative import extensions across subpath modules for native Node.js ESM compatibility.
- **Standardized Slot Theming (`data-slot` & `ui` Overrides)**:
  - Standardized `data-slot="..."` attributes and typed `ui?: <Name>Slots` props across all **112** visual components (Elements, all 21 Form controls, all 9 Layout components, all 6 Navigation components, all 14 Overlays, all 5 Content primitives, all 6 SVG Charts, AI, Blocks, Legal/Theme, and all 12 SaaS & Auth components), with root/auth slot exports (`src/lib/index.ts`, `src/lib/auth/index.ts`) and DOM slot coverage (`src/lib/components/slot-theming.test.ts`, `src/lib/components/slot-theming-longtail.test.ts`).
- **App-Wide Global UI Defaults (`<YaxaApp ui={...}>`) & Full Form Context Parity**:
  - Added global component slot defaults via `defineYaxaUi`, `setYaxaUiConfig`, `getYaxaUiConfig`, `useComponentUi`, and `mergeUi` (`src/lib/theme/ui-config.ts`), integrated across all 112 visual components with `tailwind-merge` conflict resolution and nested context scoping (`src/lib/theme/ui-config.test.ts`).
  - Wired the remaining 8 form controls (`ColorPicker`, `DatePicker`, `DateRangePicker`, `Dropzone`, `RadioGroup`, `RichTextEditor`, `Slider`, `ToggleGroup`) into `form-context` so `id`, `name`, `required`, `aria-invalid`, `aria-describedby`, and validation styling propagate automatically from `<FormField>` and `<Form>` (`src/lib/components/forms/form-context-integration.test.ts`).
- **Docs & Static Agent Assets**:
  - Synchronized `static/skills.md` with `static/SKILL.md` (with an invariant check in `src/lib/root-purity.test.ts`), updated `static/llms.txt`, and added `sitemap.dynamicRoutes` / `sitemap.dynamicUrls` support directly on `SiteConfig['sitemap']`.

### Changed

- **`yaxa-svelte/seo` (`createYaxaHook`)**: Replaced duplicated conditional checks with a declarative `handlers` table over `YAXA_HOOK_ROUTES` so `/robots.txt`, `/sitemap.xml`, `/sitemap.xsl`, `/site.webmanifest`, `/api/og`, `/llms.txt`, `/skill.md`, and `/.well-known/skill.md` consistently defer to SvelteKit `resolve(event)` whenever an explicit user `+server.ts` route exists (`event.route?.id === pathname`).

### Fixed

- **Accessibility (`axe-core`)**:
  - Removed the nested interactive `role="button"` card container around quick-move buttons in `<KanbanBoard>`.
  - Wrapped weekday headers and 7-day cell rows inside `role="row"` elements within `<Calendar>`'s `role="grid"`.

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
