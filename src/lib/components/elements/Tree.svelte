<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { IconSource } from './Icon.svelte';

	export interface TreeNode {
		id: string;
		label: string;
		icon?: IconSource;
		children?: TreeNode[];
		disabled?: boolean;
		data?: Record<string, unknown>;
	}

	export const treeVariants = tv({
		base: 'w-full select-none font-sans text-xs',
		variants: {
			size: {
				sm: 'text-xs',
				md: 'text-sm'
			}
		},
		defaultVariants: {
			size: 'sm'
		}
	});

	export interface TreeSlots {
		root?: string;
		list?: string;
		item?: string;
		trigger?: string;
		chevron?: string;
		icon?: string;
		label?: string;
		empty?: string;
	}

	export type TreeProps = VariantProps<typeof treeVariants> & {
		items?: TreeNode[];
		selectedId?: string;
		expandedIds?: string[];
		onselect?: (node: TreeNode) => void;
		ontoggle?: (node: TreeNode, expanded: boolean) => void;
		ui?: TreeSlots;
		class?: string;
	};
</script>

<script lang="ts">
	import Icon from './Icon.svelte';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		items = [],
		selectedId = $bindable(''),
		expandedIds = $bindable([]),
		size = 'sm',
		onselect,
		ontoggle,
		ui: localUi,
		class: className = ''
	}: TreeProps = $props();

	const getGlobalUi = useComponentUi('tree');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	function isExpanded(id: string): boolean {
		return expandedIds.includes(id);
	}

	function isSelected(id: string): boolean {
		return selectedId === id;
	}

	function toggleNode(node: TreeNode, e?: MouseEvent) {
		e?.stopPropagation();
		if (node.disabled || !node.children || node.children.length === 0) return;

		const currentlyExpanded = isExpanded(node.id);
		if (currentlyExpanded) {
			expandedIds = expandedIds.filter((id) => id !== node.id);
		} else {
			expandedIds = [...expandedIds, node.id];
		}
		ontoggle?.(node, !currentlyExpanded);
	}

	function selectNode(node: TreeNode, e?: MouseEvent) {
		e?.stopPropagation();
		if (node.disabled) return;
		selectedId = node.id;
		onselect?.(node);
		if (node.children && node.children.length > 0) {
			toggleNode(node, e);
		}
	}
</script>

{#snippet renderTree(nodes: TreeNode[], depth: number)}
	<ul
		data-slot="list"
		role={depth === 0 ? 'tree' : 'group'}
		class={cn(
			'space-y-0.5',
			depth > 0 ? 'ml-4 border-l border-neutral-200 pl-2 dark:border-neutral-800' : '',
			ui?.list
		)}
	>
		{#each nodes as node (node.id)}
			{const hasChildren = $derived(Boolean(node.children && node.children.length > 0))}
			{const expanded = $derived(isExpanded(node.id))}
			{const selected = $derived(isSelected(node.id))}

			<li
				data-slot="item"
				role="treeitem"
				aria-expanded={hasChildren ? expanded : undefined}
				aria-selected={selected}
				class={cn('relative', ui?.item)}
			>
				<button
					type="button"
					data-slot="trigger"
					disabled={node.disabled}
					onclick={(e) => selectNode(node, e)}
					class={cn(
						'flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left transition-colors',
						selected
							? 'bg-primary-50 font-semibold text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
							: 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800/60',
						node.disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer',
						ui?.trigger
					)}
				>
					<!-- Expand / Collapse chevron for parents -->
					{#if hasChildren}
						<span
							data-slot="chevron"
							aria-hidden="true"
							class={cn(
								'flex h-4 w-4 shrink-0 items-center justify-center text-neutral-500 dark:text-neutral-400',
								ui?.chevron
							)}
						>
							<Icon
								name="chevron-right"
								size="xs"
								class="transition-transform duration-150 {expanded ? 'rotate-90' : ''}"
							/>
						</span>
					{:else}
						<span class="w-4 shrink-0"></span>
					{/if}

					<!-- Node Icon -->
					{#if node.icon}
						<Icon
							data-slot="icon"
							name={node.icon}
							size="xs"
							class={cn('shrink-0 text-neutral-400', ui?.icon)}
						/>
					{:else if hasChildren}
						<Icon
							data-slot="icon"
							name="folder"
							size="xs"
							class={cn('shrink-0 text-amber-500 dark:text-amber-400', ui?.icon)}
						/>
					{:else}
						<Icon
							data-slot="icon"
							name="document"
							size="xs"
							class={cn('shrink-0 text-neutral-400', ui?.icon)}
						/>
					{/if}

					<!-- Node Label -->
					<span data-slot="label" class={cn('truncate', ui?.label)}>{node.label}</span>
				</button>

				<!-- Nested Children -->
				{#if hasChildren && expanded}
					<div class="mt-0.5">
						{@render renderTree(node.children!, depth + 1)}
					</div>
				{/if}
			</li>
		{/each}
	</ul>
{/snippet}

<div data-slot="root" class={cn(treeVariants({ size, class: className }), ui?.root)}>
	{#if items.length > 0}
		{@render renderTree(items, 0)}
	{:else}
		<div
			data-slot="empty"
			class={cn('py-4 text-center text-xs text-neutral-400 dark:text-neutral-500', ui?.empty)}
		>
			No tree items available.
		</div>
	{/if}
</div>
