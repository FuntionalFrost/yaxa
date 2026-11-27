import { describe, it, expect } from 'vitest';
import { createRawSnippet, type Component } from 'svelte';
import axe from 'axe-core';
import { renderComponent } from '#lib/testing/index.js';

import Button from './components/elements/Button.svelte';
import Badge from './components/elements/Badge.svelte';
import EmptyState from './components/elements/EmptyState.svelte';
import KanbanBoard from './components/elements/KanbanBoard.svelte';
import Calendar from './components/elements/Calendar.svelte';
import CopyButton from './components/elements/CopyButton.svelte';
import Marquee from './components/elements/Marquee.svelte';
import ScrollArea from './components/elements/ScrollArea.svelte';

import Alert from './components/overlays/Alert.svelte';
import Banner from './components/overlays/Banner.svelte';
import ActionBar from './components/overlays/ActionBar.svelte';
import Tour from './components/overlays/Tour.svelte';
import Accordion from './components/overlays/Accordion.svelte';

import Callout from './components/content/Callout.svelte';
import Collapsible from './components/content/Collapsible.svelte';
import Markdown from './components/content/Markdown.svelte';

import Sparkline from './components/charts/Sparkline.svelte';
import AreaChart from './components/charts/AreaChart.svelte';
import RadarChart from './components/charts/RadarChart.svelte';
import LineChart from './components/charts/LineChart.svelte';
import BarChart from './components/charts/BarChart.svelte';
import DonutChart from './components/charts/DonutChart.svelte';

import Input from './components/forms/Input.svelte';
import Switch from './components/forms/Switch.svelte';
import Tabs from './components/navigation/Tabs.svelte';
import Pagination from './components/navigation/Pagination.svelte';
import Stepper from './components/navigation/Stepper.svelte';

const textSnippet = (text: string) =>
	createRawSnippet(() => ({
		render: () => `<span>${text}</span>`
	}));

async function expectAccessible<P extends Record<string, any>>(
	ComponentClass: Component<P>,
	props?: P
) {
	const { target, cleanup } = renderComponent(ComponentClass, props);
	try {
		const results = await axe.run(target, {
			rules: {
				// JSDOM does not compute CSS styles for color contrast or require landmark regions around isolated components
				'color-contrast': { enabled: false },
				region: { enabled: false }
			}
		});

		const formatted = results.violations.map(
			(v) => `${v.id} (${v.impact}): ${v.description} [${v.helpUrl}]`
		);
		expect(formatted, `Axe accessibility violations:\n${formatted.join('\n')}`).toEqual([]);
	} finally {
		cleanup();
	}
}

describe('Automated Accessibility Audits (axe-core)', () => {
	it('audits Element components (Button, Badge, EmptyState, KanbanBoard, Calendar, CopyButton, Marquee, ScrollArea)', async () => {
		await expectAccessible(Button, { children: textSnippet('Save Changes') });
		await expectAccessible(Badge, { children: textSnippet('Active') });
		await expectAccessible(EmptyState, {
			title: 'No projects yet',
			description: 'Create your first project to begin.'
		});
		await expectAccessible(KanbanBoard, {
			columns: [
				{
					id: 'todo',
					title: 'To Do',
					items: [{ id: '1', title: 'Audit accessibility' }]
				},
				{ id: 'done', title: 'Done', items: [] }
			]
		});
		await expectAccessible(Calendar, {
			events: [{ id: 'ev1', title: 'Release Cut', date: '2026-11-22' }]
		});
		await expectAccessible(CopyButton, {
			value: 'pnpm add yaxa-svelte',
			label: 'Copy command'
		});
		await expectAccessible(Marquee, {
			ariaLabel: 'Partner logos',
			children: textSnippet('<span>Acme Corp</span><span>Yaxa Cloud</span>')
		});
		await expectAccessible(ScrollArea, {
			ariaLabel: 'Release notes scroll region',
			children: textSnippet('<p>Scrollable release log content</p>')
		});
	});

	it('audits Overlay components (Alert, Banner, ActionBar, Tour, Accordion)', async () => {
		await expectAccessible(Alert, {
			color: 'info',
			title: 'Notice',
			description: 'Your changes have been synced.',
			closable: true
		});
		await expectAccessible(Banner, {
			title: 'v2.11 Now Available',
			description: 'Upgrade cleanly with zero breaking changes.',
			href: '/docs/intro'
		});
		await expectAccessible(ActionBar, {
			open: true,
			count: 2,
			onclear: () => {}
		});
		await expectAccessible(Tour, {
			open: true,
			steps: [
				{ id: 's1', title: 'Welcome', description: 'Take a quick tour of Yaxa.' },
				{ id: 's2', title: 'Ship', description: 'Deploy in minutes.' }
			]
		});
		await expectAccessible(Accordion, {
			items: [
				{ value: 'q1', title: 'What is Yaxa?', content: 'A Svelte 5 UI suite.' },
				{ value: 'q2', title: 'Does it pass axe?', content: 'Yes.' }
			]
		});
	});

	it('audits Content primitives (Callout, Collapsible, Markdown)', async () => {
		await expectAccessible(Callout, {
			type: 'tip',
			title: 'Pro Tip',
			description: 'All content primitives include not-prose.'
		});
		await expectAccessible(Collapsible, {
			title: 'Technical Details',
			description: 'Click to expand details',
			open: true,
			children: textSnippet('Expanded content block.')
		});
		await expectAccessible(Markdown, {
			content: '# Title\n\nSome **markdown** prose with [a safe link](https://svelte.dev).'
		});
	});

	it('audits Chart components (Sparkline, AreaChart, RadarChart, LineChart, BarChart, DonutChart)', async () => {
		const chartData = [
			{ label: 'Jan', revenue: 1200, costs: 500 },
			{ label: 'Feb', revenue: 1900, costs: 700 }
		];
		await expectAccessible(Sparkline, { data: [10, 20, 30, 40] });
		await expectAccessible(AreaChart, {
			data: chartData,
			series: [{ key: 'revenue', label: 'Revenue' }]
		});
		await expectAccessible(RadarChart, {
			axes: ['Speed', 'DX', 'Security', 'A11y'],
			series: [{ key: 'score', label: 'Score', values: [90, 95, 92, 98] }]
		});
		await expectAccessible(LineChart, {
			data: chartData,
			series: [{ key: 'revenue', label: 'Revenue' }]
		});
		await expectAccessible(BarChart, {
			data: chartData,
			series: [{ key: 'revenue', label: 'Revenue' }]
		});
		await expectAccessible(DonutChart, {
			data: [
				{ label: 'Pro', value: 70 },
				{ label: 'Starter', value: 30 }
			]
		});
	});

	it('audits Form & Navigation components (Input, Switch, Tabs, Pagination, Stepper)', async () => {
		await expectAccessible(Input, { 'aria-label': 'Email address', placeholder: 'you@yaxa.dev' });
		await expectAccessible(Switch, { label: 'Enable dark mode', checked: true });
		await expectAccessible(Tabs, {
			items: [
				{ value: 'overview', label: 'Overview' },
				{ value: 'settings', label: 'Settings' }
			]
		});
		await expectAccessible(Pagination, { page: 1, total: 50, pageSize: 10 });
		await expectAccessible(Stepper, {
			currentStep: 0,
			steps: [
				{ id: '1', title: 'Account' },
				{ id: '2', title: 'Billing' }
			]
		});
	});
});
