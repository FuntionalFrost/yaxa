<script module lang="ts">
	export interface ThemeStudioSlots {
		root?: string;
		header?: string;
		actions?: string;
		grid?: string;
		controls?: string;
		preview?: string;
	}

	export interface ThemeStudioProps {
		ui?: ThemeStudioSlots;
		class?: string;
		showHeader?: boolean;
	}
</script>

<script lang="ts">
	import {
		theme,
		ACCENT_PALETTES,
		NEUTRAL_PALETTES,
		RADIUS_PRESETS,
		FONT_PRESETS,
		FONT_SIZE_PRESETS,
		type AccentName,
		type NeutralName,
		type RadiusPreset,
		type FontFamily,
		type BaseFontSize
	} from '#lib/theme/theme.svelte.js';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';
	import Button from '../elements/Button.svelte';
	import Badge from '../elements/Badge.svelte';
	import Card from '../layout/Card.svelte';
	import Icon from '../elements/Icon.svelte';
	import Input from '../forms/Input.svelte';
	import Select from '../forms/Select.svelte';
	import LineChart from '../charts/LineChart.svelte';
	import DonutChart from '../charts/DonutChart.svelte';
	import CodeBlock from '../elements/CodeBlock.svelte';
	import Modal from '../overlays/Modal.svelte';
	import { useToast } from '#lib/composables/useToast.svelte.js';

	let { ui: localUi, class: className = '', showHeader = true }: ThemeStudioProps = $props();

	const getGlobalUi = useComponentUi('themeStudio');
	let ui = $derived(mergeUi(getGlobalUi() as ThemeStudioSlots | undefined, localUi));

	const toast = useToast();
	let exportModalOpen = $state(false);

	// Sample data for live previews
	const sampleChartData = [
		{ label: 'Mon', active: 120, revenue: 450 },
		{ label: 'Tue', active: 190, revenue: 620 },
		{ label: 'Wed', active: 280, revenue: 840 },
		{ label: 'Thu', active: 240, revenue: 790 },
		{ label: 'Fri', active: 390, revenue: 1100 },
		{ label: 'Sat', active: 480, revenue: 1350 },
		{ label: 'Sun', active: 520, revenue: 1480 }
	];

	const sampleDonutData = [
		{ label: 'Enterprise', value: 45 },
		{ label: 'Pro Tier', value: 35 },
		{ label: 'Starter', value: 20 }
	];

	let generatedTailwindTheme = $derived(`@theme {
  --color-primary-50: ${ACCENT_PALETTES[theme.accent].shades[50]};
  --color-primary-500: ${ACCENT_PALETTES[theme.accent].shades[500]};
  --color-primary-600: ${ACCENT_PALETTES[theme.accent].shades[600]};
  --color-primary-950: ${ACCENT_PALETTES[theme.accent].shades[950]};

  --color-neutral-50: ${NEUTRAL_PALETTES[theme.neutral].shades[50]};
  --color-neutral-500: ${NEUTRAL_PALETTES[theme.neutral].shades[500]};
  --color-neutral-900: ${NEUTRAL_PALETTES[theme.neutral].shades[900]};
  --color-neutral-950: ${NEUTRAL_PALETTES[theme.neutral].shades[950]};

  --radius-sm: calc(${RADIUS_PRESETS[theme.radius].value} * 0.5);
  --radius-md: ${RADIUS_PRESETS[theme.radius].value};
  --radius-lg: calc(${RADIUS_PRESETS[theme.radius].value} * 1.5);
  --radius-xl: calc(${RADIUS_PRESETS[theme.radius].value} * 2);
}`);

	let generatedSiteConfig = $derived(`export const siteConfig = defineSiteConfig({
  theme: {
    accent: '${theme.accent}',
    neutral: '${theme.neutral}',
    radius: '${theme.radius}',
    fontFamily: '${theme.fontFamily}'
  }
});`);

	function copySnippet(text: string, title: string) {
		if (typeof navigator !== 'undefined' && navigator.clipboard) {
			navigator.clipboard.writeText(text);
			toast.success(`Copied ${title} to clipboard`);
		}
	}
</script>

<div data-slot="root" class={cn('space-y-8', className, ui?.root)}>
	{#if showHeader}
		<!-- Top Bar -->
		<div
			data-slot="header"
			class={cn(
				'flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6 dark:border-neutral-800 dark:bg-neutral-900',
				ui?.header
			)}
		>
			<div class="min-w-0 flex-1">
				<h1 class="text-lg font-bold text-neutral-900 sm:text-xl dark:text-white">
					Visual Web Theme Studio
				</h1>
				<p class="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
					Visually customize palettes, harmonic radii, fonts, and scrollbars with instant live
					preview and zero FOUC.
				</p>
			</div>

			<div
				data-slot="actions"
				class={cn('flex w-full flex-wrap items-center gap-2 sm:w-auto', ui?.actions)}
			>
				<Button
					variant="outline"
					size="sm"
					class="flex-1 sm:flex-initial"
					onclick={() => {
						const chosen = theme.randomize();
						toast.info(
							'Theme Randomized',
							`${chosen.accent} · ${chosen.neutral} · ${chosen.radius} · ${chosen.fontFamily}`
						);
					}}
				>
					<Icon name="sparkles" size="xs" class="mr-1.5" />
					Randomize
				</Button>

				<Button
					variant="outline"
					size="sm"
					class="flex-1 sm:flex-initial"
					onclick={() => theme.reset()}
				>
					<Icon name="rotate-ccw" size="xs" class="mr-1.5" />
					Reset
				</Button>

				<Button
					variant="solid"
					size="sm"
					class="w-full sm:w-auto"
					onclick={() => (exportModalOpen = true)}
				>
					<Icon name="download" size="xs" class="mr-1.5" />
					Export Theme Tokens
				</Button>
			</div>
		</div>
	{:else}
		<div
			data-slot="actions"
			class={cn('flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto', ui?.actions)}
		>
			<Button
				variant="outline"
				size="sm"
				class="flex-1 sm:flex-initial"
				onclick={() => {
					const chosen = theme.randomize();
					toast.info(
						'Theme Randomized',
						`${chosen.accent} · ${chosen.neutral} · ${chosen.radius} · ${chosen.fontFamily}`
					);
				}}
			>
				<Icon name="sparkles" size="xs" class="mr-1.5" />
				Randomize
			</Button>

			<Button
				variant="outline"
				size="sm"
				class="flex-1 sm:flex-initial"
				onclick={() => theme.reset()}
			>
				<Icon name="rotate-ccw" size="xs" class="mr-1.5" />
				Reset
			</Button>

			<Button
				variant="solid"
				size="sm"
				class="w-full sm:w-auto"
				onclick={() => (exportModalOpen = true)}
			>
				<Icon name="download" size="xs" class="mr-1.5" />
				Export Theme Tokens
			</Button>
		</div>
	{/if}

	<!-- Main Studio Grid -->
	<div data-slot="grid" class={cn('grid grid-cols-1 gap-6 xl:grid-cols-12', ui?.grid)}>
		<!-- Left Controls Sidebar (5 cols on xl, 4 cols on 2xl) -->
		<div data-slot="controls" class={cn('space-y-5 xl:col-span-5 2xl:col-span-4', ui?.controls)}>
			<!-- Color Mode -->
			<Card padding="sm" class="space-y-2.5">
				<div class="text-xs font-bold tracking-wider text-neutral-900 uppercase dark:text-white">
					Color Mode
				</div>
				<div class="grid grid-cols-3 gap-1.5">
					{#each ['light', 'dark', 'system'] as const as mode (mode)}
						<Button
							variant={theme.mode === mode ? 'solid' : 'outline'}
							size="xs"
							onclick={() => theme.setMode(mode)}
							class="min-h-9 w-full justify-center px-1.5 py-1 text-[11px] capitalize"
						>
							<Icon
								name={mode === 'light' ? 'sun' : mode === 'dark' ? 'moon' : 'laptop'}
								size="xs"
								class="mr-1 shrink-0"
							/>
							<span class="truncate">{mode}</span>
						</Button>
					{/each}
				</div>
			</Card>

			<!-- Primary Accent Palette -->
			<Card padding="sm" class="space-y-2.5">
				<div class="flex items-center justify-between">
					<div class="text-xs font-bold tracking-wider text-neutral-900 uppercase dark:text-white">
						Primary Accent
					</div>
					<span class="text-xs font-bold text-primary-600 capitalize dark:text-primary-400">
						{theme.accent}
					</span>
				</div>
				<div class="grid grid-cols-4 gap-1.5">
					{#each Object.entries(ACCENT_PALETTES) as [key, pal] (key)}
						<button
							type="button"
							onclick={() => theme.setAccent(key as AccentName)}
							class="group relative flex flex-col items-center gap-1 rounded-xl border p-1.5 text-center transition-all {theme.accent ===
							key
								? 'border-primary-500 bg-primary-50/50 shadow-xs ring-1 ring-primary-500 dark:bg-primary-950/40'
								: 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700'}"
						>
							<span
								class="h-5 w-5 rounded-full shadow-xs transition-transform group-hover:scale-110"
								style="background-color: {pal.color}"
							></span>
							<span
								class="w-full truncate text-[10px] font-bold text-neutral-800 capitalize dark:text-neutral-200"
							>
								{key}
							</span>
						</button>
					{/each}
				</div>
			</Card>

			<!-- Neutral Scale -->
			<Card padding="sm" class="space-y-2.5">
				<div class="flex items-center justify-between">
					<div class="text-xs font-bold tracking-wider text-neutral-900 uppercase dark:text-white">
						Neutral Scale
					</div>
					<span class="text-xs font-semibold text-neutral-600 capitalize dark:text-neutral-300">
						{theme.neutral}
					</span>
				</div>
				<div class="grid grid-cols-2 gap-2">
					{#each Object.entries(NEUTRAL_PALETTES) as [key, pal] (key)}
						{const active = $derived(theme.neutral === key)}
						<button
							type="button"
							onclick={() => theme.setNeutral(key as NeutralName)}
							class="group relative flex flex-col gap-1.5 rounded-xl border p-2 text-left transition-all {active
								? 'border-primary-500 bg-primary-50/50 ring-1 ring-primary-500 dark:bg-primary-950/40'
								: 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700'}"
						>
							<div class="flex items-center justify-between">
								<span
									class="truncate text-xs font-semibold text-neutral-900 capitalize dark:text-neutral-100"
								>
									{key}
								</span>
								{#if active}
									<span class="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500"></span>
								{/if}
							</div>
							<div class="flex items-center gap-1">
								<span
									class="h-2.5 flex-1 rounded-xs border border-black/10 dark:border-white/10"
									style="background-color: {pal.shades[200]}"
									title="Light {pal.name}"
								></span>
								<span
									class="h-2.5 flex-1 rounded-xs border border-black/10 dark:border-white/10"
									style="background-color: {pal.shades[500]}"
									title="Mid {pal.name}"
								></span>
								<span
									class="h-2.5 flex-1 rounded-xs border border-black/10 dark:border-white/10"
									style="background-color: {pal.shades[900]}"
									title="Dark {pal.name}"
								></span>
							</div>
						</button>
					{/each}
				</div>
			</Card>

			<!-- Harmonic Radius Scale -->
			<Card padding="sm" class="space-y-2.5">
				<div class="flex items-center justify-between">
					<div class="text-xs font-bold tracking-wider text-neutral-900 uppercase dark:text-white">
						Harmonic Radius
					</div>
					<span class="text-xs font-semibold text-primary-600 capitalize dark:text-primary-400">
						{theme.radius}
					</span>
				</div>
				<div class="grid grid-cols-5 gap-1">
					{#each Object.entries(RADIUS_PRESETS) as [key, r] (key)}
						{const active = $derived(theme.radius === key)}
						<button
							type="button"
							onclick={() => theme.setRadius(key as RadiusPreset)}
							class="min-h-9 min-w-0 border px-1 py-1.5 text-center text-[10px] font-semibold transition-all sm:text-xs {active
								? 'border-primary-600 bg-primary-600 font-bold text-white shadow-xs'
								: 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'}"
							style="border-radius: {r.value} !important;"
						>
							<span class="block truncate">{r.name}</span>
						</button>
					{/each}
				</div>
			</Card>

			<!-- Typography & Font Size -->
			<Card padding="sm" class="space-y-2.5">
				<div class="text-xs font-bold tracking-wider text-neutral-900 uppercase dark:text-white">
					Typography & Sizing
				</div>
				<div class="grid grid-cols-3 gap-1">
					{#each Object.entries(FONT_PRESETS) as [key, font] (key)}
						{const active = $derived(theme.fontFamily === key)}
						<button
							type="button"
							onclick={() => theme.setFontFamily(key as FontFamily)}
							class="min-h-9 rounded-md border px-1 py-1.5 text-center text-[11px] font-semibold capitalize transition-all {active
								? 'border-primary-600 bg-primary-600 text-white shadow-xs'
								: 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'}"
							style="font-family: {font.value} !important;"
						>
							<span class="block truncate">{key}</span>
						</button>
					{/each}
				</div>

				<div class="pt-1.5">
					<div
						class="mb-1 text-[10px] font-semibold tracking-wide text-neutral-600 uppercase dark:text-neutral-400"
					>
						Density / Size Scale
					</div>
					<div class="grid grid-cols-3 gap-1">
						{#each Object.entries(FONT_SIZE_PRESETS) as [key, sz] (key)}
							<Button
								variant={theme.fontSize === key ? 'solid' : 'outline'}
								size="xs"
								onclick={() => theme.setFontSize(key as BaseFontSize)}
								class="min-h-8.5 w-full min-w-0 justify-center px-0.5 py-1 text-[10px] sm:px-1 sm:text-[11px]"
							>
								<span class="truncate">{sz.name}</span>
							</Button>
						{/each}
					</div>
				</div>
			</Card>

			<!-- Scrollbar Auto-Alignment -->
			<Card padding="sm" class="space-y-2">
				<div class="flex items-center justify-between gap-3">
					<div class="min-w-0 flex-1">
						<div class="text-xs font-bold text-neutral-900 dark:text-white">Accent Scrollbars</div>
						<div
							class="truncate text-[11px] text-neutral-600 sm:whitespace-normal dark:text-neutral-400"
						>
							Sync scrollbar thumb to active accent
						</div>
					</div>
					<Button
						variant={theme.accentScrollbar ? 'solid' : 'outline'}
						size="xs"
						class="shrink-0"
						onclick={() => theme.setAccentScrollbar(!theme.accentScrollbar)}
					>
						{theme.accentScrollbar ? 'Enabled' : 'Disabled'}
					</Button>
				</div>
			</Card>
		</div>

		<!-- Right Live Sandbox Canvas (7 cols on xl, 8 cols on 2xl) -->
		<div data-slot="preview" class={cn('space-y-6 xl:col-span-7 2xl:col-span-8', ui?.preview)}>
			<!-- Elements Preview Card -->
			<Card ui={{ header: 'p-4 sm:p-6', body: 'p-4 sm:p-6 space-y-6' }}>
				{#snippet header()}
					<div class="flex items-center justify-between">
						<span class="text-sm font-semibold text-neutral-900 sm:text-base dark:text-white">
							Interactive Component Sandbox
						</span>
						<Badge variant="soft" color="primary">Live Preview</Badge>
					</div>
				{/snippet}

				<div class="space-y-6">
					<!-- Buttons Row -->
					<div>
						<div
							class="mb-2 text-xs font-semibold text-neutral-600 uppercase dark:text-neutral-400"
						>
							Buttons & Variants
						</div>
						<div class="flex flex-wrap gap-2">
							<Button variant="solid" color="primary" size="sm">Solid Primary</Button>
							<Button variant="outline" color="primary" size="sm">Outline</Button>
							<Button variant="soft" color="primary" size="sm">Soft</Button>
							<Button variant="ghost" color="primary" size="sm">Ghost</Button>
							<Button variant="solid" color="primary" size="sm">
								<Icon name="sparkles" size="xs" class="mr-1.5" />
								With Icon
							</Button>
						</div>
					</div>

					<!-- Form Inputs Row -->
					<div>
						<div
							class="mb-2 text-xs font-semibold text-neutral-600 uppercase dark:text-neutral-400"
						>
							Form Controls
						</div>
						<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
							<Input placeholder="Theme-adaptive input..." />
							<Select
								options={[
									{ value: '1', label: 'Option 1' },
									{ value: '2', label: 'Option 2' }
								]}
								placeholder="Select option..."
							/>
						</div>
					</div>

					<!-- Interactive Charts Row -->
					<div>
						<div
							class="mb-2 text-xs font-semibold text-neutral-600 uppercase dark:text-neutral-400"
						>
							Native SVG Charts
						</div>
						<div class="grid grid-cols-1 gap-4 md:grid-cols-12">
							<div
								class="rounded-xl border border-neutral-200 p-3 md:col-span-8 dark:border-neutral-800"
							>
								<LineChart
									data={sampleChartData}
									series={[
										{ key: 'revenue', label: 'Revenue ($)', area: true },
										{ key: 'active', label: 'Active Users', dashed: true }
									]}
									height={200}
								/>
							</div>
							<div
								class="flex items-center justify-center rounded-xl border border-neutral-200 p-3 md:col-span-4 dark:border-neutral-800"
							>
								<DonutChart data={sampleDonutData} size={150} strokeWidth={18} />
							</div>
						</div>
					</div>

					<!-- Badges & Chips -->
					<div>
						<div
							class="mb-2 text-xs font-semibold text-neutral-600 uppercase dark:text-neutral-400"
						>
							Badges & Accents
						</div>
						<div class="flex flex-wrap gap-2">
							<Badge variant="solid" color="primary">Solid Badge</Badge>
							<Badge variant="outline" color="primary">Outline</Badge>
							<Badge variant="soft" color="primary">Soft Accent</Badge>
							<Badge variant="soft" color="success">Success</Badge>
							<Badge variant="soft" color="warning">Warning</Badge>
							<Badge variant="soft" color="error">Error</Badge>
						</div>
					</div>
				</div>
			</Card>
		</div>
	</div>
</div>

<!-- Export Token Modal -->
<Modal bind:open={exportModalOpen} title="Export Theme Design Tokens" size="lg">
	<div class="space-y-4">
		<p class="text-xs text-neutral-600 dark:text-neutral-400">
			Copy and paste these tokens directly into your project's stylesheet or configuration file.
		</p>

		<div>
			<div class="mb-1.5 flex items-center justify-between text-xs font-semibold">
				<span>Tailwind CSS v4 (@theme Block)</span>
				<Button
					size="xs"
					variant="ghost"
					onclick={() => copySnippet(generatedTailwindTheme, 'Tailwind Theme CSS')}
				>
					<Icon name="copy" size="xs" class="mr-1" />
					Copy CSS
				</Button>
			</div>
			<CodeBlock code={generatedTailwindTheme} language="css" class="my-0 text-xs" />
		</div>

		<div>
			<div class="mb-1.5 flex items-center justify-between text-xs font-semibold">
				<span>site.config.ts Configuration</span>
				<Button
					size="xs"
					variant="ghost"
					onclick={() => copySnippet(generatedSiteConfig, 'Site Config')}
				>
					<Icon name="copy" size="xs" class="mr-1" />
					Copy Config
				</Button>
			</div>
			<CodeBlock code={generatedSiteConfig} language="typescript" class="my-0 text-xs" />
		</div>
	</div>

	{#snippet footer()}
		<div class="flex justify-end">
			<Button variant="solid" onclick={() => (exportModalOpen = false)}>Done</Button>
		</div>
	{/snippet}
</Modal>
