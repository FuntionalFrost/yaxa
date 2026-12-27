<script module lang="ts">
	import type { Snippet } from 'svelte';

	export interface SortableListSlots {
		root?: string;
		item?: string;
		handle?: string;
		content?: string;
		actions?: string;
		actionBtn?: string;
	}

	export interface SortableListProps<T = any> {
		items: T[];
		key?: keyof T | ((item: T, index: number) => string | number);
		disabled?: boolean;
		ui?: SortableListSlots;
		class?: string;
		onreorder?: (newItems: T[], fromIndex: number, toIndex: number) => void;
		children?: Snippet<
			[T, number, { isDragging: boolean; moveUp: () => void; moveDown: () => void }]
		>;
		handleSnippet?: Snippet;
	}
</script>

<script lang="ts" generics="T extends Record<string, any> | string | number">
	import Icon from './Icon.svelte';
	import { useSortable } from '#lib/composables/useSortable.svelte.js';
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		items = $bindable([]),
		key,
		disabled = false,
		ui: localUi,
		class: className = '',
		children,
		handleSnippet,
		onreorder
	}: SortableListProps<T> = $props();

	const getGlobalUi = useComponentUi('sortableList');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const sortable = useSortable<T>(items, {
		onReorder: (newItems, from, to) => {
			items = newItems;
			if (onreorder) onreorder(newItems, from, to);
		}
	});

	$effect(() => {
		sortable.items = items;
	});

	function getItemKey(item: T, index: number): string | number {
		if (typeof key === 'function') return key(item, index);
		if (typeof key === 'string' && typeof item === 'object' && item !== null) {
			const val = (item as Record<string, any>)[key];
			return typeof val === 'string' || typeof val === 'number' ? val : index;
		}
		if (typeof item === 'object' && item !== null && 'id' in item) {
			const idVal = (item as Record<string, any>).id;
			return typeof idVal === 'string' || typeof idVal === 'number' ? idVal : index;
		}
		return index;
	}
</script>

{#snippet defaultHandle()}
	<button
		type="button"
		data-slot="handle"
		class={cn(
			'flex cursor-grab items-center justify-center text-neutral-400 hover:text-neutral-600 active:cursor-grabbing dark:text-neutral-500 dark:hover:text-neutral-300',
			ui?.handle
		)}
		aria-label="Drag to reorder"
	>
		<Icon name="bars-2" class="h-4 w-4" />
	</button>
{/snippet}

{#snippet defaultItem(item: any)}
	<span class="text-sm font-medium text-neutral-800 dark:text-neutral-200">
		{typeof item === 'object' && item !== null && 'label' in item
			? (item as any).label
			: String(item)}
	</span>
{/snippet}

<div data-slot="root" role="list" class={cn('w-full space-y-2', className, ui?.root)}>
	{#each sortable.items as item, index (getItemKey(item, index))}
		{const isItemDragging = $derived(sortable.draggingIndex === index)}
		{const isItemDragOver = $derived(
			sortable.dragOverIndex === index && sortable.draggingIndex !== index
		)}
		{const controls = $derived({
			isDragging: isItemDragging,
			moveUp: () => {
				sortable.moveUp(index);
				items = sortable.items;
			},
			moveDown: () => {
				sortable.moveDown(index);
				items = sortable.items;
			}
		})}

		<div
			data-slot="item"
			role="listitem"
			aria-roledescription="sortable item"
			draggable={!disabled}
			ondragstart={(e) => sortable.handleDragStart(index, e)}
			ondragover={(e) => sortable.handleDragOver(index, e)}
			ondrop={(e) => {
				sortable.handleDrop(index, e);
				items = sortable.items;
			}}
			ondragend={() => sortable.handleDragEnd()}
			class={cn(
				'group relative flex items-center justify-between gap-3 rounded-xl border bg-white p-3 shadow-xs transition-all select-none dark:bg-neutral-900',
				isItemDragging
					? 'scale-[0.98] border-primary-400 bg-primary-50/20 opacity-40 dark:border-primary-600'
					: isItemDragOver
						? 'translate-y-0.5 border-primary-500 ring-2 ring-primary-500/20'
						: 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700',
				ui?.item
			)}
		>
			<div class="flex flex-1 items-center gap-3">
				<!-- Drag Grip Handle -->
				{@render (handleSnippet ?? defaultHandle)()}

				<!-- Content -->
				<div data-slot="content" class={cn('flex-1', ui?.content)}>
					{@render (children ?? defaultItem)(item, index, controls)}
				</div>
			</div>

			<!-- Reorder Arrow Buttons for Keyboard / Touch Users -->
			<div
				data-slot="actions"
				class={cn(
					'flex items-center gap-1 opacity-100 transition-opacity focus-within:opacity-100 sm:opacity-0 sm:group-hover:opacity-100',
					ui?.actions
				)}
			>
				<button
					type="button"
					data-slot="actionBtn"
					disabled={index === 0}
					onclick={() => {
						sortable.moveUp(index);
						items = sortable.items;
					}}
					class={cn(
						'rounded p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-30 sm:p-1 dark:hover:bg-neutral-800 dark:hover:text-neutral-200',
						ui?.actionBtn
					)}
					aria-label="Move item up"
				>
					<Icon name="chevron-up" class="h-3.5 w-3.5" />
				</button>
				<button
					type="button"
					data-slot="actionBtn"
					disabled={index === sortable.items.length - 1}
					onclick={() => {
						sortable.moveDown(index);
						items = sortable.items;
					}}
					class={cn(
						'rounded p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-30 sm:p-1 dark:hover:bg-neutral-800 dark:hover:text-neutral-200',
						ui?.actionBtn
					)}
					aria-label="Move item down"
				>
					<Icon name="chevron-down" class="h-3.5 w-3.5" />
				</button>
			</div>
		</div>
	{/each}
</div>
