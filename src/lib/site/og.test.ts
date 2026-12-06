import { describe, it, expect, vi } from 'vitest';
import { generateOgSvg, createOgImageHandler } from './og.js';
import { createMockRequestEvent } from '#lib/testing/index.js';

describe('generateOgSvg', () => {
	it('generates a valid 1200x630 SVG element', () => {
		const svg = generateOgSvg({
			title: 'Welcome to Yaxa',
			description: 'A Next-Gen UI library for Svelte 5',
			siteName: 'Yaxa',
			badge: 'v1.5.1'
		});

		expect(svg).toContain('<svg width="1200" height="630" viewBox="0 0 1200 630"');
		expect(svg).toContain('Welcome to Yaxa');
		expect(svg).toContain('A Next-Gen UI library for Svelte 5');
		expect(svg).toContain('v1.5.1');
		expect(svg).toContain('</svg>');
	});

	it('wraps long titles and descriptions across tspan lines', () => {
		const svg = generateOgSvg({
			title: 'Building Scalable Multi-Tenant SaaS Applications With SvelteKit and Tailwind v4',
			description:
				'Complete batteries-included Svelte 5 UI suite with zero-bloat subpaths, interactive Theme Studio, charts, OpenAPI 3.1, and automated WCAG 2 AA checks.'
		});

		expect(svg).toContain('<tspan x="0" dy="54">');
		expect(svg).toContain('<tspan x="0" dy="32">');
	});

	it('escapes dangerous XML characters in titles and descriptions', () => {
		const svg = generateOgSvg({
			title: 'Tom & Jerry <Script> "Quotes" \'Single\'',
			description: 'Symbols: < > & " \'',
			siteName: 'Yaxa & Co'
		});

		expect(svg).not.toContain('<Script>');
		expect(svg).toContain('&lt;Script&gt;');
		expect(svg).toContain('&amp;');
		expect(svg).toContain('&quot;');
		expect(svg).toContain('&apos;');
	});

	it('handles light mode and dark mode color palettes', () => {
		const darkSvg = generateOgSvg({
			title: 'Dark Mode',
			theme: 'dark'
		});
		const lightSvg = generateOgSvg({
			title: 'Light Mode',
			theme: 'light'
		});

		expect(darkSvg).toContain('#09090b');
		expect(lightSvg).toContain('#fafafa');
	});

	it('uses neutral defaults when brand/pills are omitted and renders custom pills when provided', () => {
		const neutralSvg = generateOgSvg({ title: 'Acme Launch' });
		expect(neutralSvg).not.toContain('yaxa.vercel.app');
		expect(neutralSvg).not.toContain('Svelte 5 Runes');
		expect(neutralSvg).toContain('>App<');

		const customSvg = generateOgSvg({
			title: 'Custom',
			siteName: 'Acme',
			pills: ['Fast API', 'Edge Ready']
		});
		expect(customSvg).toContain('Acme');
		expect(customSvg).toContain('Fast API');
		expect(customSvg).toContain('Edge Ready');
	});
});

describe('createOgImageHandler', () => {
	it('serves SVG by default and switches to PNG via svgToPng or fallbackPng when format=png', async () => {
		const svgHandler = createOgImageHandler();
		const svgRes = await svgHandler(
			createMockRequestEvent({ url: 'https://yaxa.dev/api/og?title=Hello' }) as any
		);
		expect(svgRes.status).toBe(200);
		expect(svgRes.headers.get('content-type')).toContain('image/svg+xml');

		const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
		const svgToPng = vi.fn(async () => pngBytes);
		const pngHandler = createOgImageHandler({ svgToPng });
		const pngRes = await pngHandler(
			createMockRequestEvent({ url: 'https://yaxa.dev/api/og?title=Hello&format=png' }) as any
		);
		expect(svgToPng).toHaveBeenCalledTimes(1);
		expect(pngRes.headers.get('content-type')).toBe('image/png');
		expect(new Uint8Array(await pngRes.arrayBuffer())).toEqual(pngBytes);

		const fallbackHandler = createOgImageHandler({
			format: 'png',
			fallbackPng: pngBytes
		});
		const fallbackRes = await fallbackHandler(
			createMockRequestEvent({ url: 'https://yaxa.dev/api/og?title=Fallback' }) as any
		);
		expect(fallbackRes.headers.get('content-type')).toBe('image/png');

		const explicitSvgRes = await fallbackHandler(
			createMockRequestEvent({ url: 'https://yaxa.dev/api/og?format=svg' }) as any
		);
		expect(explicitSvgRes.headers.get('content-type')).toContain('image/svg+xml');
	});
});
