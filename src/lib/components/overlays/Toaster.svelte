<script module lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import type { ToastPosition } from '#lib/composables/useToast.svelte.js';

	export interface ToasterSlots {
		root?: string;
		item?: string;
	}

	export interface ToasterProps {
		position?: ToastPosition;
		maxToasts?: number;
		richColors?: boolean;
		duration?: number;
		closeButton?: boolean;
		expand?: boolean;
		ui?: ToasterSlots;
		class?: string;
	}
</script>

<script lang="ts">
	import { toast } from '#lib/composables/useToast.svelte.js';
	import Toast from './Toast.svelte';
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		position = 'top-right',
		maxToasts = 5,
		closeButton = true,
		ui: localUi,
		class: className = '',
		...restProps
	}: ToasterProps = $props();

	const getGlobalUi = useComponentUi('toaster');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let positionClasses = $derived.by(() => {
		switch (position) {
			case 'top-left':
				return 'top-4 inset-x-4 sm:right-auto sm:left-4 items-center sm:items-start';
			case 'top-center':
				return 'top-4 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 items-center';
			case 'bottom-right':
				return 'bottom-4 inset-x-4 sm:left-auto sm:right-4 items-center sm:items-end';
			case 'bottom-left':
				return 'bottom-4 inset-x-4 sm:right-auto sm:left-4 items-center sm:items-start';
			case 'bottom-center':
				return 'bottom-4 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 items-center';
			case 'top-right':
			default:
				return 'top-4 inset-x-4 sm:left-auto sm:right-4 items-center sm:items-end';
		}
	});

	let yOffset = $derived(position.startsWith('top') ? -16 : 16);

	let visibleToasts = $derived.by(() => {
		const list = toast.toasts;
		if (list.length <= maxToasts) return list;
		return list.slice(list.length - maxToasts);
	});
</script>

{#if visibleToasts.length > 0}
	<div
		data-slot="root"
		class={cn(
			'yaxa-toaster pointer-events-none fixed z-[9999] flex max-w-md flex-col gap-2.5 sm:w-full',
			positionClasses,
			className,
			ui?.root
		)}
		aria-label="Notifications"
		data-rich-colors={restProps.richColors ?? true}
		data-expand={restProps.expand ?? false}
	>
		{#each visibleToasts as item (item.id)}
			<div
				data-slot="item"
				transition:fly={{ y: yOffset, duration: 250, easing: cubicOut }}
				class={cn('pointer-events-auto w-full max-w-sm', ui?.item)}
			>
				<Toast {item} closable={closeButton} />
			</div>
		{/each}
	</div>
{/if}
