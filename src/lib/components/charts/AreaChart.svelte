<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';
	import type { ChartDataPoint } from './LineChart.svelte';

	export interface AreaSeries {
		key: string;
		label?: string;
		color?: string;
		strokeWidth?: number;
		fillOpacity?: number;
		dashed?: boolean;
	}

	export const areaChartVariants = tv({
		slots: {
			root: 'relative w-full overflow-hidden',
			svg: 'h-auto w-full overflow-visible',
			tooltip:
				'pointer-events-none absolute top-2 rounded-xl border border-neutral-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-xs transition-all dark:border-neutral-800 dark:bg-neutral-900/95',
			legend:
				'mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-neutral-600 dark:text-neutral-300'
		}
	});

	export type AreaChartVariants = VariantProps<typeof areaChartVariants>;
	export type AreaChartSlots = keyof typeof areaChartVariants.slots;

	export interface AreaChartProps {
		data: ChartDataPoint[];
		series: AreaSeries[];
		stacked?: boolean;
		curve?: 'smooth' | 'linear';
		height?: number;
		showGrid?: boolean;
		showDots?: boolean;
		showTooltip?: boolean;
		showLegend?: boolean;
		yAxisFormat?: (val: number) => string;
		xAxisFormat?: (label: string) => string;
		ui?: Partial<Record<AreaChartSlots, string>>;
		class?: string;
	}
</script>

<script lang="ts">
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
		series = [],
		stacked = false,
		curve = 'smooth',
		height = 280,
		showGrid = true,
		showDots = false,
		showTooltip = true,
		showLegend = true,
		yAxisFormat = (v) => String(v),
		xAxisFormat = (l) => l,
		ui: localUi,
		class: className = ''
	}: AreaChartProps = $props();

	const getGlobalUi = useComponentUi('areaChart');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const chartId = $props.id();
	const slots = areaChartVariants();
	let hoveredIdx = $state<number | null>(null);

	const padding = { top: 20, right: 20, bottom: 30, left: 48 };
	const width = 600;
	const innerWidth = width - padding.left - padding.right;
	const innerHeight = $derived(height - padding.top - padding.bottom);

	const yMin = $derived.by(() => {
		if (data.length === 0 || stacked) return 0;
		let min = Infinity;
		for (const d of data) {
			for (const s of series) {
				const val = Number(d[s.key] ?? 0);
				if (val < min) min = val;
			}
		}
		return min > 0 ? 0 : min;
	});

	const yMax = $derived.by(() => {
		if (data.length === 0) return 100;
		let max = -Infinity;
		for (const d of data) {
			if (stacked) {
				const sum = series.reduce((acc, s) => acc + Math.max(0, Number(d[s.key] ?? 0)), 0);
				if (sum > max) max = sum;
			} else {
				for (const s of series) {
					const val = Number(d[s.key] ?? 0);
					if (val > max) max = val;
				}
			}
		}
		return max <= 0 || max === -Infinity ? 100 : Math.ceil(max * 1.1) || 10;
	});

	const yTicks = $derived.by(() => {
		const step = (yMax - yMin) / 4;
		return Array.from({ length: 5 }, (_, i) => yMin + step * i);
	});

	function getX(idx: number): number {
		if (data.length <= 1) return padding.left + innerWidth / 2;
		return padding.left + (idx / (data.length - 1)) * innerWidth;
	}

	function getY(val: number): number {
		const normalized = (val - yMin) / (yMax - yMin || 1);
		return padding.top + innerHeight - normalized * innerHeight;
	}

	function buildSmoothSegments(
		points: { x: number; y: number }[],
		prefix: 'M' | 'L' = 'M'
	): string {
		if (points.length === 0) return '';
		if (points.length === 1) return `${prefix} ${points[0].x} ${points[0].y}`;

		let d = `${prefix} ${points[0].x} ${points[0].y}`;
		for (let i = 0; i < points.length - 1; i++) {
			const p0 = points[i === 0 ? 0 : i - 1];
			const p1 = points[i];
			const p2 = points[i + 1];
			const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

			const cp1x = p1.x + (p2.x - p0.x) / 6;
			const cp1y = p1.y + (p2.y - p0.y) / 6;
			const cp2x = p2.x - (p3.x - p1.x) / 6;
			const cp2y = p2.y - (p3.y - p1.y) / 6;

			d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
		}
		return d;
	}

	function buildPath(points: { x: number; y: number }[], prefix: 'M' | 'L' = 'M'): string {
		if (curve === 'smooth') return buildSmoothSegments(points, prefix);
		return points
			.reduce((acc, p, i) => `${acc} ${i === 0 ? prefix : 'L'} ${p.x} ${p.y}`, '')
			.trim();
	}

	const seriesPaths = $derived.by(() => {
		const runningTotals = new Array<number>(data.length).fill(0);
		const baselineY = getY(yMin);

		return series.map((s, sIdx) => {
			const color = s.color || DEFAULT_COLORS[sIdx % DEFAULT_COLORS.length];
			const basePoints: { x: number; y: number }[] = [];
			const topPoints: { x: number; y: number; value: number }[] = [];

			data.forEach((d, i) => {
				const raw = Number(d[s.key] ?? 0);
				const prevSum = runningTotals[i];
				const val = stacked ? prevSum + Math.max(0, raw) : raw;
				if (stacked) {
					runningTotals[i] = val;
				}
				const x = getX(i);
				basePoints.push({ x, y: stacked ? getY(prevSum) : baselineY });
				topPoints.push({ x, y: getY(val), value: raw });
			});

			const linePath = buildPath(topPoints, 'M');
			let areaPath = '';
			if (topPoints.length > 0) {
				if (stacked) {
					const reversedBase = [...basePoints].reverse();
					areaPath = `${linePath} ${buildPath(reversedBase, 'L')} Z`;
				} else {
					const firstX = topPoints[0].x;
					const lastX = topPoints[topPoints.length - 1].x;
					areaPath = `${linePath} L ${lastX} ${baselineY} L ${firstX} ${baselineY} Z`;
				}
			}

			return {
				series: s,
				color,
				points: topPoints,
				linePath,
				areaPath
			};
		});
	});

	function updateClosestFromClientX(svg: SVGSVGElement, rawClientX: number) {
		const rect = svg.getBoundingClientRect();
		const svgX = ((rawClientX - rect.left) / (rect.width || 1)) * width;

		if (data.length <= 1) {
			hoveredIdx = 0;
			return;
		}

		let closestIdx = 0;
		let closestDist = Infinity;
		data.forEach((_, i) => {
			const dist = Math.abs(getX(i) - svgX);
			if (dist < closestDist) {
				closestDist = dist;
				closestIdx = i;
			}
		});
		hoveredIdx = closestIdx;
	}
</script>

<div data-slot="root" class={cn(slots.root({ class: ui?.root }), className)}>
	<svg
		data-slot="svg"
		viewBox="0 0 {width} {height}"
		class={slots.svg({ class: ui?.svg })}
		onmousemove={(e) => updateClosestFromClientX(e.currentTarget as SVGSVGElement, e.clientX)}
		onmouseleave={() => (hoveredIdx = null)}
		ontouchstart={(e) => {
			if (e.touches[0])
				updateClosestFromClientX(e.currentTarget as SVGSVGElement, e.touches[0].clientX);
		}}
		ontouchmove={(e) => {
			if (e.touches[0])
				updateClosestFromClientX(e.currentTarget as SVGSVGElement, e.touches[0].clientX);
		}}
		role="img"
		aria-label="Interactive Area Chart"
	>
		<defs>
			{#each seriesPaths as sp, idx (`${sp.series.key}-${idx}`)}
				{const opacity = $derived(sp.series.fillOpacity ?? 0.35)}
				<linearGradient id="{chartId}-grad-{idx}" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stop-color={sp.color} stop-opacity={opacity} />
					<stop offset="100%" stop-color={sp.color} stop-opacity="0.03" />
				</linearGradient>
			{/each}
		</defs>

		{#if showGrid}
			<g class="stroke-neutral-200/70 dark:stroke-neutral-800/70" stroke-dasharray="3 3">
				{#each yTicks as tick, i (i)}
					{const y = $derived(getY(tick))}
					<line x1={padding.left} y1={y} x2={width - padding.right} y2={y} />
				{/each}
			</g>
		{/if}

		<g class="fill-neutral-400 text-[10px] select-none dark:fill-neutral-500">
			{#each yTicks as tick, i (i)}
				{const y = $derived(getY(tick))}
				<text x={padding.left - 8} y={y + 3} text-anchor="end">
					{yAxisFormat(Math.round(tick))}
				</text>
			{/each}
		</g>

		<g class="fill-neutral-400 text-[10px] select-none dark:fill-neutral-500">
			{#each data as d, i (i)}
				{#if data.length <= 8 || i % Math.ceil(data.length / 6) === 0 || i === data.length - 1}
					{const x = $derived(getX(i))}
					<text {x} y={height - 8} text-anchor="middle">
						{xAxisFormat(d.label)}
					</text>
				{/if}
			{/each}
		</g>

		{#each seriesPaths as sp, idx (`${sp.series.key}-${idx}`)}
			{#if sp.areaPath}
				<path data-slot="area" d={sp.areaPath} fill="url(#{chartId}-grad-{idx})" />
			{/if}
			{#if sp.linePath}
				<path
					data-slot="line"
					d={sp.linePath}
					fill="none"
					stroke={sp.color}
					stroke-width={sp.series.strokeWidth || 2}
					stroke-dasharray={sp.series.dashed ? '4 4' : undefined}
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			{/if}
		{/each}

		{#if showDots}
			{#each seriesPaths as sp, idx (`${sp.series.key}-${idx}`)}
				{#each sp.points as pt, ptIdx (ptIdx)}
					<circle cx={pt.x} cy={pt.y} r="3" fill="white" stroke={sp.color} stroke-width="2" />
				{/each}
			{/each}
		{/if}

		{#if hoveredIdx !== null && showTooltip}
			{const hX = $derived(getX(hoveredIdx))}
			<line
				x1={hX}
				y1={padding.top}
				x2={hX}
				y2={padding.top + innerHeight}
				class="stroke-neutral-400/80 dark:stroke-neutral-500/80"
				stroke-width="1.5"
				stroke-dasharray="2 2"
			/>
			{#each seriesPaths as sp, idx (`${sp.series.key}-${idx}`)}
				{const pt = $derived(sp.points[hoveredIdx])}
				{#if pt}
					<circle cx={pt.x} cy={pt.y} r="4.5" fill={sp.color} stroke="white" stroke-width="2" />
				{/if}
			{/each}
		{/if}
	</svg>

	{#if hoveredIdx !== null && showTooltip && data[hoveredIdx]}
		{const activeItem = $derived(data[hoveredIdx])}
		<div
			data-slot="tooltip"
			class={slots.tooltip({ class: ui?.tooltip })}
			style="left: clamp(70px, {(getX(hoveredIdx) / width) *
				100}%, calc(100% - 70px)); transform: translateX(-50%);"
		>
			<div class="mb-1 font-semibold text-neutral-800 dark:text-neutral-200">
				{xAxisFormat(activeItem.label)}
			</div>
			{#each seriesPaths as sp, idx (`${sp.series.key}-${idx}`)}
				{const val = $derived(Number(activeItem[sp.series.key] ?? 0))}
				<div class="flex items-center justify-between gap-3 text-[11px]">
					<div class="flex items-center gap-1.5">
						<span class="h-2 w-2 rounded-full" style="background-color: {sp.color}"></span>
						<span class="text-neutral-500 dark:text-neutral-400">
							{sp.series.label || sp.series.key}:
						</span>
					</div>
					<span class="font-semibold text-neutral-900 dark:text-white">
						{yAxisFormat(val)}
					</span>
				</div>
			{/each}
		</div>
	{/if}

	{#if showLegend && series.length > 0}
		<div data-slot="legend" class={slots.legend({ class: ui?.legend })}>
			{#each seriesPaths as sp, idx (`${sp.series.key}-${idx}`)}
				<div class="flex items-center gap-1.5">
					<span class="h-2.5 w-2.5 rounded-full" style="background-color: {sp.color}"></span>
					<span>{sp.series.label || sp.series.key}</span>
				</div>
			{/each}
		</div>
	{/if}
</div>
