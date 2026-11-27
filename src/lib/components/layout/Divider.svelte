<script module lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import type { Snippet } from 'svelte';
	import type { IconSource } from '../elements/Icon.svelte';

	export interface DividerSlots {
		root?: string;
		line?: string;
		label?: string;
	}

	export interface DividerProps {
		label?: string;
		icon?: IconSource;
		orientation?: 'horizontal' | 'vertical';
		ui?: DividerSlots;
		class?: string;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import Icon from '../elements/Icon.svelte';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		label,
		icon,
		orientation = 'horizontal',
		ui: localUi,
		class: className = '',
		children
	}: DividerProps = $props();

	const getGlobalUi = useComponentUi('divider');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));
</script>

{#if orientation === 'vertical'}
	<div
		data-slot="root"
		class={cn(
			'inline-block h-full min-h-[1.5em] w-px self-stretch bg-neutral-200 dark:bg-neutral-800',
			className,
			ui?.root
		)}
		role="separator"
		aria-orientation="vertical"
	></div>
{:else if label || icon || children}
	<div
		data-slot="root"
		class={cn('relative my-4 flex items-center', className, ui?.root)}
		role="separator"
	>
		<div
			data-slot="line"
			class={cn('grow border-t border-neutral-200 dark:border-neutral-800', ui?.line)}
		></div>
		<span
			data-slot="label"
			class={cn(
				'mx-3 shrink-0 text-sm font-medium text-neutral-500 dark:text-neutral-400',
				ui?.label
			)}
		>
			{#if icon}
				<Icon name={icon} size="xs" class="mr-1 inline-block" />
			{/if}
			{#if label}
				{label}
			{:else if children}
				{@render children()}
			{/if}
		</span>
		<div
			data-slot="line"
			class={cn('grow border-t border-neutral-200 dark:border-neutral-800', ui?.line)}
		></div>
	</div>
{:else}
	<hr
		data-slot="root"
		class={cn(
			'my-4 border-t border-neutral-200 dark:border-neutral-800',
			className,
			ui?.root,
			ui?.line
		)}
	/>
{/if}
