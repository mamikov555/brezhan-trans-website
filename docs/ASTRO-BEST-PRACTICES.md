# Astro Best Practices – Brezhan Trans Website

This project follows [Astro’s official documentation](https://docs.astro.build/en/getting-started/) and recommended patterns. Use this file as a checklist and reference.

---

## 1. Project structure

Astro expects this layout ([Project structure](https://docs.astro.build/en/basics/project-structure/)):

| Path | Purpose |
|------|--------|
| `public/` | **Unprocessed** assets: copied as-is (favicon, fonts, images you reference by URL). |
| `src/` | **Processed** source: pages, components, layouts, styles; Astro builds and optimizes these. |
| `src/pages/` | File-based routes. |
| `src/components/` | Reusable UI (Astro or framework components). |
| `src/layouts/` | Shared page shell (e.g. BaseLayout). |
| `src/styles/` | Global/shared CSS. |
| `astro.config.mjs` | Astro config. |
| `tsconfig.json` | TypeScript (recommended for editor and types). |

**This project:** Uses `src/pages`, `src/components`, `src/layouts`, `src/styles`, `public/`, `astro.config.mjs`, and `tsconfig.json` (extends `astro/tsconfigs/strict`). Structure is aligned with Astro.

---

## 2. Routing

- Routes come from **file-based routing** in `src/pages/` ([Routing](https://docs.astro.build/en/core-concepts/routing/)).
- `src/pages/index.astro` → `/`
- `src/pages/za-nas.astro` → `/za-nas`
- `src/pages/uslugi/dostavka-na-materiali.astro` → `/uslugi/dostavka-na-materiali`

Use normal `<a href="...">` for navigation (no client-side router by default). Prefetch is optional.

**This project:** Uses static pages and clean URLs; no dynamic routes. Good fit.

---

## 3. Components and layouts

- **Components** (e.g. in `src/components/`) are reusable `.astro` (or framework) pieces ([Components](https://docs.astro.build/en/core-concepts/astro-components/)).
- **Layouts** are components that wrap pages with common structure (head, header, footer, `<slot />`) ([Layouts](https://docs.astro.build/en/basics/layouts/)).

**This project:** `BaseLayout.astro` provides `<html>`, `<head>`, Header, main slot, Footer. Pages import it and wrap content. Matches Astro’s layout pattern.

---

## 4. Images

Two main options ([Images](https://docs.astro.build/en/guides/images/)):

1. **`public/`**  
   - No processing. Reference by path: `/images/...`.  
   - Use for: hero backgrounds, logos, many content images, when you don’t need build-time optimization.

2. **`src/` + `Image` component**  
   - Import image in frontmatter and use `<Image />`. Astro can optimize and generate responsive formats.  
   - Use for: above-the-fold or performance-critical images.

**This project:** Images live in `public/images/` (HeroSection, Logo, Services). Paths like `/images/HeroSection/hero-bg.jpg` are correct for `public/`. No change required; optional improvement later: move a few critical images into `src/assets` and use `<Image />` for them.

---

## 5. Styles

- Global CSS: import once in a layout (e.g. `import '../styles/global.css'`).
- Component-scoped CSS: use `<style>` in `.astro` files (scoped by default).
- Astro bundles and can minify CSS ([Styling](https://docs.astro.build/en/guides/styling/)).

**This project:** `BaseLayout` imports `global.css`; components use local `<style>`. Matches recommended approach.

---

## 6. Configuration

- **`astro.config.mjs`**  
  - Set `site: 'https://brezhantrans.bg'` for canonical URLs and sitemaps.  
  - Use `compressHTML: true` and `inlineStylesheets: 'auto'` for production.

- **`tsconfig.json`**  
  - Use at least `"extends": "astro/tsconfigs/base"`; `strict` is better for type safety.

**This project:** `site` is set, HTML compression and inline stylesheets are enabled; tsconfig extends `astro/tsconfigs/strict`. Good.

---

## 7. Scripts and interactivity

- Inline `<script>` in `.astro` is processed by Astro; it runs once when the component is on the page.
- No framework needed for light interactivity (e.g. scroll observer, toggles). Add React/Vue/etc. only if you need islands.

**This project:** BaseLayout uses a small inline script for scroll animation. Fits Astro’s “ship less JS” approach.

---

## 8. Build and deploy

- `npm run dev` – development server.
- `npm run build` – output in `dist/`.
- `npm run preview` – local preview of `dist/`.

Deploy the contents of `dist/` to any static host (Netlify, Vercel, Cloudflare Pages, etc.).

### Sitemap (SEO)

With `site` set in config, you can add the official [Sitemap integration](https://docs.astro.build/en/guides/integrations-guide/sitemap/):

```bash
npm install @astrojs/sitemap
```

In `astro.config.mjs`: add `import sitemap from '@astrojs/sitemap'` and `integrations: [sitemap()]`. Build will generate `sitemap-index.xml` and sitemaps at your site root.

**This project:** Sitemap integration is enabled; build outputs sitemaps for all static pages.

---

## Quick checklist

- [x] `public/` for static assets; `src/` for code.
- [x] `src/pages/` for routes; `src/components/` and `src/layouts/` for reuse.
- [x] One main layout (`BaseLayout`) with `<slot />`.
- [x] Image paths match `public/images/...` (with subfolders).
- [x] `site` in config; `tsconfig.json` (strict).
- [x] Sitemap: `@astrojs/sitemap` integration enabled (generates sitemap at build). Optional: add `robots.txt` in `public/` for custom crawl rules.

For more detail, use the official docs: [Getting started](https://docs.astro.build/en/getting-started/) and the linked guides above.
