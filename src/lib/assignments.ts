import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const ASSIGNMENTS_PATH = path.join(REPO_ROOT, 'syndicate-assignments.json');
const SITE_CONFIG_PATH = path.join(REPO_ROOT, 'site-config.json');
const BLOG_DIR = path.join(REPO_ROOT, 'content', 'blog');

export interface SiteConfig {
	id: string;
	domain: string;
	name: string;
	tagline: string;
	accent: string;
	footerLink: string;
	showFooterLink?: boolean;
}

export async function getSiteConfig(_siteId?: string): Promise<SiteConfig | null> {
	try {
		const raw = await fs.readFile(SITE_CONFIG_PATH, 'utf-8');
		const site = JSON.parse(raw);
		return {
			id: String(site.id),
			domain: String(site.domain),
			name: String(site.name ?? site.id),
			tagline: String(site.tagline ?? ''),
			accent: String(site.accent ?? '#166534'),
			footerLink: String(site.footerLink ?? ''),
			showFooterLink: site.showFooterLink === true,
		};
	} catch {
		return null;
	}
}

export async function getAssignments(): Promise<Record<string, string>> {
	try {
		const raw = await fs.readFile(ASSIGNMENTS_PATH, 'utf-8');
		return JSON.parse(raw) as Record<string, string>;
	} catch {
		return {};
	}
}

export async function getSlugsForSite(siteId: string): Promise<string[]> {
	const assignments = await getAssignments();
	return Object.entries(assignments)
		.filter(([, sid]) => sid === siteId)
		.map(([slug]) => slug);
}

export const getBlogDir = (): string => BLOG_DIR;
