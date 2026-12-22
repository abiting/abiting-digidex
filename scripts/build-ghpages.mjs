// Builds a pure-static copy of the site for GitHub Pages.
//
//   SITE_URL=https://digidex.abiting.cc pnpm build:ghpages          (default)
//   SITE_URL=https://<user>.github.io/<repo> pnpm build:ghpages     (project site: base = "/<repo>/")
//
// What it does (in order):
//   1. Runs scripts/gen-seo.mjs with SITE_URL -> absolute og:image / canonical / JSON-LD URLs,
//      client/public/sitemap.xml and client/public/robots.txt.
//   2. vite build with VITE_BASE (sub-path when hosted under /<repo>/) into dist/ghpages.
//   3. Pre-renders static HTML for every route (scripts/prerender.mjs):
//        dex/<slug>/index.html x475, compare/, about/, home.
//   4. Post-processes dist/ghpages:
//        - removes Manus-only <script src="/api/platform/config.js">
//        - copies index.html -> 404.html so unknown paths fall back to the SPA
//        - adds .nojekyll and CNAME
//   4. Prints the next step (pnpm deploy:ghpages pushes dist/ghpages to the gh-pages branch).
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteUrl = (process.env.SITE_URL || "https://digidex.abiting.cc").trim().replace(/\/?$/, "/");
process.env.SITE_URL = siteUrl;
const url = new URL(siteUrl);
const base = url.pathname === "/" ? "/" : url.pathname;
const outDir = "dist/ghpages";

const run = (cmd, extraEnv = {}) => execSync(cmd, { cwd: root, stdio: "inherit", env: { ...process.env, ...extraEnv } });

console.log(`> gen-seo (SITE_URL=${siteUrl})`);
run("node scripts/gen-seo.mjs");
console.log(`> vite build (base=${base}, out=${outDir})`);
run("npx vite build", { VITE_BASE: base });
const built = path.resolve(root, "dist/public");
if (fs.existsSync(path.resolve(root, outDir))) fs.rmSync(path.resolve(root, outDir), { recursive: true });
fs.renameSync(built, path.resolve(root, outDir));

const out = path.resolve(root, outDir);
const idxPath = path.join(out, "index.html");
let html = fs.readFileSync(idxPath, "utf8");
const before = html.length;
html = html.replace(/\s*<script src="[^"]*\/api\/platform\/config\.js"><\/script>/, "");
if (html.length === before) console.warn("! platform config script not found in index.html (already removed?)");
fs.writeFileSync(idxPath, html);
console.log(`> prerender (SITE_URL=${siteUrl})`);
execSync("node scripts/prerender.mjs", { cwd: root, stdio: "inherit", env: { ...process.env, PRERENDER_OUT: outDir, SITE_URL: siteUrl } });
html = fs.readFileSync(idxPath, "utf8");
fs.writeFileSync(path.join(out, "404.html"), html);
const host = new URL(siteUrl).host;
if (!/\.(github|manus)/.test(host) && !host.endsWith("github.io")) fs.writeFileSync(path.join(out, "CNAME"), host + "\n");
fs.writeFileSync(path.join(out, ".nojekyll"), "");

// 舊 slug 轉址頁（GitHub Pages 無法送出 301，改用 meta refresh + JS 立即轉址）
const LEGACY_SLUGS = {
  andiramon: "antylamon",
  "tonosama-gekomon": "shogungekomon",
  "agumon-yuki-no-kizuna": "agumon-bond-of-bravery",
  "gabumon-yujo-no-kizuna": "gabumon-bond-of-friendship",
  yukidarumon: "frigimon",
  "chronomon": "chronomon-holy-mode",
  "chronomon-destroy": "chronomon-destroy-mode",
  "bacchusmon-drunk": "bacchusmon-drunk-mode",
  "cherubimon-vice": "cherubimon-black",
  "cherubimon-virtue": "cherubimon-good",
  "magna-garurumon-separation": "magna-garurumon-detached",
  "omnimon-mm-merciful-mode": "omnimon-merciful-mode",
  "skull-baluchimon-titamon": "titamon-skull-baluchimon",
};
for (const [from, to] of Object.entries(LEGACY_SLUGS)) {
  const dir = path.join(out, "dex", from);
  fs.mkdirSync(dir, { recursive: true });
  const target = `${siteUrl}dex/${to}/`;
  fs.writeFileSync(
    path.join(dir, "index.html"),
    `<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8">
<meta name="robots" content="noindex"><link rel="canonical" href="${target}">
<meta http-equiv="refresh" content="0; url=${target}">
<title>${to}</title>
<script>location.replace("${siteUrl.replace(/\/$/, "")}/dex/${to}/" + location.search + location.hash)</script>
</head><body><p>已移至 <a href="${target}">${target}</a></p></body></html>\n`,
  );
}
console.log(`> legacy redirects: ${Object.keys(LEGACY_SLUGS).join(", ")}`);

const assets = path.join(out, "assets");
const png = fs.readdirSync(assets).find(f => f.startsWith("platform") && f.endsWith(".js"));
console.log(`\nGitHub Pages build ready: ${out}`);
console.log(`  base path : ${base}`);
console.log(`  sitemap   : ${siteUrl}sitemap.xml`);
console.log(`  next      : pnpm deploy:ghpages  (pushes ${outDir} to the "gh-pages" branch)`);
if (png) console.log(`  note      : platform/*.js from Manus hosting is unused on Pages and can be ignored.`);
