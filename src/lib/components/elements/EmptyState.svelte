<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { Snippet } from 'svelte';
	import type { IconSource } from './Icon.svelte';

	export const emptyStateVariants = tv({
		base: 'flex flex-col items-center justify-center text-center p-8 rounded-2xl bg-white dark:bg-neutral-900/50',
		variants: {
			size: {
				sm: 'py-6 px-4 gap-2',
				md: 'py-10 px-6 gap-3',
				lg: 'py-16 px-8 gap-4'
			},
			bordered: {
				true: 'border border-dashed border-neutral-300 dark:border-neutral-800',
				false: 'border-0'
			}
		},
		defaultVariants: {
			size: 'md',
			bordered: true
		}
	});

	export interface EmptyStateSlots {
		root?: string;
		icon?: string;
		title?: string;
		description?: string;
		body?: string;
		actions?: string;
	}

	export type EmptyStateProps = VariantProps<typeof emptyStateVariants> & {
		title?: string;
		description?: string;
		icon?: IconSource;
		actions?: Snippet;
		children?: Snippet;
		ui?: EmptyStateSlots;
		class?: string;
	};
</script>

<script lang="ts">
	import Icon from './Icon.svelte';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		title,
		description,
		icon = 'sparkles',
		size = 'md',
		bordered = true,
		actions,
		children,
		ui: localUi,
		class: className = ''
	}: EmptyStateProps = $props();

	const getGlobalUi = useComponentUi('emptyState');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));
</script>

<div
	data-slot="root"
	class={cn(emptyStateVariants({ size, bordered, class: className }), ui?.root)}
>
	{#if icon}
		<div
			data-slot="icon"
			class={cn(
				'flex items-center justify-center rounded-2xl bg-neutral-100 p-4 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400',
				size === 'sm' ? 'h-10 w-10 p-2' : size === 'lg' ? 'h-16 w-16 p-5' : 'h-12 w-12 p-3',
				ui?.icon
			)}
		>
			<Icon name={icon} size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'md'} />
		</div>
	{/if}

	{#if title}
		<h3
			data-slot="title"
			class={cn(
				'font-bold text-neutral-900 dark:text-white',
				size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base',
				ui?.title
			)}
		>
			{title}
		</h3>
	{/if}

	{#if description}
		<p
			data-slot="description"
			class={cn(
				'max-w-md text-neutral-500 dark:text-neutral-400',
				size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm',
				ui?.description
			)}
		>
			{description}
		</p>
	{/if}

	{#if children}
		<div data-slot="body" class={cn('mt-1', ui?.body)}>
			{@render children()}
		</div>
	{/if}

	{#if actions}
		<div
			data-slot="actions"
			class={cn('mt-4 flex flex-wrap items-center justify-center gap-3', ui?.actions)}
		>
			{@render actions()}
		</div>
	{/if}
</div>
