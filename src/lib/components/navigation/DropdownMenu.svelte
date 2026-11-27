<script module lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import type { Snippet } from 'svelte';
	import type { IconSource } from '../elements/Icon.svelte';

	export interface MenuItem {
		id: string;
		label: string;
		icon?: IconSource;
		shortcut?: string;
		disabled?: boolean;
		separator?: boolean;
		destructive?: boolean;
		onSelect?: () => void;
	}

	export interface DropdownMenuSlots {
		trigger?: string;
		content?: string;
		item?: string;
		separator?: string;
	}

	export interface DropdownMenuProps {
		items: MenuItem[];
		trigger?: Snippet;
		ui?: DropdownMenuSlots;
		class?: string;
	}
</script>

<script lang="ts">
	import { DropdownMenu } from 'bits-ui';
	import Icon from '../elements/Icon.svelte';
	import Kbd from '../elements/Kbd.svelte';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let { items, trigger, ui: localUi, class: className = '' }: DropdownMenuProps = $props();

	const getGlobalUi = useComponentUi('dropdownMenu');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger data-slot="trigger" class={cn('inline-flex', ui?.trigger)}>
		{#if trigger}
			{@render trigger()}
		{:else}
			<span
				class="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-800 shadow-xs hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
			>
				Options
				<Icon name="chevron-down" size="xs" />
			</span>
		{/if}
	</DropdownMenu.Trigger>

	<DropdownMenu.Portal>
		<DropdownMenu.Content
			data-slot="content"
			class={cn(
				'animate-in fade-in-0 zoom-in-95 z-50 min-w-48 overflow-hidden rounded-xl border border-neutral-200 bg-white p-1.5 text-neutral-900 shadow-xl dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100',
				className,
				ui?.content
			)}
			sideOffset={6}
		>
			{#each items as item, i (item.id ?? i)}
				{#if item.separator}
					<DropdownMenu.Separator
						data-slot="separator"
						class={cn('-mx-1 my-1 h-px bg-neutral-200 dark:bg-neutral-800', ui?.separator)}
					/>
				{:else}
					<DropdownMenu.Item
						data-slot="item"
						disabled={item.disabled}
						onSelect={item.onSelect}
						class={cn(
							'flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-neutral-100 data-highlighted:text-neutral-900 dark:data-highlighted:bg-neutral-800 dark:data-highlighted:text-neutral-100',
							item.destructive
								? 'text-rose-600 data-highlighted:bg-rose-50 dark:text-rose-400 dark:data-highlighted:bg-rose-950/50'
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
							<Kbd value={item.shortcut} size="xs" />
						{/if}
					</DropdownMenu.Item>
				{/if}
			{/each}
		</DropdownMenu.Content>
	</DropdownMenu.Portal>
</DropdownMenu.Root>
