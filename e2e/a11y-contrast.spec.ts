import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const AUDIT_ROUTES = [
	'/',
	'/docs/intro',
	'/docs/theming',
	'/docs/blocks',
	'/docs/charts',
	'/docs/comp-buttons',
	'/docs/comp-forms',
	'/docs/comp-overlays',
	'/docs/install',
	'/docs/server-adapters',
	'/admin',
	'/theme',
	'/saas'
];

for (const mode of ['light', 'dark'] as const) {
	test.describe(`Real-CSS axe-core Contrast & WCAG 2 AA (${mode} mode)`, () => {
		for (const route of AUDIT_ROUTES) {
			test(`${route} has zero WCAG 2 AA violations in ${mode} mode`, async ({ page }) => {
				await page.addInitScript((themeMode) => {
					localStorage.setItem('yaxa-theme', themeMode);
				}, mode);

				await page.goto(route, { waitUntil: 'networkidle' });

				await page.evaluate((themeMode) => {
					document.documentElement.classList.toggle('dark', themeMode === 'dark');
				}, mode);

				const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();

				const formatted = results.violations.map(
					(v) =>
						`${v.id} (${v.impact}): ${v.description} [${v.nodes
							.slice(0, 3)
							.map((n) => n.target.join(' '))
							.join(', ')}]`
				);
				expect(formatted, `WCAG 2 AA violations on ${route} (${mode})`).toEqual([]);
			});
		}
	});
}
