// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

const siteDomain = process.env.SITE_DOMAIN || 'https://example.com';
const siteId = process.env.SITE_ID || 'default';

export default defineConfig({
	site: siteDomain,
	output: 'static',
	integrations: [sitemap()],
	vite: {
		define: {
			'import.meta.env.SITE_ID': JSON.stringify(siteId),
			'import.meta.env.SITE_DOMAIN': JSON.stringify(siteDomain),
		},
	},
});
