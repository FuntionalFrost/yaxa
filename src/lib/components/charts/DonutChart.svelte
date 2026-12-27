<script module lang="ts">
	export interface DonutDataItem {
		label: string;
		value: number;
		color?: string;
	}

	export interface DonutChartSlots {
		root?: string;
		chart?: string;
		svg?: string;
		center?: string;
		legend?: string;
		legendItem?: string;
	}

	export interface DonutChartProps {
		data: DonutDataItem[];
		size?: number;
		strokeWidth?: number;
		centerLabel?: string;
		centerValue?: string | number;
		showLegend?: boolean;
		showTooltip?: boolean;
		ui?: DonutChartSlots;
		class?: string;
	}
</script>

<script lang="ts">
	import { cn } from '#lib/utils/cn.js';
	import { useComponentUi, mergeUi } from '#lib/theme/ui-config.js';

	const DEFAULT_COLORS = [
		'var(--color-chart-1, #ff3e00)',
		'var(--color-chart-2, #3b82f6)',
		'var(--color-chart-3, #10b981)',
		'var(--color-chart-4, #f59e0b)',
		'var(--color-chart-5, #8b5cf6)'
	];

	let {
		data = [],
		size = 220,
		strokeWidth = 24,
		centerLabel = 'Total',
		centerValue,
		showLegend = true,
		showTooltip = true,
		ui: localUi,
		class: className = ''
	}: DonutChartProps = $props();

	const getGlobalUi = useComponentUi('donutChart');
	let ui = $derived(mergeUi(getGlobalUi() as DonutChartSlots | undefined, localUi));

	let hoveredIdx = $state<number | null>(null);

	const radius = $derived((size - strokeWidth) / 2);
	const circumference = $derived(2 * Math.PI * radius);

	let totalValue = $derived(data.reduce((acc, item) => acc + item.value, 0));
	let displayValue = $derived(centerValue !== undefined ? centerValue : totalValue);

	let segments = $derived.by(() => {
		let accumulatedPercent = 0;
		return data.map((item, idx) => {
			const percent = totalValue > 0 ? item.value / totalValue : 0;
			const strokeDasharray = `${percent * circumference} ${circumference}`;
			const strokeDashoffset = -accumulatedPercent * circumference;
			accumulatedPercent += percent;

			return {
				item,
				percent,
				color: item.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length],
				strokeDasharray,
				strokeDashoffset
			};
		});
	});
</script>

<div data-slot="root" class={cn('flex flex-col items-center', className, ui?.root)}>
	<div
		data-slot="chart"
		class={cn('relative', ui?.chart)}
		style="width: {size}px; height: {size}px;"
	>
		<svg
			data-slot="svg"
			viewBox="0 0 {size} {size}"
			class={cn('h-full w-full -rotate-90 transform overflow-visible', ui?.svg)}
			role="img"
			aria-label="Interactive Donut Chart"
		>
			<!-- Background Track -->
			<circle
				cx={size / 2}
				cy={size / 2}
				r={radius}
				fill="none"
				class="stroke-neutral-100 dark:stroke-neutral-800"
				stroke-width={strokeWidth}
			/>

			<!-- Segments -->
			{#each segments as seg, idx (seg.item.label)}
				<circle
					role="graphics-symbol"
					aria-label={seg.item.label}
					cx={size / 2}
					cy={size / 2}
					r={radius}
					fill="none"
					stroke={seg.color}
					stroke-width={hoveredIdx === idx ? strokeWidth + 4 : strokeWidth}
					stroke-dasharray={seg.strokeDasharray}
					stroke-dashoffset={seg.strokeDashoffset}
					onmouseenter={() => (hoveredIdx = idx)}
					onmouseleave={() => (hoveredIdx = null)}
					class="cursor-pointer transition-all duration-200 hover:opacity-90"
				/>
			{/each}
		</svg>

		<!-- Center KPI Metric -->
		<div
			data-slot="center"
			class={cn(
				'pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center select-none',
				ui?.center
			)}
		>
			{#if showTooltip && hoveredIdx !== null && segments[hoveredIdx]}
				{const active = $derived(segments[hoveredIdx])}
				<span class="text-xs text-neutral-500 dark:text-neutral-400">
					{active.item.label}
				</span>
				<span class="text-xl font-bold text-neutral-900 dark:text-white">
					{active.item.value}
				</span>
				<span class="text-[10px] text-neutral-400">
					{(active.percent * 100).toFixed(1)}%
				</span>
			{:else}
				{#if centerLabel}
					<span class="text-xs text-neutral-500 dark:text-neutral-400">{centerLabel}</span>
				{/if}
				<span class="text-xl font-bold text-neutral-900 dark:text-white">
					{displayValue}
				</span>
			{/if}
		</div>
	</div>

	<!-- Legend -->
	{#if showLegend && data.length > 0}
		<div
			data-slot="legend"
			class={cn(
				'mt-4 flex flex-wrap justify-center gap-x-3 gap-y-1.5 text-[11px] text-neutral-600 sm:gap-x-4 sm:gap-y-2 sm:text-xs dark:text-neutral-300',
				ui?.legend
			)}
		>
			{#each segments as seg, idx (seg.item.label)}
				<button
					type="button"
					data-slot="legend-item"
					onmouseenter={() => (hoveredIdx = idx)}
					onmouseleave={() => (hoveredIdx = null)}
					class={cn(
						'flex items-center gap-1.5 transition-opacity hover:opacity-80',
						hoveredIdx !== null && hoveredIdx !== idx ? 'opacity-40' : 'opacity-100',
						ui?.legendItem
					)}
				>
					<span class="h-2.5 w-2.5 rounded-full" style="background-color: {seg.color}"></span>
					<span>{seg.item.label}</span>
					<span class="text-neutral-600 dark:text-neutral-400">
						({(seg.percent * 100).toFixed(0)}%)
					</span>
				</button>
			{/each}
		</div>
	{/if}
</div>
