#!/usr/bin/env node
/**
 * Fetches article content and assignments from UP-astro (this repo).
 * Run before build so syndicate sites show articles read-only from the source.
 *
 * CONTENT_SOURCE: URL or path to UP-astro repo
 *   - URL: https://raw.githubusercontent.com/USER/UP-astro/main
 *   - Path: ../../UP-astro (relative to this script's repo) or absolute
 * SITE_ID: which site this repo is (antidoomscroll, parentswhocare, etc.)
 */

import fs from 'fs/promises';
import { readFileSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const BLOG_DIR = path.join(REPO_ROOT, 'content', 'blog');
const ASSIGNMENTS_PATH = path.join(REPO_ROOT, 'syndicate-assignments.json');

function getSiteId() {
  if (process.env.SITE_ID) return process.env.SITE_ID;
  if (process.argv[2]) return process.argv[2];
  const cfgPath = path.join(REPO_ROOT, 'site-config.json');
  if (existsSync(cfgPath)) {
    try {
      const id = JSON.parse(readFileSync(cfgPath, 'utf-8')).id;
      if (id) return id;
    } catch {}
  }
  return '';
}

const SITE_ID = getSiteId();
const CONTENT_SOURCE = process.env.CONTENT_SOURCE || process.env.UP_ASTRO_SOURCE || '';

if (!SITE_ID) {
  console.error('Usage: SITE_ID=antidoomscroll node scripts/fetch-content.mjs');
  console.error('   or: node scripts/fetch-content.mjs antidoomscroll');
  process.exit(1);
}

async function getSourcePath() {
  if (CONTENT_SOURCE.startsWith('http')) return null;
  // Default: from syndicate-repos/SITE_ID, go up to UP-astro root
  const base = CONTENT_SOURCE || path.resolve(REPO_ROOT, '../..');
  const assignmentsPath = path.join(base, 'syndicate-assignments.json');
  const blogPath = path.join(base, 'src', 'content', 'blog');
  try {
    await fs.access(assignmentsPath);
    await fs.access(blogPath);
    return base;
  } catch {
    return null;
  }
}

async function fetchAssignmentsFromUrl(baseUrl) {
  const url = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const res = await fetch(url + 'syndicate-assignments.json');
  if (!res.ok) return {};
  return res.json();
}

async function fetchAssignmentsFromPath(basePath) {
  const fp = path.join(basePath, 'syndicate-assignments.json');
  try {
    const raw = await fs.readFile(fp, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function fetchFileFromUrl(url) {
  const res = await fetch(url);
  if (!res.ok) return null;
  return res.text();
}

async function fetchFileFromPath(filePath) {
  try {
    return await fs.readFile(filePath, 'utf-8');
  } catch {
    return null;
  }
}

async function main() {
  const baseUrl = CONTENT_SOURCE.startsWith('http') ? CONTENT_SOURCE.replace(/\/?$/, '') : null;
  const basePath = await getSourcePath();

  let allAssignments = {};
  if (baseUrl) {
    allAssignments = await fetchAssignmentsFromUrl(baseUrl);
    console.log(`Fetched assignments from ${baseUrl}`);
  } else if (basePath) {
    allAssignments = await fetchAssignmentsFromPath(basePath);
    console.log(`Using assignments from ${basePath}`);
  } else {
    console.warn('No CONTENT_SOURCE found. Use CONTENT_SOURCE=../../UP-astro or CONTENT_SOURCE=https://raw.githubusercontent.com/USER/UP-astro/main');
    console.warn('Writing empty assignments.');
  }

  const siteAssignments = Object.fromEntries(
    Object.entries(allAssignments).filter(([, sid]) => sid === SITE_ID)
  );
  const slugs = Object.keys(siteAssignments);

  await fs.mkdir(BLOG_DIR, { recursive: true });
  const existing = await fs.readdir(BLOG_DIR).catch(() => []);
  for (const f of existing) {
    if (f.endsWith('.md') || f.endsWith('.mdx')) await fs.unlink(path.join(BLOG_DIR, f)).catch(() => {});
  }
  let fetched = 0;

  for (const slug of slugs) {
    let content = null;
    if (baseUrl) {
      for (const ext of ['md', 'mdx']) {
        content = await fetchFileFromUrl(`${baseUrl}/src/content/blog/${slug}.${ext}`);
        if (content) {
          await fs.writeFile(path.join(BLOG_DIR, `${slug}.${ext}`), content);
          fetched++;
          break;
        }
      }
    } else if (basePath) {
      for (const ext of ['md', 'mdx']) {
        const fp = path.join(basePath, 'src', 'content', 'blog', `${slug}.${ext}`);
        content = await fetchFileFromPath(fp);
        if (content) {
          await fs.writeFile(path.join(BLOG_DIR, `${slug}.${ext}`), content);
          fetched++;
          break;
        }
      }
    }
  }

  await fs.writeFile(ASSIGNMENTS_PATH, JSON.stringify(siteAssignments, null, 2));
  console.log(`Site ${SITE_ID}: ${slugs.length} articles assigned, ${fetched} fetched to content/blog`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
