// Builds a pure-static copy of the site for GitHub Pages.
//
//   SITE_URL=https://<user>.github.io/<repo> pnpm build:ghpages
//   SITE_URL=https://digidex.example.com pnpm build:ghpages   (custom domain / user site: base = "/")
//
// What it does (in order):
//   1. Runs scripts/gen-seo.mjs with SITE_URL -> absolute og:image / canonical / JSON-LD URLs,
//      client/public/sitemap.xml and client/public/robots.txt.
//   2. vite build with VITE_BASE (sub-path when hosted under /<repo>/) into dist/ghpages.
//   3. Post-processes dist/ghpages:
//        - removes Manus-only <script src="/api/platform/config.js">
//        - copies index.html -> 404.html so deep links (/dex/agumon) fall back to the SPA
//        - adds .nojekyll so files/folders starting with "_" are served as-is
//   4. Prints the next step (pnpm deploy:ghpages pushes dist/ghpages to the gh-pages branch).
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteUrl = (process.env.SITE_URL || "").trim().replace(/\/?$/, "/");
if (!siteUrl) {
  console.error("SITE_URL is required, e.g. SITE_URL=https://abiting.github.io/abiting-digidex pnpm build:ghpages");
  process.exit(1);
}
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
fs.writeFileSync(path.join(out, "404.html"), html);
fs.writeFileSync(path.join(out, ".nojekyll"), "");

const assets = path.join(out, "assets");
const png = fs.readdirSync(assets).find(f => f.startsWith("platform") && f.endsWith(".js"));
console.log(`\nGitHub Pages build ready: ${out}`);
console.log(`  base path : ${base}`);
console.log(`  sitemap   : ${siteUrl}sitemap.xml`);
console.log(`  next      : pnpm deploy:ghpages  (pushes ${outDir} to the "gh-pages" branch)`);
if (png) console.log(`  note      : platform/*.js from Manus hosting is unused on Pages and can be ignored.`);
