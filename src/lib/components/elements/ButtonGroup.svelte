<script module lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import type { Snippet } from 'svelte';

	export interface ButtonGroupSlots {
		root?: string;
	}

	export interface ButtonGroupProps {
		orientation?: 'horizontal' | 'vertical';
		ui?: ButtonGroupSlots;
		class?: string;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		orientation = 'horizontal',
		ui: localUi,
		class: className = '',
		children
	}: ButtonGroupProps = $props();

	const getGlobalUi = useComponentUi('buttonGroup');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));
</script>

<div
	data-slot="root"
	class={cn(
		'inline-flex',
		orientation === 'vertical'
			? 'flex-col [&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none'
			: 'flex-row [&>*:not(:first-child)]:-ml-px [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none',
		className,
		ui?.root
	)}
	role="group"
>
	{#if children}
		{@render children()}
	{/if}
</div>
