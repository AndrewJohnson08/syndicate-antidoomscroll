import rss from '@astrojs/rss';
import { getSlugsForSite, getBlogDir, getSiteConfig } from '../lib/assignments.js';
import fs from 'fs/promises';
import path from 'path';

const siteId = import.meta.env.SITE_ID || 'default';

export async function GET() {
	const siteConfig = await getSiteConfig(siteId);
	const siteDomain = siteConfig?.domain ?? import.meta.env.SITE_DOMAIN ?? 'https://example.com';
	const siteName = siteConfig?.name ?? 'Blog';
	const tagline = siteConfig?.tagline ?? '';

	const slugs = await getSlugsForSite(siteId);
	const blogDir = getBlogDir();

	const items = [];
	for (const slug of slugs) {
		let fp = null;
		for (const ext of ['md', 'mdx']) {
			try {
				await fs.access(path.join(blogDir, `${slug}.${ext}`));
				fp = path.join(blogDir, `${slug}.${ext}`);
				break;
			} catch {
				//
			}
		}
		if (!fp) continue;
		const raw = await fs.readFile(fp, 'utf-8');
		const titleM = raw.match(/^title:\s*(.+)$/m);
		const descM = raw.match(/^description:\s*(.+)$/m);
		const dateM = raw.match(/^pubDate:\s*(.+)$/m);
		items.push({
			title: titleM ? titleM[1].trim().replace(/^["']|["']$/g, '') : slug,
			description: descM ? descM[1].trim().replace(/^["']|["']$/g, '') : '',
			pubDate: dateM ? new Date(dateM[1].trim()) : new Date(),
			link: `${siteDomain}/blog/${slug}/`,
		});
	}

	items.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

	return rss({
		title: siteName,
		description: tagline || `${siteName} articles`,
		site: siteDomain,
		items,
	});
}
