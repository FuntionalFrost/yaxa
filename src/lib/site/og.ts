import type { RequestHandler } from '@sveltejs/kit';
import { computeProjectBadge, type SiteConfig } from './config.js';

export interface OgImageOptions {
	config?: SiteConfig;
	/** Default response format when `?format=` is omitted (`'svg'` | `'png'`). */
	format?: 'svg' | 'png';
	/** Optional footer pill labels rendered in the bottom-right of the SVG card. */
	pills?: string[];
	/** Optional runtime SVG -> PNG rasterizer (e.g. `@resvg/resvg-js` or `sharp`). */
	svgToPng?: (svg: string) => Promise<Uint8Array> | Uint8Array;
	/**
	 * Optional pre-rendered PNG bytes or loader served when PNG format is requested
	 * and `svgToPng` is not provided or throws.
	 */
	fallbackPng?:
		| Uint8Array
		| ((ctx: {
				fetch: typeof globalThis.fetch;
				url: URL;
		  }) => Promise<Uint8Array | null> | Uint8Array | null);
}

const escapeXml = (unsafe: string) =>
	unsafe
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
	const words = text.trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return [''];

	const lines: string[] = [];
	let current = '';

	for (const word of words) {
		const candidate = current ? `${current} ${word}` : word;
		if (candidate.length <= maxChars) {
			current = candidate;
		} else {
			if (current) {
				lines.push(current);
				if (lines.length === maxLines) {
					const lastIdx = lines.length - 1;
					const truncated = lines[lastIdx].slice(0, Math.max(1, maxChars - 1)).trimEnd();
					lines[lastIdx] = `${truncated}…`;
					return lines;
				}
			}
			current = word.length > maxChars ? `${word.slice(0, Math.max(1, maxChars - 1))}…` : word;
		}
	}

	if (current && lines.length < maxLines) {
		lines.push(current);
	}
	return lines;
}

export interface OgImageParams {
	title: string;
	description?: string;
	siteName?: string;
	badge?: string;
	tag?: string;
	theme?: 'dark' | 'light';
	url?: string;
	pills?: string[];
}

export function generateOgSvg(params: OgImageParams): string {
	const isDark = params.theme !== 'light';
	const bgGradientStart = isDark ? '#09090b' : '#fafafa';
	const bgGradientEnd = isDark ? '#18181b' : '#f4f4f5';
	const cardBg = isDark ? 'rgba(18, 18, 20, 0.92)' : 'rgba(255, 255, 255, 0.96)';
	const cardBorder = isDark ? 'rgba(39, 39, 42, 0.85)' : 'rgba(228, 228, 231, 0.95)';
	const titleColor = isDark ? '#fafafa' : '#09090b';
	const descColor = isDark ? '#a1a1aa' : '#52525b';
	const svelteFlame1 = '#ff3e00';
	const svelteFlame2 = '#ea580c';
	const metaColor = isDark ? '#a1a1aa' : '#52525b';

	const rawTitle = params.title || 'Welcome';
	const rawDesc = params.description || 'Fast, beautiful, accessible web applications.';
	const safeSiteName = escapeXml(params.siteName || 'App');
	const safeBadge = params.badge ? escapeXml(params.badge) : null;
	const safeTag = params.tag ? escapeXml(params.tag) : '';
	const safeUrl = escapeXml(params.url ? params.url.replace(/^https?:\/\//, '') : '');
	const pills = (params.pills ?? []).slice(0, 2);

	const titleLines = wrapLines(rawTitle, 36, 2);
	const descLines = wrapLines(rawDesc, 72, 2);

	const titleTspans = titleLines
		.map((line, idx) => `<tspan x="0" dy="${idx === 0 ? 0 : 54}">${escapeXml(line)}</tspan>`)
		.join('');
	const descStartY = titleLines.length > 1 ? 104 : 60;
	const descTspans = descLines
		.map((line, idx) => `<tspan x="0" dy="${idx === 0 ? 0 : 32}">${escapeXml(line)}</tspan>`)
		.join('');

	const badgeWidth = safeBadge ? Math.max(90, safeBadge.length * 8.5 + 24) : 0;
	const badgeX = 960 - badgeWidth;

	return `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bgGradientStart}"/>
      <stop offset="100%" stop-color="${bgGradientEnd}"/>
    </linearGradient>
    <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${svelteFlame1}"/>
      <stop offset="100%" stop-color="${svelteFlame2}"/>
    </linearGradient>
    <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${svelteFlame1}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${svelteFlame2}" stop-opacity="0.08"/>
    </linearGradient>
    <filter id="blurFilter" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="90"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#bgGrad)"/>

  <!-- Glowing Orbs -->
  <circle cx="160" cy="140" r="300" fill="url(#glowGrad)" filter="url(#blurFilter)"/>
  <circle cx="1060" cy="490" r="320" fill="url(#glowGrad)" filter="url(#blurFilter)"/>

  <!-- Card Outer Shadow & Container -->
  <rect x="60" y="60" width="1080" height="510" rx="28" fill="${cardBg}" stroke="${cardBorder}" stroke-width="2"/>

  <!-- Top Bar: Logo & Badge -->
  <g transform="translate(120, 125)">
    <!-- Yaxa Svelte-Style Dual-Tone Ribbon Icon -->
    <g transform="translate(0, -2) scale(0.44)">
      <path d="M24 24 L76 76" stroke="url(#brandGrad)" stroke-width="22" stroke-linecap="round"/>
      <path d="M76 24 L56 44 M44 56 L24 76" stroke="url(#brandGrad)" stroke-width="22" stroke-linecap="round"/>
      <path d="M24 24 L76 76" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
      <path d="M76 24 L58 42 M42 58 L24 76" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
    </g>

    <!-- Site Name & Tag -->
    <text x="54" y="27" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="24" font-weight="700" fill="${titleColor}">${safeSiteName}</text>
    <rect x="140" y="5" width="114" height="28" rx="14" fill="rgba(255, 62, 0, 0.12)" stroke="rgba(255, 62, 0, 0.35)" stroke-width="1"/>
    <text x="197" y="23" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="600" fill="#ff6a00" text-anchor="middle">${safeTag}</text>

    <!-- Badge -->
    ${
			safeBadge
				? `
    <rect x="${badgeX}" y="2" width="${badgeWidth}" height="32" rx="16" fill="rgba(255, 62, 0, 0.15)" stroke="rgba(255, 62, 0, 0.4)" stroke-width="1"/>
    <text x="${badgeX + badgeWidth / 2}" y="23" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="600" fill="#ff6a00" text-anchor="middle">${safeBadge}</text>
    `
				: ''
		}
  </g>

  <!-- Middle: Title & Description -->
  <g transform="translate(120, 240)">
    <text x="0" y="0" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="44" font-weight="800" fill="${titleColor}" letter-spacing="-0.03em">${titleTspans}</text>
    <text x="0" y="${descStartY}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="22" font-weight="400" fill="${descColor}">${descTspans}</text>
  </g>

  <!-- Bottom: Badges Pill & Domain -->
  <g transform="translate(120, 475)">
    <line x1="0" y1="0" x2="960" y2="0" stroke="${cardBorder}" stroke-width="1"/>
    <circle cx="6" cy="32" r="4" fill="${svelteFlame1}"/>
    <text x="20" y="38" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="17" font-weight="500" fill="${metaColor}">${safeUrl}</text>

    <!-- Pills -->
    ${
			pills.length > 0
				? `<g transform="translate(680, 18)">
      ${pills
				.map((pill, idx) => {
					const x = idx * 144;
					return `<rect x="${x}" y="0" width="136" height="28" rx="6" fill="${isDark ? '#27272a' : '#e4e4e7'}"/>
      <text x="${x + 68}" y="18" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="600" fill="${titleColor}" text-anchor="middle">${escapeXml(pill)}</text>`;
				})
				.join('\n      ')}
    </g>`
				: ''
		}
  </g>
</svg>`;
}

export function createOgImageHandler(options?: OgImageOptions): RequestHandler {
	const cacheHeaders = {
		'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400'
	};

	return async ({ url, fetch }) => {
		let searchParams: URLSearchParams;
		try {
			searchParams = url.searchParams;
		} catch {
			// SvelteKit prerender crawler forbids accessing url.searchParams during static build checks.
			searchParams = new URLSearchParams();
		}

		const requestedFormat = searchParams.get('format')?.toLowerCase();
		const targetFormat =
			requestedFormat === 'png' || requestedFormat === 'svg'
				? requestedFormat
				: (options?.format ?? 'svg');

		const title = searchParams.get('title') || options?.config?.title || 'Welcome';
		const description =
			searchParams.get('description') ||
			options?.config?.description ||
			'Fast, accessible web applications.';
		const badge =
			searchParams.get('badge') ||
			(options?.config?.project ? computeProjectBadge(options.config.project) : undefined);
		const tag = searchParams.get('tag') || undefined;
		const theme = (searchParams.get('theme') as 'dark' | 'light') || 'dark';
		const siteName = searchParams.get('site') || options?.config?.name || 'App';
		const siteUrl = options?.config?.url || url.origin;

		const svg = generateOgSvg({
			title,
			description,
			siteName,
			badge,
			tag,
			theme,
			url: siteUrl,
			pills: options?.pills
		});

		if (targetFormat === 'png') {
			if (options?.svgToPng) {
				try {
					const pngBytes = await options.svgToPng(svg);
					return new Response(new Uint8Array(pngBytes), {
						headers: {
							'Content-Type': 'image/png',
							...cacheHeaders
						}
					});
				} catch {
					// Fall through to fallbackPng or SVG gracefully
				}
			}

			if (options?.fallbackPng) {
				try {
					const rawFallback =
						typeof options.fallbackPng === 'function'
							? await options.fallbackPng({ fetch, url })
							: options.fallbackPng;
					if (rawFallback && rawFallback.byteLength > 0) {
						return new Response(new Uint8Array(rawFallback), {
							headers: {
								'Content-Type': 'image/png',
								...cacheHeaders
							}
						});
					}
				} catch {
					// Fall through to SVG gracefully
				}
			}
		}

		return new Response(svg, {
			headers: {
				'Content-Type': 'image/svg+xml; charset=utf-8',
				...cacheHeaders
			}
		});
	};
}
