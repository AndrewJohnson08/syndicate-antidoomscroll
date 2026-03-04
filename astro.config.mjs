// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let siteDomain = process.env.SITE_DOMAIN;
let siteId = process.env.SITE_ID;
if (!siteDomain || !siteId) {
  try {
    const cfg = JSON.parse(readFileSync(path.join(__dirname, 'site-config.json'), 'utf-8'));
    siteDomain = siteDomain || cfg.domain;
    siteId = siteId || cfg.id;
  } catch {}
}
siteDomain = siteDomain || 'https://example.com';
siteId = siteId || 'default';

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
