<script lang="ts">
	import type { Snippet } from 'svelte';
	import { setYaxaUiConfig, type YaxaUiConfig } from './ui-config';

	interface Props {
		ui?: YaxaUiConfig;
		children?: Snippet;
	}

	let { ui, children }: Props = $props();

	setYaxaUiConfig(() => ui);
</script>

{#if children}
	{@render children()}
{/if}
