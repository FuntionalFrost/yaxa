<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { Snippet } from 'svelte';

	export const kbdVariants = tv({
		base: 'inline-flex items-center justify-center font-mono font-medium rounded border border-neutral-300 bg-neutral-100 text-neutral-700 shadow-xs dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 select-none',
		variants: {
			size: {
				xs: 'h-4 min-w-[16px] px-1 text-[10px]',
				sm: 'h-5 min-w-[20px] px-1.5 text-xs',
				md: 'h-6 min-w-[24px] px-2 text-xs',
				lg: 'h-7 min-w-[28px] px-2.5 text-sm'
			}
		},
		defaultVariants: {
			size: 'sm'
		}
	});

	export interface KbdSlots {
		root?: string;
		key?: string;
	}

	export type KbdProps = VariantProps<typeof kbdVariants> & {
		value?: string;
		keys?: string[];
		combo?: string[] | string;
		ui?: KbdSlots;
		class?: string;
		children?: Snippet;
	};

	const KEY_MAP: Record<string, { mac: string; default: string }> = {
		meta: { mac: '⌘', default: 'Ctrl' },
		cmd: { mac: '⌘', default: 'Ctrl' },
		command: { mac: '⌘', default: 'Ctrl' },
		ctrl: { mac: '⌃', default: 'Ctrl' },
		control: { mac: '⌃', default: 'Ctrl' },
		alt: { mac: '⌥', default: 'Alt' },
		option: { mac: '⌥', default: 'Alt' },
		shift: { mac: '⇧', default: 'Shift' },
		enter: { mac: '↵', default: 'Enter' },
		return: { mac: '↵', default: 'Enter' },
		backspace: { mac: '⌫', default: 'Backspace' },
		delete: { mac: '⌦', default: 'Del' },
		tab: { mac: '⇥', default: 'Tab' },
		esc: { mac: 'Esc', default: 'Esc' },
		escape: { mac: 'Esc', default: 'Esc' },
		up: { mac: '↑', default: '↑' },
		down: { mac: '↓', default: '↓' },
		left: { mac: '←', default: '←' },
		right: { mac: '→', default: '→' }
	};

	export function formatKbdKey(key: string, isApple: boolean): string {
		const k = key.trim().toLowerCase();
		if (KEY_MAP[k]) {
			return isApple ? KEY_MAP[k].mac : KEY_MAP[k].default;
		}
		return key.toUpperCase();
	}
</script>

<script lang="ts">
	import { browser } from '$app/env';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		value,
		keys,
		combo,
		size = 'sm',
		ui: localUi,
		class: className = '',
		children
	}: KbdProps = $props();

	const getGlobalUi = useComponentUi('kbd');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	function checkApplePlatform(): boolean {
		if (!browser) return false;
		const nav = window.navigator as { userAgentData?: { platform?: string }; platform?: string };
		const platform = nav.userAgentData?.platform || nav.platform || window.navigator.userAgent;
		return /Mac|iPhone|iPad|iPod/i.test(platform);
	}

	let isApple = $derived.by(() => checkApplePlatform());

	let resolvedKeys = $derived.by(() => {
		if (keys && keys.length > 0) return keys;
		if (Array.isArray(combo)) return combo;
		if (typeof combo === 'string') return combo.split('+').map((s) => s.trim());
		return [];
	});
</script>

{#if resolvedKeys.length > 0}
	<span data-slot="root" class={cn('inline-flex items-center gap-1', className, ui?.root)}>
		{#each resolvedKeys as k, i (i)}
			<kbd data-slot="key" class={cn(kbdVariants({ size }), ui?.key)}>
				{formatKbdKey(k, isApple)}
			</kbd>
		{/each}
	</span>
{:else}
	<kbd data-slot="root" class={cn(kbdVariants({ size, class: className }), ui?.root, ui?.key)}>
		{#if value}
			{KEY_MAP[value.trim().toLowerCase()] ? formatKbdKey(value, isApple) : value}
		{:else if children}
			{@render children()}
		{/if}
	</kbd>
{/if}
