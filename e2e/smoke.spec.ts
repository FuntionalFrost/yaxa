import { test, expect } from '@playwright/test';

const KEY_ROUTES = [
	'/',
	'/docs/intro',
	'/docs/install',
	'/docs/config',
	'/docs/theming',
	'/docs/static-sites',
	'/docs/blocks',
	'/docs/seo-og',
	'/docs/seo-robots',
	'/docs/saas-suite',
	'/docs/server-adapters',
	'/docs/gating-storage',
	'/docs/admin-suite',
	'/docs/legal-suite',
	'/docs/ai-primitives',
	'/docs/charts',
	'/docs/comp-buttons',
	'/docs/comp-forms',
	'/docs/advanced-forms',
	'/docs/comp-overlays',
	'/theme',
	'/saas',
	'/admin'
];

test.describe('Real-Browser Route & Endpoint Smoke Suite', () => {
	for (const route of KEY_ROUTES) {
		test(`renders ${route} with zero runtime errors`, async ({ page }) => {
			const pageErrors: string[] = [];
			const consoleErrors: string[] = [];

			page.on('pageerror', (err) => pageErrors.push(err.message));
			page.on('console', (msg) => {
				if (msg.type() === 'error') {
					consoleErrors.push(msg.text());
				}
			});

			const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
			expect(response?.status()).toBe(200);

			const heading = page.locator('h1').first();
			await expect(heading).toBeVisible();

			expect(pageErrors, `Uncaught page errors on ${route}`).toEqual([]);
			expect(consoleErrors, `Console errors on ${route}`).toEqual([]);
		});
	}

	test('serves SEO & PWA endpoints cleanly', async ({ request }) => {
		const robots = await request.get('/robots.txt');
		expect(robots.status()).toBe(200);
		expect(await robots.text()).toContain('User-agent:');

		const sitemap = await request.get('/sitemap.xml');
		expect(sitemap.status()).toBe(200);
		const sitemapXml = await sitemap.text();
		expect(sitemapXml).toContain('<urlset');
		expect(sitemapXml).toContain('/docs/intro');

		const manifest = await request.get('/site.webmanifest');
		expect(manifest.status()).toBe(200);
		const manifestJson = (await manifest.json()) as { name?: string };
		expect(manifestJson.name).toBeTruthy();

		const staticOg = await request.get('/og.png');
		expect(staticOg.status()).toBe(200);
		expect(staticOg.headers()['content-type']).toContain('image/png');

		const dynamicSvg = await request.get('/api/og?title=Hello');
		expect(dynamicSvg.status()).toBe(200);
		expect(dynamicSvg.headers()['content-type']).toContain('image/svg+xml');

		const dynamicPng = await request.get('/api/og?title=Hello&format=png');
		expect(dynamicPng.status()).toBe(200);
		expect(dynamicPng.headers()['content-type']).toContain('image/png');
	});

	test('verifies CopyButton clipboard interaction and Marquee/ScrollArea real layout', async ({
		page,
		context
	}) => {
		await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});

		await page.goto('/docs/comp-buttons', { waitUntil: 'networkidle' });
		const copyBtn = page.locator('button[data-slot="root"][data-copied]').nth(1);
		await expect(copyBtn).toBeVisible();
		await expect(copyBtn).toHaveAttribute('data-copied', 'false');
		await copyBtn.click();
		await expect(copyBtn).toHaveAttribute('data-copied', 'true');
		await expect(copyBtn).toContainText('Copied');

		await page.goto('/docs/blocks', { waitUntil: 'domcontentloaded' });
		const marquee = page.getByRole('region', { name: 'Supported cloud integrations' });
		await expect(marquee).toBeVisible();
		const marqueeBox = await marquee.boundingBox();
		expect(marqueeBox?.width ?? 0).toBeGreaterThan(100);
		expect(marqueeBox?.height ?? 0).toBeGreaterThan(20);

		const viewport = page.locator('[data-slot="viewport"][aria-label="Recent release highlights"]');
		await expect(viewport).toBeVisible();
		const scrollMetrics = await viewport.evaluate((el) => ({
			scrollHeight: el.scrollHeight,
			clientHeight: el.clientHeight
		}));
		expect(scrollMetrics.scrollHeight).toBeGreaterThan(scrollMetrics.clientHeight);
	});
});
