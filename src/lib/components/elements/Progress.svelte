<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';

	export const progressVariants = tv({
		base: 'relative w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800',
		variants: {
			size: {
				xs: 'h-1',
				sm: 'h-1.5',
				md: 'h-2.5',
				lg: 'h-4'
			},
			color: {
				primary: '[&>div]:bg-primary-600',
				success: '[&>div]:bg-emerald-600',
				warning: '[&>div]:bg-amber-600',
				error: '[&>div]:bg-rose-600'
			}
		},
		defaultVariants: {
			size: 'md',
			color: 'primary'
		}
	});

	export interface ProgressSlots {
		root?: string;
		indicator?: string;
	}

	export type ProgressProps = VariantProps<typeof progressVariants> & {
		value?: number;
		max?: number;
		ariaLabel?: string;
		ui?: ProgressSlots;
		class?: string;
	};
</script>

<script lang="ts">
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		value,
		max = 100,
		ariaLabel = 'Progress',
		size = 'md',
		color = 'primary',
		ui: localUi,
		class: className = ''
	}: ProgressProps = $props();

	const getGlobalUi = useComponentUi('progress');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let percentage = $derived.by(() => {
		if (value === undefined) return undefined;
		return Math.min(100, Math.max(0, (value / max) * 100));
	});
</script>

<div
	data-slot="root"
	class={cn(progressVariants({ size, color, class: className }), ui?.root)}
	style="--yaxa-progress: {percentage ?? 0}%;"
	role="progressbar"
	aria-label={ariaLabel}
	aria-valuenow={value}
	aria-valuemin={0}
	aria-valuemax={max}
>
	{#if percentage !== undefined}
		<div
			data-slot="indicator"
			class={cn(
				'yaxa-progress-bar h-full rounded-full transition-[width] duration-300 ease-in-out',
				ui?.indicator
			)}
		></div>
	{:else}
		<div
			data-slot="indicator"
			class={cn('h-full w-1/3 animate-pulse rounded-full', ui?.indicator)}
		></div>
	{/if}
</div>

<style>
	.yaxa-progress-bar {
		width: var(--yaxa-progress, 0%);
		will-change: width;
	}
</style>
