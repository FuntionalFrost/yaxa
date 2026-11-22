import { describe, it, expect, beforeEach } from 'vitest';
import { flushSync } from 'svelte';
import { renderComponent } from '#lib/testing/index.js';
import Banner, { bannerVariants } from './Banner.svelte';
import Tour, { tourVariants } from './Tour.svelte';
import { Spotlight } from '#lib/index.js';

describe('Banner & Tour / Spotlight Components', () => {
	beforeEach(() => {
		window.localStorage.clear();
	});

	describe('Banner', () => {
		it('generates variant and color styles via tv()', () => {
			const solidWarning = bannerVariants({ color: 'warning', variant: 'solid' });
			expect(solidWarning.root()).toContain('bg-amber-500');

			const stickySubtle = bannerVariants({ color: 'info', variant: 'subtle', sticky: true });
			expect(stickySubtle.root()).toContain('sticky');
			expect(stickySubtle.root()).toContain('bg-sky-50');
		});

		it('renders title, description, CTA link, and dismisses with onclose + localStorage persistence', () => {
			let closed = false;
			const first = renderComponent(Banner, {
				id: 'v211-launch',
				title: 'v2.11 Released',
				description: 'Explore AreaChart, RadarChart, and Tour overlays.',
				href: '/docs/charts',
				actionLabel: 'Explore',
				onclose: () => {
					closed = true;
				}
			});

			expect(first.target.querySelector('[role="region"]')).not.toBeNull();
			expect(first.target.textContent).toContain('v2.11 Released');
			expect(first.target.textContent).toContain('Explore AreaChart');
			expect(first.target.querySelector('a')?.getAttribute('href')).toBe('/docs/charts');

			const closeBtn = first.target.querySelector(
				'[data-slot="close"]'
			) as HTMLButtonElement | null;
			expect(closeBtn).not.toBeNull();
			closeBtn?.click();
			flushSync();

			expect(closed).toBe(true);
			expect(first.target.querySelector('[data-slot="root"]')).toBeNull();
			expect(window.localStorage.getItem('yaxa-banner-dismissed:v211-launch')).toBe('true');
			first.cleanup();

			// Remounting with the same id remains dismissed from localStorage
			const second = renderComponent(Banner, {
				id: 'v211-launch',
				title: 'v2.11 Released'
			});
			expect(second.target.querySelector('[data-slot="root"]')).toBeNull();
			second.cleanup();
		});

		it('hides close button when closable is false', () => {
			const { target, cleanup } = renderComponent(Banner, {
				title: 'Scheduled Maintenance',
				closable: false
			});
			expect(target.querySelector('[data-slot="close"]')).toBeNull();
			cleanup();
		});
	});

	describe('Tour & Spotlight', () => {
		const sampleSteps = [
			{ id: 's1', badge: 'Step 1', title: 'Welcome', description: 'First step description.' },
			{ id: 's2', badge: 'Step 2', title: 'Customize', description: 'Second step description.' },
			{ id: 's3', badge: 'Step 3', title: 'Deploy', description: 'Final step description.' }
		];

		it('exposes Spotlight alias and tv() slots', () => {
			expect(Spotlight).toBe(Tour);
			const slots = tourVariants();
			expect(slots.popover()).toContain('rounded-2xl');
		});

		it('navigates steps Forward/Back and calls oncomplete on Finish', () => {
			let completed = false;
			const changes: number[] = [];

			const { target, cleanup } = renderComponent(Tour, {
				open: true,
				steps: sampleSteps,
				onstepchange: (idx: number) => changes.push(idx),
				oncomplete: () => {
					completed = true;
				}
			});

			expect(target.querySelector('[role="dialog"]')).not.toBeNull();
			expect(target.textContent).toContain('Welcome');
			expect(target.textContent).toContain('1 / 3');

			const findButton = (label: string) =>
				Array.from(target.querySelectorAll('button')).find(
					(b) => b.textContent?.trim() === label
				) as HTMLButtonElement | undefined;

			// Next -> Step 2
			findButton('Next')?.click();
			flushSync();
			expect(target.textContent).toContain('Customize');
			expect(target.textContent).toContain('2 / 3');

			// Back -> Step 1
			findButton('Back')?.click();
			flushSync();
			expect(target.textContent).toContain('Welcome');

			// Next -> Step 2 -> Step 3 -> Finish
			findButton('Next')?.click();
			flushSync();
			findButton('Next')?.click();
			flushSync();
			expect(target.textContent).toContain('Deploy');
			expect(target.textContent).toContain('3 / 3');

			findButton('Finish')?.click();
			flushSync();
			expect(completed).toBe(true);
			expect(changes).toEqual([1, 0, 1, 2]);
			expect(target.querySelector('[role="dialog"]')).toBeNull();

			cleanup();
		});

		it('dismisses and calls onskip when Escape key is pressed', () => {
			let skipped = false;
			const { target, cleanup } = renderComponent(Tour, {
				open: true,
				steps: sampleSteps,
				onskip: () => {
					skipped = true;
				}
			});

			expect(target.querySelector('[role="dialog"]')).not.toBeNull();
			window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
			flushSync();

			expect(skipped).toBe(true);
			expect(target.querySelector('[role="dialog"]')).toBeNull();
			cleanup();
		});
	});
});
