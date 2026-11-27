<script module lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import type { Snippet } from 'svelte';

	export interface PopoverSlots {
		trigger?: string;
		content?: string;
		arrow?: string;
	}

	export interface PopoverProps {
		open?: boolean;
		arrow?: boolean;
		unstyled?: boolean;
		trigger?: Snippet;
		children?: Snippet;
		ui?: PopoverSlots;
		class?: string;
	}
</script>

<script lang="ts">
	import { Popover } from 'bits-ui';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		open = $bindable(false),
		arrow = true,
		unstyled = false,
		trigger,
		children,
		ui: localUi,
		class: className = ''
	}: PopoverProps = $props();

	const getGlobalUi = useComponentUi('popover');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));
</script>

<Popover.Root bind:open>
	{#if trigger}
		<Popover.Trigger data-slot="trigger" class={cn('inline-flex', ui?.trigger)}>
			{@render trigger()}
		</Popover.Trigger>
	{/if}

	<Popover.Portal>
		<Popover.Content
			collisionPadding={8}
			data-slot="content"
			class={unstyled
				? cn(className, ui?.content)
				: cn(
						'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 z-50 max-w-[calc(100vw-1rem)] rounded-xl border border-neutral-200 bg-white p-4 shadow-xl duration-150 outline-none dark:border-neutral-800 dark:bg-neutral-900',
						className,
						ui?.content
					)}
			sideOffset={8}
		>
			{#if children}
				{@render children()}
			{/if}
			{#if arrow && !unstyled}
				<Popover.Arrow
					data-slot="arrow"
					class={cn('fill-neutral-200 dark:fill-neutral-800', ui?.arrow)}
				/>
			{/if}
		</Popover.Content>
	</Popover.Portal>
</Popover.Root>
