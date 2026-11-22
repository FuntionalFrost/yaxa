import { describe, it, expect } from 'vitest';
import { renderComponent } from '#lib/testing/index.js';
import LineChart from './LineChart.svelte';
import BarChart from './BarChart.svelte';
import DonutChart from './DonutChart.svelte';
import Sparkline from './Sparkline.svelte';
import AreaChart from './AreaChart.svelte';
import RadarChart from './RadarChart.svelte';

describe('Native SVG Chart Components', () => {
	it('should export all chart component definitions', () => {
		expect(LineChart).toBeDefined();
		expect(BarChart).toBeDefined();
		expect(DonutChart).toBeDefined();
		expect(Sparkline).toBeDefined();
		expect(AreaChart).toBeDefined();
		expect(RadarChart).toBeDefined();
	});

	it('renders Sparkline SVG path and auto-detects positive/negative trend color', () => {
		const up = renderComponent(Sparkline, {
			data: [10, 18, 15, 29, 42]
		});
		const lineUp = up.target.querySelector('[data-slot="line"]');
		expect(lineUp).not.toBeNull();
		expect(lineUp?.getAttribute('stroke')).toBe('#10b981');
		up.cleanup();

		const down = renderComponent(Sparkline, {
			data: [50, 40, 28, 12]
		});
		const lineDown = down.target.querySelector('[data-slot="line"]');
		expect(lineDown?.getAttribute('stroke')).toBe('#ef4444');
		down.cleanup();
	});

	it('renders AreaChart unstacked and stacked series paths cleanly', () => {
		const sampleData = [
			{ label: 'Jan', desktop: 120, mobile: 80 },
			{ label: 'Feb', desktop: 160, mobile: 110 },
			{ label: 'Mar', desktop: 210, mobile: 140 }
		];
		const sampleSeries = [
			{ key: 'desktop', label: 'Desktop' },
			{ key: 'mobile', label: 'Mobile' }
		];

		const standard = renderComponent(AreaChart, {
			data: sampleData,
			series: sampleSeries,
			stacked: false,
			curve: 'smooth'
		});
		expect(standard.target.querySelectorAll('[data-slot="area"]')).toHaveLength(2);
		expect(standard.target.querySelectorAll('[data-slot="line"]')).toHaveLength(2);
		expect(standard.target.textContent).toContain('Desktop');
		expect(standard.target.textContent).toContain('Mobile');
		standard.cleanup();

		const stacked = renderComponent(AreaChart, {
			data: sampleData,
			series: sampleSeries,
			stacked: true,
			curve: 'linear'
		});
		const areas = stacked.target.querySelectorAll('[data-slot="area"]');
		expect(areas).toHaveLength(2);
		expect(areas[0]?.getAttribute('d')).toContain('Z');
		stacked.cleanup();
	});

	it('renders RadarChart grid rings, spokes, axis labels, and series polygons', () => {
		const { target, cleanup } = renderComponent(RadarChart, {
			axes: ['Speed', 'DX', 'Security', 'A11y', 'SEO'],
			levels: 4,
			series: [
				{ key: 'yaxa', label: 'Yaxa', values: [95, 92, 98, 94, 99] },
				{ key: 'legacy', label: 'Legacy', values: [60, 55, 70, 62, 48] }
			]
		});

		expect(target.querySelectorAll('[data-slot="polygon"]')).toHaveLength(2);
		expect(target.querySelectorAll('polygon')).toHaveLength(6); // 4 level rings + 2 data series
		expect(target.textContent).toContain('Speed');
		expect(target.textContent).toContain('Yaxa');
		expect(target.textContent).toContain('Legacy');
		cleanup();
	});
});
