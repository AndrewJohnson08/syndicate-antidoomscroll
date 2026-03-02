import type { APIRoute } from 'astro';

export const GET: APIRoute = () => {
	const siteDomain = import.meta.env.SITE_DOMAIN || 'https://example.com';
	const sitemapUrl = `${siteDomain}/sitemap-index.xml`;
	return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
		},
	});
};
