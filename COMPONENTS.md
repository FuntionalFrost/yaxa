# Yaxa UI - Architectural & Component Specification

> **A Next-Generation UI & SaaS Architecture Primitive Library for Svelte 5 and SvelteKit 2 & 3**

---

## 1. System Architecture & Philosophy

Yaxa UI is built exclusively on **Svelte 5 runes**, **Tailwind CSS v4 `@theme` tokens**, and **uncompromising accessible ergonomics** (WAI-ARIA). Every component is engineered for production-grade web applications and enterprise SaaS platforms.

### Core Tenets

1. **Zero-Boilerplate Context Propagation**: Form controls automatically discover their parent `<FormField>` and `<Form>` context via Svelte Context API (`form-context.ts`) to wire up `name`, `id`, `aria-describedby`, error states, disabled states, and validation messages without manual prop drilling.
2. **Svelte 5 Native Runes Only**: No legacy Svelte 4 `export let`, `$:`, `<slot />`, or `createEventDispatcher`. All reactivity is driven by `$state`, `$derived`, `$props`, and `$bindable`, with `<Snippet>` composition.
3. **Physics-Driven Interactions**: Spring dynamics (`svelte/motion`) and smooth spring tilts (`springTilt`) replace linear CSS transitions for tactile, native-app feel.
4. **Zero Heavy External Dependencies**: Code highlighters, syntax tokenizers, LCS diff algorithms, SVG sparklines, and WebAuthn handlers are self-contained, light, and tree-shakeable.
5. **Turnkey Full-Stack SaaS Ready**: Built-in polymorphic authentication flows (`<AuthCard>`), passkey biometric registration (`<PasskeyUI>`), two-factor authentication (`<TwoFactorModal>`), and Polar.sh / Stripe pricing matrices (`<PricingTable>`).

---

## 2. Design Tokens & Styling (Tailwind CSS v4)

Components map directly to Tailwind CSS v4 `@theme` custom properties and dynamic runtime CSS variables defined in `yaxa-svelte/theme.css`:

```css
@theme {
	/* Dynamic Primary Accent Scale (bridged to runtime CSS variable, defaults to Svelte Flame #ff3e00) */
	--color-primary-50: var(--yaxa-primary-50, #fff7ed);
	--color-primary-500: var(--yaxa-primary-500, #ff3e00);
	--color-primary-600: var(--yaxa-primary-600, #d02900);
	--color-primary-700: var(--yaxa-primary-700, #c22b00);
	--color-primary-950: var(--yaxa-primary-950, #430d02);

	/* Neutral Base Scale (zinc, slate, stone, or neutral) */
	--color-neutral-50: var(--yaxa-neutral-50, #fafafa);
	--color-neutral-900: var(--yaxa-neutral-900, #18181b);
	--color-neutral-950: var(--yaxa-neutral-950, #121212);

	/* Harmonic Radius Multiplier Scale (calculated from single base --yaxa-radius) */
	--radius-xs: calc(var(--yaxa-radius, 0.5rem) * 0.25);
	--radius-sm: calc(var(--yaxa-radius, 0.5rem) * 0.5);
	--radius-md: var(--yaxa-radius, 0.5rem);
	--radius-lg: calc(var(--yaxa-radius, 0.5rem) * 1.5);
	--radius-xl: calc(var(--yaxa-radius, 0.5rem) * 2);
	--radius-2xl: calc(var(--yaxa-radius, 0.5rem) * 2.5);
	--radius-3xl: calc(var(--yaxa-radius, 0.5rem) * 3);
	--radius-4xl: calc(var(--yaxa-radius, 0.5rem) * 4);
	--radius-full: 9999px;

	/* Theme-Aware Chart Palette Series */
	--color-chart-1: var(--yaxa-chart-1, var(--color-primary-500));
	--color-chart-2: var(--yaxa-chart-2, #3b82f6);
	--color-chart-3: var(--yaxa-chart-3, #10b981);
	--color-chart-4: var(--yaxa-chart-4, #f59e0b);
	--color-chart-5: var(--yaxa-chart-5, #8b5cf6);
}
```

### 2.1 Semantic Variants Standard

- **`solid`**: High-emphasis background with contrasting text.
- **`outline`**: Transparent background with 1px border.
- **`soft`**: Low-opacity tinted background with semantic text.
- **`subtle`**: Very low-opacity tinted background with border.
- **`ghost`**: Transparent default; shows hover fill on interaction.
- **`link`**: Underlined text trigger with zero button chrome.

### 2.2 Compound `ui` Prop, Global Defaults (`<YaxaApp ui={...}>`) & Semantic `data-slot`

All **114** visual UI, form, layout, navigation, overlay, content, chart, block, AI, theme, legal, and SaaS components implement:

1. **Typed `ui` Prop**: `ui?: Partial<Record<SlotKey, string>>` / `<Name>Slots` for type-safe granular slot class overrides across every visual component (30 Elements, 21 Form controls, 9 Layout primitives, 6 Navigation primitives, 14 Overlay primitives, 5 Content primitives, 6 SVG Charts, 4 AI primitives, 3 Blocks, 2 Legal/Theme primitives, and 12 SaaS/Auth components — `106` root exports + `6` `yaxa-svelte/auth` cards).
2. **Global App-Wide Component Defaults**: Pass `ui={defineYaxaUi({ button: { root: 'rounded-full' }, card: { root: 'rounded-2xl' } })}` to `<YaxaApp>` (or call `setYaxaUiConfig`) to set global slot defaults across every descendant component, with local `ui` props merging via `tailwind-merge` (`mergeUi`).
3. **Semantic `data-slot="..."` DOM Attributes**: Enables parent or global CSS targeting (e.g., `class="[&_[data-slot=header]]:border-b"`).
4. **Elevated Surfaces**: Elevated overlays leverage `.yaxa-surface-elevated` for subtle 1px inner rim lighting and depth in dark mode.

---

## 3. Svelte 5 Coding Conventions

### 3.1 Component Interface Pattern

```svelte
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends HTMLButtonAttributes {
		variant?: 'solid' | 'outline' | 'soft' | 'subtle' | 'ghost' | 'link';
		color?: 'primary' | 'neutral' | 'success' | 'warning' | 'error' | 'info';
		size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
		loading?: boolean;
		leading?: Snippet;
		trailing?: Snippet;
		children?: Snippet;
	}

	let {
		variant = 'solid',
		color = 'primary',
		size = 'md',
		loading = false,
		leading,
		trailing,
		children,
		class: className = '',
		...restProps
	}: Props = $props();
</script>
```

### 3.2 Keyed `#each` Iterations

Always key every loop to ensure optimal DOM diffing and transition lifecycle:

```svelte
{#each items as item, index (item.id ?? index)}
	<div>{item.name}</div>
{/each}
```

---

## 4. Zero-Boilerplate Form Context Architecture

### 4.1 Architecture Diagram

```
<Form bind:values bind:errors onsubmit={...}>
  └── <FormField label="Work Email" name="email" required hint="We never spam.">
        └── <Input placeholder="alex@acme.com" />
            <!-- Automatically inherits:
                 - id="field-email-1"
                 - name="email"
                 - aria-describedby="field-email-1-hint"
                 - error="Invalid email address" (if triggered)
                 - disabled (if Form or FormField is disabled)
            -->
  </FormField>
</Form>
```

### 4.2 Form Context Consumer Contract

All form elements implement `getFormFieldContext()`:

```typescript
import { getFormFieldContext } from 'yaxa-svelte';

const fieldContext = getFormFieldContext();

const fieldId = $derived(
	id ?? fieldContext?.id ?? `field-${Math.random().toString(36).slice(2, 7)}`
);
const fieldName = $derived(name ?? fieldContext?.name);
const isInvalid = $derived(Boolean(error ?? fieldContext?.error));
const isDisabled = $derived(Boolean(disabled ?? fieldContext?.disabled));
```

Supported Form Inputs:

- `<Input>` & `<Textarea>`
- `<Select>` & `<Combobox>` (Searchable autocomplete dropdown)
- `<MultiSelect>` (Multi-tag selector with search)
- `<Checkbox>` & `<Switch>` (Boolean toggles with spring animation)
- `<NumberInput>` (Step buttons, min/max clamps)
- `<InputTags>` (Keyboard delimiters, paste splitting, duplicate/maxTags guards, and FormData hidden inputs)
- `<NavigationMenu>` (`bits-ui` mega-menu navigation with horizontal/vertical orientation and link grids)
- `<PhoneInput>` (E.164 country flags, formatters, and validation)
- `<CreditCardInput>` (Luhn algorithm verification, card brand recognition)
- `<InputOTP>` & `<InputPin>` (Masked/unmasked multi-digit PIN input with paste support)
- `<Slider>` & `<RadioGroup>`

---

## 5. SaaS, Authentication & Billing Primitives

> [!NOTE]
> All turnkey authentication cards (`<AuthCard>`, `<SignInCard>`, `<SignUpCard>`, `<ResetPasswordCard>`, `<PasskeyUI>`, `<TwoFactorModal>`) and the `useAuth` composable are exported strictly from **`yaxa-svelte/auth`** to keep the core `yaxa-svelte` package 100% peer-dependency-free. Context-driven SaaS components (`<Gate>`, `<UserMenu>`, `<OrgSwitcher>`, `<PricingCard>`, `<PricingTable>`, `<SubscriptionCard>`, `useGate`, `useUpload`) are available directly from the root **`yaxa-svelte`** entry point.

### 5.1 `<AuthCard>` Polymorphic State Machine

Supports turnkey switching between authentication modes without page reloads:

- `mode="login"`: Email/password or OAuth SSO triggers.
- `mode="signup"`: Account creation with password strength meter.
- `mode="magic-link"`: Passwordless email dispatch.
- `mode="forgot-password"`: Reset link request.
- `mode="reset-password"`: New password confirmation.
- `mode="verify-email"`: Verification code prompt.

### 5.2 `<PasskeyUI>` WebAuthn Biometric Management

- **1-Click Registration**: Calls `navigator.credentials.create()` to generate hardware-backed WebAuthn credentials (Apple TouchID/FaceID, Windows Hello, YubiKey).
- **Passkey List Card**: Displays registered keys with device icons, creation dates, last-used timestamps, and deletion triggers.
- **Login Trigger**: One-touch `navigator.credentials.get()` authentication.

### 5.3 `<TwoFactorModal>` TOTP Turnkey Flow

- Step 1: Displays TOTP Authenticator QR code with manual secret key backup.
- Step 2: Verification step using `<InputOTP>`.
- Step 3: Generates download/copy-ready emergency recovery backup codes.

### 5.4 `<PricingTable>`, `<Gate>` & Feature Flags (`defineFlags`, `useFeatureFlag`)

- Interactive monthly/annual billing cycle toggle with discount badges.
- Highlighted "Popular" tier with visual glow elevation.
- Feature comparison checklist with tooltips and CTA triggers compatible with Polar.sh and Stripe Checkout.
- **Feature Flags & Rollouts (`defineFlags`, `useFeatureFlag`, `<Gate flag="...">`)**: Deterministic 32-bit FNV-1a percentage rollouts (`0–100`), plan/role targeting, reactive browser overrides persisted to `localStorage`, and live toggle controls in `<DevSandbox>` (`yaxa-svelte/admin`).

---

## 6. Data & Table Primitives (`<DataTable>`)

### Client & Server Modes

`<DataTable>` supports both local dataset manipulation and server-driven queries:

```svelte
<!-- Server-Driven Mode with API Pagination & Filtering -->
<DataTable
	columns={[
		{ key: 'name', header: 'Customer', sortable: true },
		{ key: 'status', header: 'Status' },
		{ key: 'spent', header: 'Total Spent', sortable: true }
	]}
	data={apiData.items}
	mode="server"
	totalRows={apiData.totalCount}
	page={apiData.currentPage}
	pageSize={20}
	loading={isLoading}
	onpagechange={(p) => fetchPage(p)}
	onsortchange={(s) => fetchSorted(s)}
	exportable
/>
```

Features:

- Multi-column sort with ascending/descending/cleared cycles.
- Global search & column-level filtering.
- Checkbox row selection (single or batch actions).
- CSV & JSON dataset export triggers.
- Column pinning (left / right).

---

## 7. Developer Experience, Docs & Content Primitives

All content primitives automatically isolate themselves from surrounding prose styles via `not-prose`, making them drop-in ready for `<Markdown>` or MDsveX documentation pages.

### 7.1 `<CodeBlock>`

Zero-dependency, zero-WASM syntax highlighter with multi-line state preservation supporting:

- **Python (2.7, 3.0 up to 3.13+)**: PEP 695 type parameter syntax (`type Point[T] = ...`), PEP 696 type defaults, PEP 742 `TypeIs` / `TypeGuard` narrowing, `Self`, decorators (`@\w+`), docstrings (`"""..."""`, `'''...'''`), walrus (`:=`), return arrows (`->`), pattern matching (`match`/`case`), built-in types, and numeric separators (`1_000_000`).
- **Svelte 5**: Native runes (`$state`, `$state.raw`, `$derived`, `$derived.by`, `$effect`, `$props`, `$bindable`, `$inspect`, `$host`), control-flow blocks (`{#if}`, `{:else if}`, `{:else}`, `{#each}`, `{#await}`, `{#snippet}`, `{@render}`, `{@const}`, `{@html}`), and `<!-- -->` comments.
- **Modern JavaScript & TypeScript**: Full support for ES2026 (ES17) proposals and TypeScript 6, including `using`/`await using`, `defer` imports, auto-accessors (`accessor`), `override`, `declare`, `asserts`, `is`, utility types (`Record`, `Partial`, `Pick`, `Omit`, `Awaited`, etc.), BigInts (`n`), and numeric separators.
- **Tailwind CSS v4 & CSS**: Directives (`@theme`, `@utility`, `@custom-variant`, `@source`, `@plugin`, `@apply`, `@keyframes`, etc.), custom properties (`--color-*`), hex colors, and property declarations.
- **Bash / Shell**: Variables (`$VAR`, `${VAR}`), flags (`-f`, `--output`), and utilities (`curl`, `docker`, `pnpm`, etc.).
- **JSON**: Differentiates object keys from string values.
- **YAML / YML**: Bare and quoted keys, document markers (`---`, `...`), anchors (`&anchor`), aliases (`*alias`), tags (`!tag`), block scalars (`|`, `>`), booleans (`true`/`false`/`yes`/`no`/`on`/`off`), nulls, and ISO timestamps.
- **TOML**: Table headers (`[table]`, `[[array]]`), bare and quoted key-value pairs (`key = value`), boolean constants, float specials (`inf`, `nan`), ISO datetimes, and triple-quoted multi-line strings (`"""..."""`, `'''...'''`).
- **Markdown & GFM**: Headings, blockquotes, task lists (`- [x]`), fenced code blocks, and horizontal rules.
- **Rust, Go, SQL, GraphQL, Vue, JSX/TSX, and LaTeX Math**.

Features:

- Multi-line state preservation across line breaks for docstrings, template literals, and block comments.
- Automatic copy-to-clipboard button with toast feedback.
- Optional line numbers, line highlighting (`highlightLines={[2, 3]}`), wrap toggle, and filename header.

### 7.2 `<CodeDiff>`

Visual code diff and changelog comparison viewer.

- **Algorithm**: Longest Common Subsequence (LCS) line diff engine (`computeDiff`).
- **Modes**: Split (side-by-side 2-column) and Unified (stacked 1-column).
- **Statistics**: Additions badge (`+N`), deletions badge (`-N`), and filename badge.
- **Syntax**: Tokenized syntax coloring for added/removed/unchanged lines.

### 7.3 `<Callout>`

Semantic documentation admonition and callout card with 8 variants (`note`, `info`, `tip`, `success`, `important`, `warning`, `caution`, `danger`):

- Automatic default titles and Lucide-style SVG icons per variant when `title` or `icon` are omitted.
- Optional clickable link card (`href`, `target`), dismissible state (`closable`, `onclose`), and `children` snippet slot.
- Compound `ui` slots: `root`, `iconWrapper`, `content`, `title`, `description`, `closeButton`.

### 7.4 `<CodeGroup>`

Multi-tabbed code block container built on `<CodeBlock>` with cross-instance tab synchronization:

- **Cross-Instance Reactivity (`syncKey`)**: Synchronizes active tab selection (e.g., `syncKey="pkg"` for `pnpm` / `npm` / `bun`) across every `<CodeGroup>` on the page via a module-level `SvelteMap` backed by `localStorage` persistence.
- Supports per-tab `label`, `code`, `language`, `filename`, `icon`, `highlightLines`, and `showLineNumbers`.
- Compound `ui` slots: `root`, `header`, `tabList`, `tab`, `copyButton`, `body`.

### 7.5 `<Steps>`

Vertical numbered step-by-step guide with timeline connector lines:

- Supports declarative `items` array (`title`, `description`, `badge`, `icon`, `code`, `language`, `filename`, `completed`) or custom `children` snippet.
- Integrates directly with `<CodeBlock>` for inline command and configuration snippets inside any step.
- Compound `ui` slots: `root`, `step`, `indicator`, `line`, `content`, `title`, `description`, `codeWrapper`.

### 7.6 `<Markdown>`

Zero-dependency, XSS-proof Markdown & GitHub Flavored Markdown (GFM) renderer:

- Tokenizes block and inline syntax into native Svelte DOM nodes without `{@html}` (blocking `javascript:` URLs by construction).
- Automatically delegates fenced code blocks to `<CodeBlock>` and GitHub alerts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`) to `<Callout>`.
- Supports GFM tables with column alignment, task lists (`- [x]`), headings with slug IDs, blockquotes, and compound `ui` slots.

### 7.7 `<Collapsible>`, `<Sparkline>`, `<ActionBar>`, `<KanbanBoard>` & `<Calendar>`

- **`<Collapsible>`**: Expandable spoiler and technical detail container (`open`, `bordered`, `icon`, `badge`, `disabled`) with `not-prose` isolation and smooth Svelte 5 slide transitions.
- **`<Sparkline>`**: Inline SVG trend chart with automatic directional color detection (`color="auto"` turns emerald when trending up and rose when trending down), smooth Bézier or linear curves, area gradient fill, and end-point indicator dot.
- **`<ActionBar>`**: Floating bottom bulk-action toolbar (`open`, `count`, `label`, `onclear`, `closeOnEscape`) that pairs with `<DataTable>` multi-row selection.
- **`<KanbanBoard>`**: Multi-column drag-and-drop and keyboard-accessible (`←` / `→`) pipeline board with column WIP limit indicators, priority badges, and custom card snippets.
- **`<Calendar>`**: Full `month` (42-cell) and `week` (7-day) event grid with `Today` navigation, color-coded event pills, and `+N more` overflow badges.

### 7.8 `<Banner>`, `<Tour>` / `<Spotlight>`, `<AreaChart>` & `<RadarChart>`

- **`<Banner>`**: Full-width dismissible announcement and maintenance bar (`id`, `open`, `color`, `variant` of `'solid' | 'subtle' | 'outline'`, `sticky`, `title`, `description`, `icon`, `href`, `actionLabel`, `closable`) with optional `localStorage` dismissal persistence keyed by `id` and `ui` slot overrides.
- **`<Tour>` / `<Spotlight>`**: Guided step-by-step onboarding overlay (`open`, `steps`, `currentStep`, `showProgress`, `allowSkip`, `closeOnEscape`, `oncomplete`, `onskip`, `onstepchange`) supporting CSS selector target spotlighting, centered modals, and `ArrowLeft` / `ArrowRight` / `Escape` keyboard navigation.
- **`<AreaChart>`**: Pure SVG multi-series area chart (`data`, `series`, `stacked`, `curve` of `'smooth' | 'linear'`, `height`, `showGrid`, `showDots`, `showTooltip`, `showLegend`) with scoped linear gradient fills and hover crosshair tooltips.
- **`<RadarChart>`**: Concentric polygon multi-axis spider chart (`axes`, `series`, `max`, `levels`, `size`, `showLabels`, `showDots`, `showLegend`) for multi-dimensional comparisons.
- **`<Marquee>`**: Infinite hardware-accelerated logo and testimonial ticker (`orientation` of `'horizontal' | 'vertical'`, `reverse`, `pauseOnHover`, `fade`, `repeat`, `duration`, `gap`) with automatic `prefers-reduced-motion` safeguards.
- **`<ScrollArea>`**: Styled keyboard-focusable scroll container (`orientation` of `'vertical' | 'horizontal' | 'both'`, `maxHeight`, `bordered`, `showFade`, `ariaLabel`) with dynamic start/end edge fade masks.
- **`<CopyButton>`**: Standalone 1-click clipboard copy button (`value`, `copied`, `timeout`, `label`, `copiedLabel`, `variant`, `color`, `size`, `oncopy`) with icon-only and labeled modes.

---

## 8. Server Architecture, Security & Zero-Dependency Observability (`yaxa-svelte/server`)

All zero-dependency server utilities live under the isolated **`yaxa-svelte/server`** subpath (enforced by `src/lib/server/server-purity.test.ts` so no third-party SDK peer dependencies are ever pulled in).

### 8.1 `yaxaEndpoint` Declarative Pipeline & Security

Type-safe SvelteKit `RequestHandler` builder with:

- Standard Schema v1 validation (`params`, `query`, `body`, `output`) compatible with Zod, Valibot, and ArkType, plus `yaxaFormAction` for progressive-enhancement `+page.server.ts` form actions.
- Composable middleware `guards` (`requireAuth`, `requireRole`, `requireBearer`, `definePolicy`/`requireCan`/`authorize`, `rateLimit` with `trustProxy` & pluggable `RateLimitStore` adapters `createUpstashRateLimitStore` / `createCloudflareKvRateLimitStore`, `csrfGuard({ allowBearer })`).
- **Idempotency & Auto Query Invalidation**: `idempotency` (`createIdempotencyInterceptor`, `MemoryIdempotencyStore`, `createUpstashIdempotencyStore`, `createCloudflareKvIdempotencyStore`) and `invalidate` (`X-Yaxa-Invalidate` header auto-consumed by `createApiClient` -> `QueryClient`).
- **Health, Cron & Cursor Pagination**: `createHealthHandler`, `createCronHandler`, `parseCursorQuery`, and `createCursorResponse`.
- **Zero-Glue `yaxa` CLI (`npx yaxa`) & `defineCommand`**: Project bootstrapping (`yaxa init`, `yaxa add <feature>`), Ace-style generators (`make:endpoint`, `make:action`, `make:policy`, `make:worker`, `make:command`), and auto-discovered project CLI commands (`yaxa run <name>` / `yaxa list`).
- **CORS (`createCorsHook`, `buildCorsHeaders`)**: Origin allowlists, wildcard/callback matching, credentials, exposed headers, and automatic `OPTIONS` preflight handling for mobile & external API clients.
- **Platform `waitUntil` (`waitUntil`, `ctx.waitUntil`)**: Delegates background work cleanly to Cloudflare (`platform.ctx.waitUntil`) and Vercel/Netlify (`platform.context.waitUntil`).
- **HTTP Security Headers (`createSecurityHeadersHook`, `buildSecurityHeaders`)**: Attaches HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, and structured `Content-Security-Policy` headers.
- **Web Crypto HMAC Webhooks (`createWebhookHandler`, `verifyWebhookSignature`)**: Zero-dependency HMAC-SHA256 verification supporting `sha256=<hex>` and timestamped `t=...,v1=...` headers with replay-attack tolerance and schema validation.
- **Distributed SSE & Graceful Jobs**: `createUpstashBroadcaster()` for multi-instance `yaxaSSE` / `broadcast()` fan-out and `runner.drain(timeoutMs)` for Node/Bun `SIGTERM` shutdown.
- Automatic `x-request-id`, W3C `traceparent`, and `server-timing` HTTP response headers.

### 8.2 Zero-Dependency Observability (`requestId`, `traceId`, `logger`, `timing`)

Every `yaxaEndpoint` handler receives structured observability primitives on its `context` argument with zero external dependencies:

- **W3C Trace Context (`resolveTraceContext`, `parseTraceparent`)**: Extracts incoming `x-request-id` and W3C `traceparent` (`00-<traceId>-<spanId>-<flags>`) headers or generates cryptographic IDs via Web Crypto API.
- **Structured Request Logger (`createRequestLogger`)**: Outputs JSON logs in production and colorized logs in development, automatically redacting sensitive keys (`password`, `token`, `secret`, `authorization`, `apiKey`, `cookie`, `creditCard`, etc.) at any nesting depth. Supports `.child()` sub-loggers.
- **`Server-Timing` Metrics (`createServerTiming`)**: Automatically records `guards`, `validation`, `handler`, and `total` durations, plus custom `timing.start('db')` / `timing.measure('cache', fn)` spans that render directly in browser DevTools Network timing waterfall charts.

---

## 9. Motion & Physics Engine

Yaxa UI includes custom Svelte actions for tactile, high-performance physical UI:

| Action        | Description                                           | Usage                                    |
| :------------ | :---------------------------------------------------- | :--------------------------------------- |
| `springTilt`  | 3D perspective mouse tilt with spring physics         | `<div use:springTilt={{ maxTilt: 12 }}>` |
| `smoothSlide` | Spring-interpolated expand/collapse height transition | `<div use:smoothSlide={{ open }}>`       |
| `staggerFly`  | Staggered entrance animation for lists and grids      | `<div use:staggerFly={{ delay: 50 }}>`   |

---

## 10. Testing & Quality Assurance Standards

All components must comply with:

1. **Vitest Unit Tests (`*.test.ts`)**: DOM rendering, interaction events, snippet slot fallbacks, and prop state verification using `@testing-library/svelte`.
2. **Type Safety (`svelte-check`)**: 100% clean TypeScript validation.
3. **Linting (`eslint`)**: Zero warnings and zero errors.
4. **WAI-ARIA Accessibility & Automated Audits (`axe-core`)**: Semantic landmarks, keyboard navigation (`Enter`, `Space`, `ArrowKeys`, `Escape`), focus traps for modals, proper `aria-*` state mappings, and automated `axe-core` checks across UI primitives.

---

## 11. AI Agent & Contributor Quick-Start

When modifying or contributing to Yaxa UI:

1. **Never use Svelte 4 legacy syntax**. Runes (`$state`, `$derived`, `$props`, `$bindable`, `$effect`) are mandatory.
2. **Never hardcode styles outside Tailwind `@theme`**. Use semantic tokens (`primary`, `neutral`, `error`, etc.).
3. **Always key `#each` loops** (`{#each list as item, idx (item.id ?? idx)}`).
4. **Escape template script tags** in strings (`\${'<'}/script>`) to prevent parser conflicts.
5. **Run tests, linters & package checks** before submitting:
   ```bash
   pnpm test
   pnpm check
   pnpm lint
   pnpm package
   pnpm publint
   ```
