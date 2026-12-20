import { describe, it, expect } from 'vitest';
import axe from 'axe-core';
import { renderComponent } from '#lib/testing/index.js';
import NavigationMenu from './NavigationMenu.svelte';

describe('NavigationMenu', () => {
	const items = [
		{
			id: 'products',
			label: 'Products',
			children: [
				{
					label: 'UI Kit',
					href: '/docs/intro',
					description: '112 accessible Svelte 5 components',
					icon: 'sparkles'
				},
				{
					label: 'SEO Engine',
					href: '/docs/seo-og',
					description: 'Automated OG cards, sitemaps & robots'
				}
			]
		},
		{
			id: 'pricing',
			label: 'Pricing',
			href: '/saas',
			badge: 'New'
		}
	];

	it('renders dropdown triggers, leaf links, data-slot markers, and custom ui overrides', () => {
		const { target, cleanup } = renderComponent(NavigationMenu, {
			items,
			ui: {
				root: 'custom-nav-root',
				trigger: 'custom-nav-trigger',
				link: 'custom-nav-link'
			}
		});

		try {
			expect(target.textContent).toContain('Products');
			expect(target.textContent).toContain('Pricing');
			expect(target.textContent).toContain('New');

			const root = target.querySelector('[data-slot="root"]');
			const trigger = target.querySelector('[data-slot="trigger"]');
			const link = target.querySelector('[data-slot="link"]');

			expect(root?.className).toContain('custom-nav-root');
			expect(trigger?.className).toContain('custom-nav-trigger');
			expect(link?.className).toContain('custom-nav-link');
		} finally {
			cleanup();
		}
	});

	it('passes automated axe-core accessibility audit', async () => {
		const { target, cleanup } = renderComponent(NavigationMenu, { items });
		try {
			const results = await axe.run(target, {
				rules: {
					'color-contrast': { enabled: false },
					region: { enabled: false }
				}
			});
			expect(results.violations).toEqual([]);
		} finally {
			cleanup();
		}
	});
});
