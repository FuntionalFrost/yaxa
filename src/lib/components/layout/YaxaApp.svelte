<script module lang="ts">
	import type { Snippet } from 'svelte';
	import type { SiteConfig } from '#lib/site/config.js';
	import type { AuthUserContext } from '#lib/site/context.js';
	import type { YaxaUiConfig } from '#lib/theme/ui-config.js';

	export interface YaxaAppSlots {
		root?: string;
	}

	export interface YaxaAppProps {
		config?: SiteConfig;
		user?: AuthUserContext | null;
		enableDefaultSeo?: boolean;
		ui?: YaxaUiConfig;
		class?: string;
		children?: Snippet;
	}

	export type Props = YaxaAppProps;
</script>

<script lang="ts">
	import Toaster from '../overlays/Toaster.svelte';
	import { Tooltip } from 'bits-ui';
	import { DEFAULT_SITE_CONFIG } from '#lib/site/config.js';
	import { themeInitScript } from '#lib/theme/theme.svelte.js';
	import { setYaxaUiConfig, useComponentUi, mergeUi } from '#lib/theme/ui-config.js';
	import { cn } from '#lib/utils/cn.js';
	import Favicons from '../seo/Favicons.svelte';
	import Seo from '../seo/Seo.svelte';
	import { initYaxaState } from '#lib/site/context.js';
	import '#lib/styles/yaxa.css';

	let {
		config = DEFAULT_SITE_CONFIG,
		user = null,
		enableDefaultSeo = true,
		ui,
		class: className = '',
		children
	}: YaxaAppProps = $props();

	// Capture any outer UI config before registering this layer's global UI defaults
	const getParentYaxaAppUi = useComponentUi('yaxaApp');
	setYaxaUiConfig(() => ui);

	let resolvedYaxaAppUi = $derived(mergeUi(getParentYaxaAppUi(), ui?.yaxaApp));

	// Initialize SSR-safe reactive state container for descendant components
	initYaxaState(
		() => config,
		() => user
	);

	const scriptTag = `<script>${themeInitScript}</` + `script>`;
</script>

<svelte:head>
	{@html scriptTag}
</svelte:head>

{#if enableDefaultSeo}
	<Seo {config} />
{/if}
<Favicons {config} />

<Tooltip.Provider delayDuration={200}>
	<div
		data-slot="root"
		class={cn(
			'flex min-h-screen flex-col bg-white text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-neutral-50',
			resolvedYaxaAppUi?.root,
			className
		)}
	>
		{#if children}
			{@render children()}
		{/if}
	</div>
</Tooltip.Provider>

<!-- Global Toast Container -->
<Toaster richColors position="top-right" closeButton />
