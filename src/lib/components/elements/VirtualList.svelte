<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { Snippet } from 'svelte';

	export const virtualListVariants = tv({
		base: 'relative w-full overflow-y-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900',
		variants: {
			bordered: {
				true: 'border border-neutral-200 dark:border-neutral-800',
				false: 'border-0'
			}
		},
		defaultVariants: {
			bordered: true
		}
	});

	export interface VirtualListSlots {
		root?: string;
		empty?: string;
		spacer?: string;
		row?: string;
		item?: string;
	}

	export type VirtualListProps<T> = VariantProps<typeof virtualListVariants> & {
		items: T[];
		itemHeight?: number;
		height?: number | string;
		overscan?: number;
		emptyText?: string;
		item?: Snippet<[T, number]>;
		empty?: Snippet;
		ui?: VirtualListSlots;
		class?: string;
	};
</script>

<script lang="ts" generics="T">
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		items = [],
		itemHeight = 48,
		height = 400,
		overscan = 4,
		emptyText = 'No items found',
		item,
		empty,
		bordered = true,
		ui: localUi,
		class: className = ''
	}: VirtualListProps<T> = $props();

	const getGlobalUi = useComponentUi('virtualList');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let scrollTop = $state(0);
	let measuredHeight = $state<number | null>(null);

	const viewportHeight = $derived(measuredHeight ?? (typeof height === 'number' ? height : 400));

	const heightStyle = $derived(typeof height === 'number' ? `${height}px` : height);

	const totalHeight = $derived(items.length * itemHeight);

	const startIndex = $derived(Math.max(0, Math.floor(scrollTop / itemHeight) - overscan));

	const visibleCount = $derived(Math.ceil(viewportHeight / itemHeight) + 2 * overscan);

	const endIndex = $derived(Math.min(items.length, startIndex + visibleCount));

	const visibleItems = $derived(
		items.slice(startIndex, endIndex).map((data, i) => ({
			data,
			index: startIndex + i,
			top: (startIndex + i) * itemHeight
		}))
	);

	function onScroll(e: Event) {
		const target = e.currentTarget as HTMLElement;
		scrollTop = target.scrollTop;
		if (target.clientHeight > 0) {
			measuredHeight = target.clientHeight;
		}
	}
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	data-slot="root"
	class={cn(
		virtualListVariants({ bordered, class: className }),
		'h-[var(--yaxa-vl-height)]',
		ui?.root
	)}
	style="--yaxa-vl-height: {heightStyle};"
	onscroll={onScroll}
	role="region"
	aria-label="Virtual list"
	tabindex={0}
	aria-busy={false}
>
	{#if items.length === 0}
		<div
			data-slot="empty"
			class={cn(
				'flex h-full min-h-32 items-center justify-center p-6 text-sm text-neutral-600 dark:text-neutral-400',
				ui?.empty
			)}
		>
			{#if empty}
				{@render empty()}
			{:else}
				<p>{emptyText}</p>
			{/if}
		</div>
	{:else}
		<!-- Total virtual space height holder -->
		<div
			data-slot="spacer"
			role="list"
			class={cn('relative h-[var(--yaxa-vl-total)] w-full', ui?.spacer)}
			style="--yaxa-vl-total: {totalHeight}px;"
		>
			{#each visibleItems as { data, index, top } (index)}
				<div
					data-slot="row"
					role="listitem"
					class={cn(
						'yaxa-virtual-row absolute right-0 left-0 h-[var(--yaxa-vl-item-height)] w-full',
						ui?.row
					)}
					style="--yaxa-vl-top: {top}px; --yaxa-vl-item-height: {itemHeight}px;"
				>
					{#if item}
						{@render item(data, index)}
					{:else}
						<div
							data-slot="item"
							class={cn(
								'flex h-full items-center border-b border-neutral-100 px-4 text-sm text-neutral-700 dark:border-neutral-800 dark:text-neutral-300',
								ui?.item
							)}
						>
							{String(data)}
						</div>
					{/if}
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	.yaxa-virtual-row {
		top: 0;
		transform: translate3d(0, var(--yaxa-vl-top, 0px), 0);
		will-change: transform;
		contain: layout size;
	}
</style>
