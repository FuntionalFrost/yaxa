import type { RequestHandler } from '@sveltejs/kit';
import type { SiteConfig } from './config.js';

export interface SitemapImage {
	loc: string;
	title?: string;
	caption?: string;
}

export interface SitemapRoute {
	loc: string;
	lastmod?: string;
	changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
	priority?: number;
	images?: SitemapImage[];
}

export interface SitemapOptions {
	config: SiteConfig;
	/**
	 * Additional static or dynamic routes to include (e.g. /blog/[slug], /products/[id])
	 */
	dynamicRoutes?: () => Promise<SitemapRoute[]> | SitemapRoute[];
	/**
	 * Default routes to include if not providing dynamic list
	 */
	staticRoutes?: (string | SitemapRoute)[];
}

declare const __YAXA_VITE_ROUTES__: string[] | undefined;

function getAutoDiscoveredRoutes(): string[] {
	const runtimeRoutes = (globalThis as { __YAXA_STATIC_ROUTES__?: string[] })
		.__YAXA_STATIC_ROUTES__;
	if (Array.isArray(runtimeRoutes)) {
		return runtimeRoutes;
	}
	if (typeof __YAXA_VITE_ROUTES__ !== 'undefined' && Array.isArray(__YAXA_VITE_ROUTES__)) {
		return __YAXA_VITE_ROUTES__;
	}
	return [];
}

function matchesExcludePattern(path: string, patterns: string[]): boolean {
	return patterns.some((pattern) => {
		if (pattern.endsWith('*')) {
			return path.startsWith(pattern.slice(0, -1));
		}
		return path === pattern;
	});
}

/**
 * Normalizes SvelteKit `+page.svelte` file paths into clean public URL paths
 * for automatic sitemap generation, stripping route groups `(group)` and ignoring
 * private (`_`) or parameterized (`[param]`) segments.
 */
export function discoverRoutesFromPaths(
	filePaths: string[],
	options?: { exclude?: string[] }
): string[] {
	const excludePatterns = options?.exclude ?? ['/api/*', '/admin', '/admin/*'];
	const routes = new Set<string>();

	for (const rawPath of filePaths) {
		const normalized = rawPath.replace(/\\/g, '/').trim();
		if (!(normalized.endsWith('/+page.svelte') || normalized === '+page.svelte')) {
			continue;
		}

		const marker = 'src/routes/';
		const markerIdx = normalized.lastIndexOf(marker);
		let stripped =
			markerIdx !== -1
				? normalized.slice(markerIdx + marker.length)
				: normalized.replace(/^\/+/, '');
		stripped = stripped.replace(/\/?\+page\.svelte$/, '');

		const segments = stripped.split('/').filter(Boolean);
		if (segments.some((seg) => seg.startsWith('_') || seg.includes('[') || seg.includes(']'))) {
			continue;
		}

		const publicSegments = segments.filter((seg) => !/^\([^)]+\)$/.test(seg));
		const routePath = publicSegments.length === 0 ? '/' : `/${publicSegments.join('/')}`;

		if (matchesExcludePattern(routePath, excludePatterns)) {
			continue;
		}

		routes.add(routePath);
	}

	return Array.from(routes).sort((a, b) => {
		if (a === '/') return -1;
		if (b === '/') return 1;
		return a.localeCompare(b);
	});
}

function toSitemapRoute(
	route: string | SitemapRoute,
	config: SiteConfig,
	today: string
): SitemapRoute {
	const defaultFreq = config.sitemap?.changefreq || 'weekly';
	const defaultPriority = config.sitemap?.priority || 0.8;

	if (typeof route === 'string') {
		return {
			loc: route,
			changefreq: defaultFreq,
			priority: route === '/' ? 1.0 : defaultPriority,
			lastmod: today
		};
	}

	return {
		changefreq: defaultFreq,
		priority: route.loc === '/' ? 1.0 : defaultPriority,
		lastmod: today,
		...route
	};
}

export function createSitemapHandler(optionsOrConfig: SiteConfig | SitemapOptions): RequestHandler {
	const options: SitemapOptions =
		'config' in optionsOrConfig ? optionsOrConfig : { config: optionsOrConfig };
	const { config } = options;

	return async ({ url }) => {
		const baseUrl = (config.url || url.origin).replace(/\/$/, '');
		const today = new Date().toISOString().split('T')[0];

		const routeMap = new Map<string, SitemapRoute>();

		for (const autoRoute of getAutoDiscoveredRoutes()) {
			const entry = toSitemapRoute(autoRoute, config, today);
			routeMap.set(entry.loc, entry);
		}

		if (options.staticRoutes && options.staticRoutes.length > 0) {
			for (const route of options.staticRoutes) {
				const entry = toSitemapRoute(route, config, today);
				routeMap.set(entry.loc, entry);
			}
		}

		if (routeMap.size === 0) {
			routeMap.set('/', toSitemapRoute('/', config, today));
		}

		let routes = Array.from(routeMap.values());

		const dynamicResolver =
			options.dynamicRoutes || config.sitemap?.dynamicRoutes || config.sitemap?.dynamicUrls;
		if (dynamicResolver) {
			const extra = await dynamicResolver();
			routes = [...routes, ...extra];
		}

		// Filter excluded routes & ensure valid paths (strip any accidental #hashes)
		const excludePatterns = config.sitemap?.exclude || ['/api/*'];
		routes = routes
			.map((r) => ({
				...r,
				loc: r.loc.split('#')[0] // Discard any hash anchors per sitemap protocol
			}))
			.filter((r) => r.loc.length > 0)
			.filter((r) => !matchesExcludePattern(r.loc, excludePatterns));

		// Deduplicate routes
		const seen = new Set<string>();
		routes = routes.filter((r) => {
			if (seen.has(r.loc)) return false;
			seen.add(r.loc);
			return true;
		});

		const hasImages = routes.some((r) => r.images && r.images.length > 0);

		const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${hasImages ? ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : ''}>
${routes
	.map((r) => {
		const fullLoc = `${baseUrl}${r.loc.startsWith('/') ? r.loc : `/${r.loc}`}`;
		let entry = `  <url>\n    <loc>${fullLoc}</loc>`;
		if (r.lastmod) entry += `\n    <lastmod>${r.lastmod}</lastmod>`;
		if (r.changefreq) entry += `\n    <changefreq>${r.changefreq}</changefreq>`;
		if (r.priority !== undefined) entry += `\n    <priority>${r.priority.toFixed(1)}</priority>`;
		if (r.images && r.images.length > 0) {
			for (const img of r.images) {
				const imgLoc = img.loc.startsWith('http') ? img.loc : `${baseUrl}${img.loc}`;
				entry += `\n    <image:image>\n      <image:loc>${imgLoc}</image:loc>`;
				if (img.title) entry += `\n      <image:title>${img.title}</image:title>`;
				if (img.caption) entry += `\n      <image:caption>${img.caption}</image:caption>`;
				entry += `\n    </image:image>`;
			}
		}
		entry += `\n  </url>`;
		return entry;
	})
	.join('\n')}
</urlset>`;

		return new Response(xml.trim(), {
			headers: {
				'Content-Type': 'application/xml; charset=utf-8',
				'Cache-Control': 'public, max-age=3600'
			}
		});
	};
}
