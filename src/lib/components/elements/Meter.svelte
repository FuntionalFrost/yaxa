<script module lang="ts">
	export interface MeterSlots {
		root?: string;
		header?: string;
		label?: string;
		value?: string;
		track?: string;
		indicator?: string;
	}

	export interface MeterProps {
		value: number;
		min?: number;
		max?: number;
		label?: string;
		valueLabel?: string;
		ariaLabel?: string;
		color?: 'primary' | 'success' | 'warning' | 'error' | 'neutral';
		size?: 'xs' | 'sm' | 'md' | 'lg';
		showValue?: boolean;
		ui?: MeterSlots;
		class?: string;
	}
</script>

<script lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	let {
		value,
		min = 0,
		max = 100,
		label,
		valueLabel,
		ariaLabel,
		color = 'primary',
		size = 'md',
		showValue = true,
		ui: localUi,
		class: className = ''
	}: MeterProps = $props();

	const getGlobalUi = useComponentUi('meter');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	let percentage = $derived(
		Math.min(100, Math.max(0, Math.round(((value - min) / (max - min)) * 100)))
	);

	let formattedValue = $derived(valueLabel || `${percentage}%`);

	let heightClass = $derived.by(() => {
		switch (size) {
			case 'xs':
				return 'h-1';
			case 'sm':
				return 'h-1.5';
			case 'lg':
				return 'h-3.5';
			case 'md':
			default:
				return 'h-2.5';
		}
	});

	let colorClass = $derived.by(() => {
		switch (color) {
			case 'success':
				return 'bg-emerald-500';
			case 'warning':
				return 'bg-amber-500';
			case 'error':
				return 'bg-red-500';
			case 'neutral':
				return 'bg-neutral-600';
			case 'primary':
			default:
				return 'bg-primary-600';
		}
	});
</script>

<div data-slot="root" class={cn('w-full space-y-1.5', className, ui?.root)}>
	{#if label || showValue}
		<div data-slot="header" class={cn('flex items-center justify-between text-sm', ui?.header)}>
			{#if label}
				<span
					data-slot="label"
					class={cn('font-medium text-neutral-700 dark:text-neutral-300', ui?.label)}
				>
					{label}
				</span>
			{/if}
			{#if showValue}
				<span
					data-slot="value"
					class={cn('font-mono text-neutral-500 dark:text-neutral-400', ui?.value)}
				>
					{formattedValue}
				</span>
			{/if}
		</div>
	{/if}

	<div
		data-slot="track"
		class={cn(
			'relative w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800',
			heightClass,
			ui?.track
		)}
		role="meter"
		aria-label={ariaLabel || label || 'Meter'}
		aria-valuenow={value}
		aria-valuemin={min}
		aria-valuemax={max}
	>
		<div
			data-slot="indicator"
			class={cn(
				'h-full rounded-full transition-all duration-500 ease-out',
				colorClass,
				ui?.indicator
			)}
			style="width: {percentage}%;"
		></div>
	</div>
</div>
