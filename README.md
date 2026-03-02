# Anti-Doomscroll League

Take back your attention from the scroll

Read-only syndicate site. Articles are fetched from the [UP-astro](https://github.com/your-org/UP-astro) repo at build time.

## Articles we accept

**Topics:** doomscrolling, screen-time, mental-health

See `ARTICLES_WE_ACCEPT.md` for details.

## Setup

```bash
npm install
npm run build
```

Build fetches assignments and articles from UP-astro before building.

## Local dev

```bash
CONTENT_SOURCE=../../UP-astro npm run dev
```

Or `npm run prebuild` then `npm run dev` (CONTENT_SOURCE defaults to ../../UP-astro when running locally from a sibling folder).

## Deploy (Netlify)

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Environment variables:**
  - `SITE_ID`: `antidoomscroll`
  - `SITE_DOMAIN`: `https://antidoomscrollleague.com`
  - `CONTENT_SOURCE`: `https://raw.githubusercontent.com/YOUR_ORG/UP-astro/main`
