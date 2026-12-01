import { createOgImageHandler } from '#lib/site/og.js';
import { siteConfig } from '../../../site.config';

export const prerender = false;

export const GET = createOgImageHandler({
	config: siteConfig,
	fallbackPng: async ({ fetch }) => {
		const res = await fetch('/og.png');
		if (!res.ok) return null;
		return new Uint8Array(await res.arrayBuffer());
	}
});
