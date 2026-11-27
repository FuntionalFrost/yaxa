<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';

	export const copyButtonVariants = tv({
		slots: {
			root: 'inline-flex shrink-0 items-center justify-center gap-1.5 font-medium select-none transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--yaxa-ring)] disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98] motion-reduce:transition-none',
			icon: 'shrink-0 transition-transform duration-150',
			label: 'truncate'
		},
		variants: {
			variant: {
				solid: { root: 'shadow-xs text-white' },
				outline: { root: 'border bg-transparent shadow-2xs' },
				soft: { root: '' },
				subtle: { root: 'border' },
				ghost: { root: 'bg-transparent' }
			},
			color: {
				neutral: {},
				primary: {},
				success: {}
			},
			size: {
				xs: { root: 'h-6 px-2 text-xs rounded-md', icon: 'h-3.5 w-3.5' },
				sm: { root: 'h-8 px-2.5 text-xs rounded-md', icon: 'h-4 w-4' },
				md: { root: 'h-9 px-3 text-sm rounded-lg', icon: 'h-4 w-4' },
				lg: { root: 'h-10 px-4 text-sm rounded-lg', icon: 'h-5 w-5' }
			},
			square: {
				true: { root: 'px-0 aspect-square' },
				false: {}
			}
		},
		compoundVariants: [
			{
				variant: 'solid',
				color: 'neutral',
				class: {
					root: 'bg-neutral-900 text-neutral-50 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200'
				}
			},
			{
				variant: 'solid',
				color: 'primary',
				class: { root: 'bg-primary-600 text-white hover:bg-primary-500' }
			},
			{
				variant: 'solid',
				color: 'success',
				class: { root: 'bg-emerald-600 text-white hover:bg-emerald-500' }
			},
			{
				variant: 'outline',
				color: 'neutral',
				class: {
					root: 'border-neutral-300 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800'
				}
			},
			{
				variant: 'outline',
				color: 'primary',
				class: {
					root: 'border-primary-500 text-primary-600 hover:bg-primary-50 dark:text-primary-400 dark:hover:bg-primary-950/40'
				}
			},
			{
				variant: 'outline',
				color: 'success',
				class: {
					root: 'border-emerald-500 text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40'
				}
			},
			{
				variant: 'soft',
				color: 'neutral',
				class: {
					root: 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700'
				}
			},
			{
				variant: 'soft',
				color: 'primary',
				class: {
					root: 'bg-primary-50 text-primary-700 hover:bg-primary-100 dark:bg-primary-950/50 dark:text-primary-300 dark:hover:bg-primary-900/60'
				}
			},
			{
				variant: 'soft',
				color: 'success',
				class: {
					root: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
				}
			},
			{
				variant: 'subtle',
				color: 'neutral',
				class: {
					root: 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800'
				}
			},
			{
				variant: 'subtle',
				color: 'primary',
				class: {
					root: 'border-primary-200 bg-primary-50/70 text-primary-700 hover:bg-primary-100/70 dark:border-primary-800/60 dark:bg-primary-950/40 dark:text-primary-300'
				}
			},
			{
				variant: 'subtle',
				color: 'success',
				class: {
					root: 'border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100/70 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
				}
			},
			{
				variant: 'ghost',
				color: 'neutral',
				class: {
					root: 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800'
				}
			},
			{
				variant: 'ghost',
				color: 'primary',
				class: {
					root: 'text-primary-600 hover:bg-primary-50 dark:text-primary-400 dark:hover:bg-primary-950/40'
				}
			},
			{
				variant: 'ghost',
				color: 'success',
				class: {
					root: 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40'
				}
			}
		],
		defaultVariants: {
			variant: 'outline',
			color: 'neutral',
			size: 'sm',
			square: false
		}
	});

	export type CopyButtonVariants = VariantProps<typeof copyButtonVariants>;
	export type CopyButtonSlots = keyof typeof copyButtonVariants.slots;

	export interface CopyButtonProps {
		/** Text value copied to clipboard on click */
		value: string;
		/** Bindable copied confirmation state */
		copied?: boolean;
		/** Milliseconds before resetting copied feedback state */
		timeout?: number;
		/** Optional visible button label (renders icon-only button when omitted) */
		label?: string;
		/** Optional visible label shown while in copied state */
		copiedLabel?: string;
		/** Accessible label for screen readers */
		ariaLabel?: string;
		/** Disable interaction */
		disabled?: boolean;
		/** Callback fired with copied value */
		oncopy?: (value: string) => void;
		/** Style variant */
		variant?: CopyButtonVariants['variant'];
		/** Color palette */
		color?: CopyButtonVariants['color'];
		/** Control size */
		size?: CopyButtonVariants['size'];
		/** Granular slot class overrides */
		ui?: Partial<Record<CopyButtonSlots, string>>;
		/** Additional root classes */
		class?: string;
	}
</script>

<script lang="ts">
	import { onDestroy } from 'svelte';
	import Icon from './Icon.svelte';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		value,
		copied = $bindable(false),
		timeout = 2000,
		label,
		copiedLabel,
		ariaLabel = 'Copy to clipboard',
		disabled = false,
		oncopy,
		variant = 'outline',
		color = 'neutral',
		size = 'sm',
		ui: localUi,
		class: className = ''
	}: CopyButtonProps = $props();

	const getGlobalUi = useComponentUi('copyButton');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let resetTimer: ReturnType<typeof setTimeout> | null = null;

	let styles = $derived(copyButtonVariants({ variant, color, size, square: !label }));
	let displayLabel = $derived(copied ? copiedLabel || 'Copied' : label);
	let effectiveAriaLabel = $derived(
		copied ? copiedLabel || 'Copied to clipboard' : ariaLabel || label || 'Copy to clipboard'
	);

	async function handleCopy() {
		if (disabled) return;
		try {
			await navigator?.clipboard?.writeText?.(value);
		} catch {
			// Ignore clipboard permission errors in non-HTTPS or headless environments
		}

		copied = true;
		oncopy?.(value);

		if (resetTimer) {
			clearTimeout(resetTimer);
		}
		resetTimer = setTimeout(() => {
			copied = false;
			resetTimer = null;
		}, timeout);
	}

	onDestroy(() => {
		if (resetTimer) {
			clearTimeout(resetTimer);
		}
	});
</script>

<button
	type="button"
	data-slot="root"
	data-copied={copied ? 'true' : 'false'}
	{disabled}
	aria-label={effectiveAriaLabel}
	onclick={handleCopy}
	class={cn(styles.root(), className, ui?.root)}
>
	<Icon
		name={copied ? 'check' : 'copy'}
		data-slot="icon"
		class={cn(
			styles.icon(),
			copied && variant !== 'solid' ? 'text-emerald-600 dark:text-emerald-400' : '',
			ui?.icon
		)}
	/>
	{#if label}
		<span data-slot="label" class={cn(styles.label(), ui?.label)}>{displayLabel}</span>
	{/if}
</button>
