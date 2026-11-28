<script lang="ts">
	import DocHeader from '../_components/DocHeader.svelte';
	import DocSandbox from '../_components/DocSandbox.svelte';
	import DocPropsTable from '../_components/DocPropsTable.svelte';
	import LineChart from '#lib/components/charts/LineChart.svelte';
	import BarChart from '#lib/components/charts/BarChart.svelte';
	import DonutChart from '#lib/components/charts/DonutChart.svelte';
	import Sparkline from '#lib/components/charts/Sparkline.svelte';
	import AreaChart from '#lib/components/charts/AreaChart.svelte';
	import RadarChart from '#lib/components/charts/RadarChart.svelte';

	let areaStacked = $state(true);
	let areaCurve = $state<'smooth' | 'linear'>('smooth');
	let radarLevels = $state<'3' | '4' | '5'>('4');
	let radarShowDots = $state(true);

	const sampleLineData = [
		{ label: 'Jan', revenue: 1400, costs: 600 },
		{ label: 'Feb', revenue: 2200, costs: 800 },
		{ label: 'Mar', revenue: 3100, costs: 1100 },
		{ label: 'Apr', revenue: 2800, costs: 950 },
		{ label: 'May', revenue: 4200, costs: 1300 },
		{ label: 'Jun', revenue: 5600, costs: 1700 }
	];

	const sampleBarData = [
		{ label: 'Q1', starter: 40, pro: 80, enterprise: 25 },
		{ label: 'Q2', starter: 65, pro: 110, enterprise: 45 },
		{ label: 'Q3', starter: 90, pro: 160, enterprise: 70 },
		{ label: 'Q4', starter: 120, pro: 210, enterprise: 95 }
	];

	const sampleDonutData = [
		{ label: 'SaaS Subscriptions', value: 55 },
		{ label: 'Usage Add-ons', value: 30 },
		{ label: 'Enterprise Support', value: 15 }
	];

	const sampleAreaData = [
		{ label: 'Jan', desktop: 1800, mobile: 950 },
		{ label: 'Feb', desktop: 2300, mobile: 1200 },
		{ label: 'Mar', desktop: 2700, mobile: 1450 },
		{ label: 'Apr', desktop: 2500, mobile: 1650 },
		{ label: 'May', desktop: 3200, mobile: 1950 },
		{ label: 'Jun', desktop: 3900, mobile: 2400 }
	];

	const radarAxes = ['Speed', 'DX', 'Security', 'A11y', 'SEO'];
	const radarSeries = [
		{ key: 'yaxa', label: 'Yaxa UI', values: [96, 94, 98, 95, 99] },
		{ key: 'baseline', label: 'Traditional Stack', values: [68, 62, 74, 70, 58] }
	];
</script>

<div class="space-y-12">
	<DocHeader
		title="Native SVG Theme-Aware Charts"
		description="Zero-dependency, accessible SVG charts for Svelte 5 with interactive hover crosshairs, multi-series area gradients, and automatic theme token synchronization."
		badge="Charts"
	/>

	<!-- Line Chart -->
	<section class="space-y-4">
		<h2 class="text-lg font-bold text-neutral-900 dark:text-white">
			Smooth Line Chart (&lt;LineChart /&gt;)
		</h2>
		<p class="text-xs text-neutral-600 dark:text-neutral-400">
			Bézier curve interpolation with gradient area fills, dashed series, and responsive hover
			crosshair tooltips.
		</p>

		<DocSandbox
			code={`<LineChart
  data={sampleData}
  series={[
    { key: 'revenue', label: 'Revenue ($)', area: true },
    { key: 'costs', label: 'Operating Costs', dashed: true }
  ]}
  height={260}
  yAxisFormat={(v) => '$' + v}
/>`}
		>
			<div class="w-full min-w-0 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
				<LineChart
					data={sampleLineData}
					series={[
						{ key: 'revenue', label: 'Revenue ($)', area: true },
						{ key: 'costs', label: 'Operating Costs', dashed: true }
					]}
					height={260}
					yAxisFormat={(v) => `$${v}`}
				/>
			</div>
		</DocSandbox>
	</section>

	<!-- Bar Chart -->
	<section class="space-y-4">
		<h2 class="text-lg font-bold text-neutral-900 dark:text-white">
			Grouped & Stacked Bar Chart (&lt;BarChart /&gt;)
		</h2>

		<DocSandbox
			code={`<BarChart
  data={sampleBarData}
  series={[
    { key: 'starter', label: 'Starter' },
    { key: 'pro', label: 'Pro' },
    { key: 'enterprise', label: 'Enterprise' }
  ]}
  height={240}
/>`}
		>
			<div class="w-full min-w-0 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
				<BarChart
					data={sampleBarData}
					series={[
						{ key: 'starter', label: 'Starter' },
						{ key: 'pro', label: 'Pro' },
						{ key: 'enterprise', label: 'Enterprise' }
					]}
					height={240}
				/>
			</div>
		</DocSandbox>
	</section>

	<!-- Donut Chart -->
	<section class="space-y-4">
		<h2 class="text-lg font-bold text-neutral-900 dark:text-white">
			Donut & KPI Chart (&lt;DonutChart /&gt;)
		</h2>

		<DocSandbox
			code={`<DonutChart
  data={sampleDonutData}
  size={200}
  strokeWidth={22}
  centerLabel="Total MRR"
  centerValue="$14.5k"
/>`}
		>
			<div class="flex w-full min-w-0 justify-center p-4">
				<DonutChart
					data={sampleDonutData}
					size={200}
					strokeWidth={22}
					centerLabel="Total MRR"
					centerValue="$14.5k"
				/>
			</div>
		</DocSandbox>
	</section>

	<!-- Inline Sparkline -->
	<section class="space-y-4" id="sparkline">
		<h2 class="text-lg font-bold text-neutral-900 dark:text-white">
			Inline KPI Sparkline (&lt;Sparkline /&gt;)
		</h2>
		<p class="text-xs text-neutral-600 dark:text-neutral-400">
			Compact SVG trend line with automatic directional color detection (<code class="font-mono"
				>color="auto"</code
			>), area gradient fill, and end-point indicator dot for DataTable cells and MetricCards.
		</p>

		<DocSandbox
			code={`<Sparkline data={[12, 18, 15, 29, 34, 48]} />
<Sparkline data={[45, 38, 42, 24, 19, 14]} />
<Sparkline data={[20, 28, 25, 39, 44, 52]} color="primary" />`}
		>
			<div class="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
				<div
					class="flex items-center justify-between rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
				>
					<div>
						<div class="text-xs text-neutral-600 dark:text-neutral-400">MRR Growth</div>
						<div class="text-lg font-bold text-emerald-700 dark:text-emerald-400">+28.4%</div>
					</div>
					<Sparkline data={[12, 18, 15, 29, 34, 48]} />
				</div>
				<div
					class="flex items-center justify-between rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
				>
					<div>
						<div class="text-xs text-neutral-600 dark:text-neutral-400">Churn Rate</div>
						<div class="text-lg font-bold text-rose-600 dark:text-rose-400">-1.2%</div>
					</div>
					<Sparkline data={[45, 38, 42, 24, 19, 14]} />
				</div>
				<div
					class="flex items-center justify-between rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
				>
					<div>
						<div class="text-xs text-neutral-600 dark:text-neutral-400">Active Sessions</div>
						<div class="text-lg font-bold text-neutral-900 dark:text-neutral-100">1,420</div>
					</div>
					<Sparkline data={[20, 28, 25, 39, 44, 52]} color="primary" />
				</div>
			</div>
		</DocSandbox>
	</section>

	<!-- Stacked & Smooth Area Chart -->
	<section class="space-y-4" id="area-chart">
		<h2 class="text-lg font-bold text-neutral-900 dark:text-white">
			Stacked &amp; Smooth Area Chart (&lt;AreaChart /&gt;)
		</h2>
		<p class="text-xs text-neutral-600 dark:text-neutral-400">
			Responsive multi-series area chart supporting stacked bands, smooth splines, linear segments,
			and unique scoped gradient definitions.
		</p>

		<DocSandbox
			code={`<AreaChart
  data={sampleAreaData}
  series={[
    { key: 'desktop', label: 'Desktop Visits' },
    { key: 'mobile', label: 'Mobile Visits' }
  ]}
  stacked={${areaStacked}}
  curve="${areaCurve}"
  height={260}
/>`}
			propControls={[
				{
					name: 'stacked',
					label: 'Stacked Series',
					type: 'boolean',
					value: areaStacked,
					onchange: (v) => (areaStacked = v)
				},
				{
					name: 'curve',
					label: 'Curve',
					type: 'select',
					options: ['smooth', 'linear'],
					value: areaCurve,
					onchange: (v) => (areaCurve = v)
				}
			]}
		>
			<div class="w-full min-w-0 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
				<AreaChart
					data={sampleAreaData}
					series={[
						{ key: 'desktop', label: 'Desktop Visits' },
						{ key: 'mobile', label: 'Mobile Visits' }
					]}
					stacked={areaStacked}
					curve={areaCurve}
					height={260}
				/>
			</div>
		</DocSandbox>
	</section>

	<!-- Multi-Axis Radar Chart -->
	<section class="space-y-4" id="radar-chart">
		<h2 class="text-lg font-bold text-neutral-900 dark:text-white">
			Multi-Axis Spider / Radar Chart (&lt;RadarChart /&gt;)
		</h2>
		<p class="text-xs text-neutral-600 dark:text-neutral-400">
			Compare capability scores or multi-dimensional metrics across polygonal rings and spokes.
		</p>

		<DocSandbox
			code={`<RadarChart
  axes={['Speed', 'DX', 'Security', 'A11y', 'SEO']}
  series={radarSeries}
  levels={${radarLevels}}
  showDots={${radarShowDots}}
/>`}
			propControls={[
				{
					name: 'levels',
					label: 'Grid Rings',
					type: 'select',
					options: ['3', '4', '5'],
					value: radarLevels,
					onchange: (v) => (radarLevels = v)
				},
				{
					name: 'showDots',
					label: 'Show Vertex Dots',
					type: 'boolean',
					value: radarShowDots,
					onchange: (v) => (radarShowDots = v)
				}
			]}
		>
			<div class="flex w-full min-w-0 justify-center p-4">
				<RadarChart
					axes={radarAxes}
					series={radarSeries}
					levels={Number(radarLevels)}
					showDots={radarShowDots}
				/>
			</div>
		</DocSandbox>
	</section>

	<DocPropsTable
		title="Chart Component Props Reference"
		description="Shared and specialized props across <LineChart />, <AreaChart />, <BarChart />, <DonutChart />, <RadarChart />, and <Sparkline />."
		items={[
			{
				name: 'data',
				type: 'ChartDataPoint[]',
				required: true,
				description: 'Array of records keyed by label plus numeric series keys (Line, Area, Bar).'
			},
			{
				name: 'series',
				type: 'LineSeries[] | AreaSeries[] | BarSeries[] | RadarSeries[]',
				required: true,
				description: 'Series definitions specifying key, label, color, and curve/opacity modifiers.'
			},
			{
				name: 'stacked',
				type: 'boolean',
				default: 'false',
				description: 'Stacks values cumulatively on <AreaChart /> and <BarChart />.'
			},
			{
				name: 'curve',
				type: "'smooth' | 'linear'",
				default: "'smooth'",
				description:
					'Interpolates cubic Bézier splines or crisp straight segments on <AreaChart /> / <Sparkline />.'
			},
			{
				name: 'levels',
				type: 'number',
				default: '4',
				description: 'Number of concentric grid rings rendered inside <RadarChart />.'
			},
			{
				name: 'color',
				type: "'auto' | 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral'",
				default: "'auto'",
				description: 'Automatic up/down trend coloring or semantic palette for <Sparkline />.'
			},
			{
				name: 'showTooltip',
				type: 'boolean',
				default: 'true',
				description: 'Enables interactive hover/touch crosshair tooltips.'
			}
		]}
	/>
</div>
