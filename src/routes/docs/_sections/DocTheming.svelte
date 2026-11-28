<script lang="ts">
	import DocHeader from '../_components/DocHeader.svelte';
	import DocSandbox from '../_components/DocSandbox.svelte';
	import Button from '#lib/components/elements/Button.svelte';
	import Icon from '#lib/components/elements/Icon.svelte';
	import ThemeStudio from '#lib/components/theme/ThemeStudio.svelte';
	import Badge from '#lib/components/elements/Badge.svelte';
	import Card from '#lib/components/layout/Card.svelte';

	const globalUiSnippet = `<!-- src/routes/+layout.svelte -->
<script lang="ts">
  import 'yaxa-svelte/yaxa.css';
  import { YaxaApp, defineYaxaUi, Card, Button } from 'yaxa-svelte';
  import { siteConfig } from '../site.config';

  let { children } = $props();

  const uiDefaults = defineYaxaUi({
    button: { root: 'rounded-full px-5' },
    card: { root: 'rounded-2xl shadow-sm', header: 'bg-neutral-50/70 dark:bg-neutral-900/60' },
    badge: { root: 'tracking-wide uppercase' }
  });
${'<'}/script>

<YaxaApp config={siteConfig} ui={uiDefaults}>
  <!-- Inherits global rounded-full + merges cleanly with local override -->
  <Button ui={{ root: 'px-8' }}>Get Started</Button>

  <!-- Target internal elements cleanly via data-slot="..." selectors -->
  <Card class="[&_[data-slot=header]]:border-primary-500/30">
    {@render children()}
  </Card>
</YaxaApp>`;

	const backgroundUtilitySnippet = `<!-- Atmospheric noise texture -->
<div class="relative overflow-hidden rounded-2xl border border-neutral-200 p-8 dark:border-neutral-800">
  <div class="pointer-events-none absolute inset-0 yaxa-grain opacity-25"></div>
  <h3 class="font-bold">Tactile Grain Card</h3>
  <p class="text-sm text-neutral-500">Pure inline SVG data-URI noise filter.</p>
</div>

<!-- Ambient mesh glow backdrop -->
<div class="relative overflow-hidden rounded-2xl border border-neutral-200 p-8 yaxa-mesh-glow dark:border-neutral-800">
  <h3 class="font-bold">Radial Mesh Glow</h3>
  <p class="text-sm text-neutral-500">Subtle ambient illumination adapted for light and dark modes.</p>
</div>`;
</script>

<div class="space-y-12">
	<DocHeader
		title="Theme Studio & Dynamic Tokens"
		description="Live interactive customization of primary accent palettes, neutral scales, harmonic radii, typography presets, atmospheric background utilities, and auto-adaptive scrollbars."
		badge="Theming"
	/>

	<section class="space-y-6">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<h2 class="text-lg font-bold text-neutral-900 dark:text-white">Interactive Theme Studio</h2>
				<p class="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
					You can embed the <code>&lt;ThemeStudio /&gt;</code> component anywhere in your app or
					access the standalone full-screen studio at <code>/theme</code>.
				</p>
			</div>

			<Button href="/theme" variant="outline" size="sm">
				<Icon name="palette" size="xs" class="mr-1.5" />
				Full-Screen Studio
			</Button>
		</div>

		<ThemeStudio showHeader={false} />
	</section>

	<section class="space-y-6">
		<div>
			<h2 class="text-lg font-bold text-neutral-900 dark:text-white">
				Atmospheric Background Utilities
			</h2>
			<p class="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
				Lightweight Tailwind CSS v4 <code>@utility</code> classes built into <code>theme.css</code> to
				add tactile texture and ambient depth without runtime dependencies or external assets.
			</p>
		</div>

		<DocSandbox title="Grain & Radial Mesh Glow" code={backgroundUtilitySnippet}>
			<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
				<!-- Grain Preview Card -->
				<div
					class="relative overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100/40 p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900/60"
				>
					<div class="pointer-events-none absolute inset-0 yaxa-grain opacity-30"></div>
					<div class="relative z-10 space-y-2">
						<div class="flex items-center justify-between">
							<Badge color="primary" variant="subtle" size="xs">.yaxa-grain</Badge>
							<span class="font-mono text-[11px] text-neutral-600 dark:text-neutral-400"
								>Inline SVG Filter</span
							>
						</div>
						<h3 class="text-sm font-bold text-neutral-900 dark:text-white">
							Tactile Analog Noise Texture
						</h3>
						<p class="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
							Subtle micro-texture rendered via pure SVG data-URI noise. Zero external HTTP
							requests, zero raster bitmaps.
						</p>
					</div>
				</div>

				<!-- Mesh Glow Preview Card -->
				<div
					class="relative overflow-hidden rounded-2xl border border-neutral-200/80 yaxa-mesh-glow p-6 shadow-xs dark:border-neutral-800"
				>
					<div class="relative z-10 space-y-2">
						<div class="flex items-center justify-between">
							<Badge color="success" variant="subtle" size="xs">.yaxa-mesh-glow</Badge>
							<span class="font-mono text-[11px] text-neutral-600 dark:text-neutral-400"
								>Pure CSS Gradient</span
							>
						</div>
						<h3 class="text-sm font-bold text-neutral-900 dark:text-white">Ambient Radial Glow</h3>
						<p class="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
							Soft multi-stop radial gradient tailored for dark and light modes. Perfect for hero
							sections, pricing cards, and featured callouts.
						</p>
					</div>
				</div>
			</div>
		</DocSandbox>
	</section>

	<section class="space-y-6">
		<div>
			<h2 class="text-lg font-bold text-neutral-900 dark:text-white">
				Global App-Wide Component Defaults (<code>&lt;YaxaApp ui=&#123;...&#125;&gt;</code>)
			</h2>
			<p class="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
				Define design-system overrides once at root with <code>defineYaxaUi(...)</code> or
				<code>setYaxaUiConfig(...)</code> across all 112 slot-themed primitives. Per-component
				<code>ui</code> props merge cleanly via <code>tailwind-merge</code> (<code>mergeUi</code>).
			</p>
		</div>

		<DocSandbox title="Global ui Provider & data-slot Targeting" code={globalUiSnippet}>
			<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
				<Card
					ui={{
						root: 'rounded-2xl shadow-sm',
						header: 'bg-neutral-50/70 dark:bg-neutral-900/60',
						body: 'space-y-3'
					}}
				>
					{#snippet header()}
						<div class="flex items-center justify-between">
							<span class="text-sm font-semibold text-neutral-900 dark:text-white">
								Inherited + Local Merge
							</span>
							<Badge
								color="primary"
								variant="subtle"
								size="xs"
								ui={{ root: 'tracking-wide uppercase' }}
							>
								112 Primitives
							</Badge>
						</div>
					{/snippet}
					<p class="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
						Local <code>ui</code> slot classes automatically override conflicting utilities from
						<code>&lt;YaxaApp ui=&#123;...&#125;&gt;</code> without losing non-conflicting classes.
					</p>
					<div class="flex flex-wrap gap-2 pt-1">
						<Button size="sm" ui={{ root: 'rounded-full px-5' }}>Global Pill</Button>
						<Button size="sm" variant="outline" ui={{ root: 'rounded-full px-8' }}>
							Local Width Override
						</Button>
					</div>
				</Card>

				<Card class="[&_[data-slot=header]]:border-primary-500/30" ui={{ body: 'space-y-3' }}>
					{#snippet header()}
						<div class="flex items-center justify-between">
							<span class="text-sm font-semibold text-neutral-900 dark:text-white">
								Semantic data-slot Selectors
							</span>
							<Badge color="neutral" variant="soft" size="xs">data-slot</Badge>
						</div>
					{/snippet}
					<p class="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
						Every primitive exposes semantic attributes such as
						<code>[data-slot="root"]</code>, <code>[data-slot="header"]</code>, and
						<code>[data-slot="trigger"]</code> for clean utility styling.
					</p>
				</Card>
			</div>
		</DocSandbox>
	</section>
</div>
