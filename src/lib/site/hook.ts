import type { RequestHandler } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import type { SiteConfig } from './config.js';
import { createRobotsHandler, type RobotsOptions } from './robots.js';
import { createSitemapHandler, type SitemapOptions } from './sitemap.js';
import { createSitemapXslHandler } from './sitemap-xsl.js';
import { createManifestHandler } from './manifest.js';
import { createOgImageHandler } from './og.js';
import { createLlmsTxtHandler, type LlmsTxtOptions } from './llms.js';
import { createSkillHandler, type SkillOptions } from './skill.js';

export const YAXA_HOOK_ROUTES = [
	'/robots.txt',
	'/sitemap.xml',
	'/sitemap.xsl',
	'/site.webmanifest',
	'/api/og',
	'/llms.txt',
	'/skill.md',
	'/.well-known/skill.md'
] as const;

export interface YaxaHookOptions {
	config: SiteConfig;
	robots?: RobotsOptions;
	sitemap?: SitemapOptions;
	llms?: LlmsTxtOptions;
	skill?: SkillOptions;
}

/**
 * Creates an all-in-one SvelteKit Server Handle Hook that automatically routes
 * /robots.txt, /sitemap.xml, /sitemap.xsl, /site.webmanifest, /api/og, /llms.txt, and /skill.md
 * directly from your site.config.ts with zero route files required!
 */
export function createYaxaHook(optionsOrConfig: SiteConfig | YaxaHookOptions): Handle {
	const options: YaxaHookOptions =
		'name' in optionsOrConfig ? { config: optionsOrConfig } : optionsOrConfig;
	const { config } = options;

	const skillHandler = createSkillHandler(options.skill || { config });
	const handlers: Record<string, RequestHandler> = {
		'/robots.txt': createRobotsHandler(options.robots || { config }),
		'/sitemap.xml': createSitemapHandler(options.sitemap || { config }),
		'/sitemap.xsl': createSitemapXslHandler({ config }),
		'/site.webmanifest': createManifestHandler({ config }),
		'/api/og': createOgImageHandler({ config }),
		'/llms.txt': createLlmsTxtHandler(options.llms || { config }),
		'/skill.md': skillHandler,
		'/.well-known/skill.md': skillHandler
	};

	return async ({ event, resolve }) => {
		const pathname = event.url.pathname;
		const routeId: string | null | undefined = event.route?.id;
		const handler = handlers[pathname];

		if (handler && routeId !== pathname) {
			return handler(event as unknown as Parameters<typeof handler>[0]);
		}

		return resolve(event);
	};
}
