import { test, expect } from '@playwright/test';

const MOBILE_ROUTES = [
	'/',
	'/docs/intro',
	'/docs/comp-buttons',
	'/docs/comp-forms',
	'/docs/comp-overlays',
	'/docs/blocks',
	'/theme',
	'/saas'
];

test.use({ viewport: { width: 375, height: 812 } });

test.describe('Mobile Viewport Ergonomics & Zero Horizontal Overflow (375x812)', () => {
	for (const route of MOBILE_ROUTES) {
		test(`${route} fits cleanly within mobile viewport without horizontal overflow`, async ({
			page
		}) => {
			await page.goto(route, { waitUntil: 'networkidle' });

			const metrics = await page.evaluate(() => ({
				scrollWidth: document.documentElement.scrollWidth,
				innerWidth: window.innerWidth
			}));

			expect(
				metrics.scrollWidth,
				`Horizontal overflow on ${route}: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`
			).toBeLessThanOrEqual(metrics.innerWidth + 1);
		});
	}

	test('mobile header menu toggle opens navigation links cleanly', async ({ page }) => {
		await page.goto('/', { waitUntil: 'networkidle' });

		const toggleBtn = page.getByRole('button', { name: 'Toggle navigation menu' });
		await expect(toggleBtn).toBeVisible();
		await toggleBtn.click();

		const mobileMenu = page.locator('[data-slot="mobile-menu"]');
		await expect(mobileMenu).toBeVisible();
		await expect(mobileMenu.getByRole('link', { name: 'Docs', exact: true })).toBeVisible();
	});
});
