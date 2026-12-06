import { describe, it, expect } from 'vitest';
import { createRobotsHandler } from './robots.js';
import { defineSiteConfig } from './config.js';

const config = defineSiteConfig({
	name: 'Yaxa',
	title: 'Yaxa UI',
	description: 'UI toolkit',
	url: 'https://yaxa.dev'
});

describe('createRobotsHandler', () => {
	it('disallows indexing in non-production environments', async () => {
		const handler = createRobotsHandler({
			config,
			isProduction: false
		});

		const response = (await handler({
			url: new URL('http://localhost:5173/robots.txt')
		} as any)) as Response;

		const body = await response.text();
		expect(response.headers.get('Content-Type')).toContain('text/plain');
		expect(body).toContain('User-agent: *');
		expect(body).toContain('Disallow: /');
		expect(body).toContain('# Non-production environment');
	});

	it('allows indexing and provides sitemap in production', async () => {
		const handler = createRobotsHandler({
			config,
			isProduction: true
		});

		const response = (await handler({
			url: new URL('https://yaxa.dev/robots.txt')
		} as any)) as Response;

		const body = await response.text();
		expect(body).toContain('User-agent: *');
		expect(body).toContain('Allow: /');
		expect(body).toContain('Disallow: /admin/');
		expect(body).toContain('Sitemap: https://yaxa.dev/sitemap.xml');
	});

	it('blocks AI web crawlers when aiCrawlers: disallow', async () => {
		const handler = createRobotsHandler({
			config,
			isProduction: true,
			aiCrawlers: 'disallow'
		});

		const response = (await handler({
			url: new URL('https://yaxa.dev/robots.txt')
		} as any)) as Response;

		const body = await response.text();
		expect(body).toContain('User-agent: GPTBot');
		expect(body).toContain('User-agent: ClaudeBot');
		expect(body).toContain('User-agent: PerplexityBot');
	});

	it('does not leak hardcoded brand URLs when config.url and origin are missing', async () => {
		const handler = createRobotsHandler({
			config: defineSiteConfig({
				name: 'Acme',
				title: 'Acme',
				description: 'Acme',
				url: ''
			}),
			isProduction: true
		});

		const response = (await handler({
			url: { hostname: 'acme.example', origin: '' }
		} as any)) as Response;

		const body = await response.text();
		expect(body).not.toContain('yaxa.vercel.app');
		expect(body).not.toContain('Sitemap:');
	});

	it('ignores SvelteKit synthetic prerender origin for adapter-static builds', async () => {
		const handler = createRobotsHandler({
			config: defineSiteConfig({
				name: 'Static App',
				title: 'Static App',
				description: 'Static App',
				url: ''
			}),
			isProduction: true
		});

		const response = (await handler({
			url: { hostname: 'sveltekit-prerender', origin: 'http://sveltekit-prerender' }
		} as any)) as Response;

		const body = await response.text();
		expect(body).not.toContain('sveltekit-prerender');
		expect(body).not.toContain('Sitemap:');
	});
});
