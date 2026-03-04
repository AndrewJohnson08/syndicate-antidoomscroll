# Anti-Doomscroll League

Take back your attention from the scroll

Read-only syndicate site. Articles are fetched from the [UP-astro](https://github.com/AndrewJohnson08/UP-astro) repo at build time.

## Articles we accept

**Topics:** doomscrolling, screen-time, mental-health

See `ARTICLES_WE_ACCEPT.md` for details.

## Setup

```bash
npm install
npm run build
```

Build fetches assignments and articles from the content repo before building.

## Local dev

```bash
npm run dev
```

Runs prebuild (fetch content from parent repo) then starts the dev server.

## Deploy (Netlify)

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Environment variables:**
  - `SITE_ID`: `antidoomscroll`
  - `SITE_DOMAIN`: `https://antidoomscrollleague.com`
  - `CONTENT_SOURCE`: `https://raw.githubusercontent.com/AndrewJohnson08/UP-astro/main`
