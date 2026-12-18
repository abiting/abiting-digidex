# Deploying to GitHub Pages (pure static)

The site is a Vite + React SPA with no backend and no database. All data ships inside the JS bundle
(`client/src/data/digimon.json` is imported by `client/src/lib/data.ts`); all 472 images live in
`client/public/digimon/`. Nothing is fetched from `/api/*`, S3 or `/manus-storage/` at runtime.

## One-time setup

1. Build: `SITE_URL=https://<user>.github.io/<repo> pnpm build:ghpages`
   (for a user/organisation site or a custom domain, `SITE_URL=https://<domain>` gives base `/`).
2. Deploy: `pnpm deploy:ghpages` — force-pushes a single commit of `dist/ghpages` to the `gh-pages` branch.
3. GitHub → Settings → Pages → Source: *Deploy from a branch* → Branch `gh-pages` / `/ (root)`.

## What `build:ghpages` does

| Step | Why |
| --- | --- |
| `node scripts/gen-seo.mjs` with `SITE_URL` | Absolute `og:image` / `twitter:image`, `<link rel="canonical">`, absolute JSON-LD URLs, `sitemap.xml` (478 URLs) and `robots.txt`. |
| `vite build` with `VITE_BASE=<path>` | Project sites are served under `/<repo>/`; assets, icons, manifest and image URLs are prefixed with that base. |
| Removes `/api/platform/config.js` | Manus-hosting-only script; not used on Pages. |
| `node scripts/prerender.mjs` | Static HTML per route: `dex/<slug>/index.html` ×475, `compare/`, `about/`, `favorites/` (noindex), plus home. Each has its own title, description, trailing-slash canonical, OG tags, BreadcrumbList JSON-LD and crawler-visible text (name, stage, attribute, type, traits, Lv.99 stats, evolution requirements). The SPA replaces `#root` on load, so behaviour is unchanged. |
| `index.html` → `404.html` | Pages serves `404.html` for unknown paths, so deep links such as `/dex/agumon` still boot the SPA (with a real 404 status). |
| `.nojekyll` | Stops Jekyll from filtering files/folders that start with `_`. |

Routing uses `wouter` with `base={import.meta.env.BASE_URL}` so client-side navigation keeps the `/repo/` prefix.

## Notes

- `client/index.html` is committed with the generated SEO blocks (schema, crawler fallback, description). Regenerate after data changes with `pnpm seo` (no `SITE_URL` → relative URLs, no sitemap, which is right for Manus hosting where the gateway generates sitemap/robots).
- `sitemap.xml` / `robots.txt` are generated into `client/public/` only by the Pages build and are git-ignored there; they are not committed.
- GitHub Actions is not used (unavailable on this Manus-managed repository); the `gh-pages` branch is pushed from the local build. If Actions becomes available, a workflow running the same two commands can replace `deploy:ghpages`.
