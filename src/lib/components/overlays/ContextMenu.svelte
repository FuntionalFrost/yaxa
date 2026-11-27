<script module lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import type { Snippet } from 'svelte';
	import type { IconSource } from '../elements/Icon.svelte';

	export interface ContextMenuItem {
		id: string;
		label: string;
		icon?: IconSource;
		shortcut?: string;
		disabled?: boolean;
		destructive?: boolean;
		separator?: boolean;
		onSelect?: () => void;
	}

	export interface ContextMenuSlots {
		trigger?: string;
		content?: string;
		item?: string;
		separator?: string;
	}

	export interface ContextMenuProps {
		items?: ContextMenuItem[];
		ui?: ContextMenuSlots;
		class?: string;
		children: Snippet;
		content?: Snippet;
	}
</script>

<script lang="ts">
	import { ContextMenu } from 'bits-ui';
	import Icon from '../elements/Icon.svelte';
	import Kbd from '../elements/Kbd.svelte';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		items = [],
		ui: localUi,
		class: className = '',
		children,
		content
	}: ContextMenuProps = $props();

	const getGlobalUi = useComponentUi('contextMenu');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));
</script>

<ContextMenu.Root>
	<ContextMenu.Trigger data-slot="trigger" class={cn('w-full', ui?.trigger)}>
		{@render children()}
	</ContextMenu.Trigger>

	<ContextMenu.Portal>
		<ContextMenu.Content
			data-slot="content"
			class={cn(
				'z-50 min-w-45 rounded-xl border border-neutral-200/80 bg-white/95 p-1.5 shadow-xl backdrop-blur-md transition-all focus:outline-none dark:border-neutral-800/80 dark:bg-[#18181b]/95',
				className,
				ui?.content
			)}
			sideOffset={5}
		>
			{#if content}
				{@render content()}
			{:else}
				{#each items as item, i (item.id ?? i)}
					{#if item.separator}
						<ContextMenu.Separator
							data-slot="separator"
							class={cn('my-1 h-px bg-neutral-200 dark:bg-neutral-800', ui?.separator)}
						/>
					{:else}
						<ContextMenu.Item
							data-slot="item"
							disabled={item.disabled}
							onSelect={item.onSelect}
							class={cn(
								'group flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium text-neutral-700 transition-colors outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-40 data-highlighted:bg-neutral-100 data-highlighted:text-neutral-900 dark:text-neutral-300 dark:data-highlighted:bg-neutral-800 dark:data-highlighted:text-white',
								item.destructive
									? 'text-red-600 data-highlighted:bg-red-50 dark:text-red-400 dark:data-highlighted:bg-red-950/40'
									: '',
								ui?.item
							)}
						>
							<div class="flex items-center gap-2">
								{#if item.icon}
									<Icon name={item.icon} size="xs" />
								{/if}
								<span>{item.label}</span>
							</div>
							{#if item.shortcut}
								<Kbd value={item.shortcut} size="xs" class="ml-auto" />
							{/if}
						</ContextMenu.Item>
					{/if}
				{/each}
			{/if}
		</ContextMenu.Content>
	</ContextMenu.Portal>
</ContextMenu.Root>
