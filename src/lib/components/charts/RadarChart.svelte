<script module lang="ts">
	import { tv, cn, type VariantProps } from '#lib/utils/cn.js';

	export interface RadarSeries {
		key: string;
		label?: string;
		values: number[];
		color?: string;
		fillOpacity?: number;
		strokeWidth?: number;
	}

	export const radarChartVariants = tv({
		slots: {
			root: 'flex flex-col items-center w-full',
			svg: 'h-auto max-w-full overflow-visible',
			legend:
				'mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-neutral-600 dark:text-neutral-300'
		}
	});

	export type RadarChartVariants = VariantProps<typeof radarChartVariants>;
	export type RadarChartSlots = keyof typeof radarChartVariants.slots;

	export interface RadarChartProps {
		axes: string[];
		series: RadarSeries[];
		max?: number;
		levels?: number;
		size?: number;
		showLabels?: boolean;
		showDots?: boolean;
		showLegend?: boolean;
		ui?: Partial<Record<RadarChartSlots, string>>;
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
		axes = [],
		series = [],
		max,
		levels = 4,
		size = 280,
		showLabels = true,
		showDots = true,
		showLegend = true,
		ui: localUi,
		class: className = ''
	}: RadarChartProps = $props();

	const getGlobalUi = useComponentUi('radarChart');
	let ui = $derived(mergeUi(getGlobalUi(), localUi));

	const slots = radarChartVariants();
	const cx = $derived(size / 2);
	const cy = $derived(size / 2);
	const radius = $derived(Math.max(30, size / 2 - (showLabels ? 44 : 16)));

	const effectiveMax = $derived.by(() => {
		if (typeof max === 'number' && max > 0) return max;
		let highest = 0;
		for (const s of series) {
			for (const v of s.values) {
				if (v > highest) highest = v;
			}
		}
		return highest > 0 ? highest : 100;
	});

	function getVertex(axisIndex: number, scale: number): { x: number; y: number } {
		const count = Math.max(3, axes.length);
		const angle = -Math.PI / 2 + (2 * Math.PI * axisIndex) / count;
		return {
			x: cx + Math.cos(angle) * radius * scale,
			y: cy + Math.sin(angle) * radius * scale
		};
	}

	const levelPolygons = $derived.by(() => {
		if (axes.length < 3) return [];
		return Array.from({ length: Math.max(1, levels) }, (_, idx) => {
			const scale = (idx + 1) / Math.max(1, levels);
			const pts = axes.map((_, i) => getVertex(i, scale));
			return pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
		});
	});

	const axisSpokes = $derived.by(() =>
		axes.map((label, i) => {
			const edge = getVertex(i, 1);
			const labelPos = getVertex(i, 1.18);
			const dx = labelPos.x - cx;
			const anchor = Math.abs(dx) < 6 ? 'middle' : dx > 0 ? 'start' : 'end';
			return { label, edge, labelPos, anchor };
		})
	);

	const seriesPolygons = $derived.by(() =>
		series.map((s, sIdx) => {
			const color = s.color || DEFAULT_COLORS[sIdx % DEFAULT_COLORS.length];
			const points = axes.map((_, i) => {
				const raw = Math.max(0, s.values[i] ?? 0);
				const scale = Math.min(1, raw / (effectiveMax || 1));
				return getVertex(i, scale);
			});
			const pointsAttr = points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
			return {
				series: s,
				color,
				points,
				pointsAttr
			};
		})
	);
</script>

<div data-slot="root" class={cn(slots.root({ class: ui?.root }), className)}>
	<svg
		data-slot="svg"
		viewBox="0 0 {size} {size}"
		width={size}
		height={size}
		class={slots.svg({ class: ui?.svg })}
		role="img"
		aria-label="Interactive Radar Chart"
	>
		<!-- Concentric Grid Polygons -->
		<g class="fill-none stroke-neutral-200 dark:stroke-neutral-800">
			{#each levelPolygons as pts, idx (idx)}
				<polygon points={pts} stroke-width="1" />
			{/each}
		</g>

		<!-- Radial Spokes -->
		<g class="stroke-neutral-200/80 dark:stroke-neutral-800/80">
			{#each axisSpokes as spoke, idx (`${spoke.label}-${idx}`)}
				<line x1={cx} y1={cy} x2={spoke.edge.x} y2={spoke.edge.y} stroke-width="1" />
			{/each}
		</g>

		<!-- Axis Labels -->
		{#if showLabels}
			<g class="fill-neutral-500 text-[10px] font-medium select-none dark:fill-neutral-400">
				{#each axisSpokes as spoke, idx (`${spoke.label}-${idx}`)}
					<text x={spoke.labelPos.x} y={spoke.labelPos.y + 3} text-anchor={spoke.anchor}>
						{spoke.label}
					</text>
				{/each}
			</g>
		{/if}

		<!-- Data Polygons -->
		{#each seriesPolygons as sp, sIdx (`${sp.series.key}-${sIdx}`)}
			<polygon
				data-slot="polygon"
				points={sp.pointsAttr}
				fill={sp.color}
				fill-opacity={sp.series.fillOpacity ?? 0.22}
				stroke={sp.color}
				stroke-width={sp.series.strokeWidth ?? 2}
				stroke-linejoin="round"
			/>
			{#if showDots}
				{#each sp.points as pt, ptIdx (ptIdx)}
					<circle cx={pt.x} cy={pt.y} r="3" fill={sp.color} stroke="white" stroke-width="1.5" />
				{/each}
			{/if}
		{/each}
	</svg>

	{#if showLegend && series.length > 0}
		<div data-slot="legend" class={slots.legend({ class: ui?.legend })}>
			{#each seriesPolygons as sp, sIdx (`${sp.series.key}-${sIdx}`)}
				<div class="flex items-center gap-1.5">
					<span class="h-2.5 w-2.5 rounded-full" style="background-color: {sp.color}"></span>
					<span>{sp.series.label || sp.series.key}</span>
				</div>
			{/each}
		</div>
	{/if}
</div>
