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
// 404 回退頁：不讓搜尋引擎收錄，也不指向首頁 canonical（避免被當成首頁重複內容）
const notFound = html
  .replace(/<title>[^<]*<\/title>/, "<title>找不到頁面｜Abiting's DigiDex</title>")
  .replace(/<link\s+rel="canonical"[^>]*>/i, "")
  .replace(/<meta\s+name="description"[^>]*>/i, '<meta name="robots" content="noindex">');
fs.writeFileSync(path.join(out, "404.html"), notFound);
const host = new URL(siteUrl).host;
if (!/\.(github|manus)/.test(host) && !host.endsWith("github.io")) fs.writeFileSync(path.join(out, "CNAME"), host + "\n");
fs.writeFileSync(path.join(out, ".nojekyll"), "");

// 舊 slug 轉址頁（GitHub Pages 無法送出 301，改用 meta refresh + JS 立即轉址）
const LEGACY_SLUGS = {
  "aero-v-dramon": "aeroveedramon",
  "agnimon": "agunimon",
  "ancient-wisemon": "ancientwisemon",
  "anomalocarimon": "scorpiomon",
  "archnemon": "arukenimon",
  "armadimon": "armadillomon",
  "armagemon": "armageddemon",
  "atlur-kabuterimon": "megakabuterimon",
  "avenge-kidmon": "avengekidmon",
  "bakumon": "tapirmon",
  "bancho-leomon": "bancholeomon",
  "bao-hackmon": "baohuckmon",
  "beel-starmon": "beelstarmon",
  "beelzebumon-blast-mode": "beelzemon-blast-mode",
  "beelzebumon": "beelzemon",
  "belial-vamdemon": "malomyotismon",
  "big-mamemon": "bigmamemon",
  "black-king-numemon": "blackkingnumemon",
  "black-tailmon": "blackgatomon",
  "blue-meramon": "bluemeramon",
  "bubbmon": "pabumon",
  "calamaramon": "calmaramon",
  "caprimon": "kapurimon",
  "catch-mamemon": "catchmamemon",
  "centalmon": "centarumon",
  "cerberumon-werewolf-mode": "cerberusmon-werewolf-mode",
  "cerberumon": "cerberusmon",
  "chaos-dukemon": "chaosgallantmon",
  "chimairamon": "kimeramon",
  "chrysalimon": "kurisarimon",
  "clavis-angemon": "clavisangemon",
  "craniummon": "craniamon",
  "crossmon": "eaglemon",
  "cyclomon": "cyclonemon",
  "dagomon": "dragomon",
  "dark-super-starmon": "darksuperstarmon",
  "death-meramon": "skullmeramon",
  "delumon": "deramon",
  "demon": "creepymon",
  "diablomon": "diaboromon",
  "dinohumon": "dinohyumon",
  "doruguremon": "dorugreymon",
  "dracumon": "dracmon",
  "duftmon-leopard-mode": "leopardmon-leopard-mode",
  "duftmon": "leopardmon",
  "dukemon-crimson-mode": "gallantmon-crimson-mode",
  "dukemon": "gallantmon",
  "enbarrmon-craniummon": "craniamon-enbarrmon",
  "ex-tyranomon": "extyrannomon",
  "fantomon": "phantomon",
  "fladramon": "flamedramon",
  "gaioumon": "gaiomon",
  "ganimon": "crabmon",
  "garummon": "kendogarurumon",
  "geo-greymon": "geogreymon",
  "gerbemon": "garbagemon",
  "goburimon": "goblimon",
  "goddramon": "goldramon",
  "gold-numemon": "goldnumemon",
  "gottsumon": "gotsumon",
  "grace-novamon": "gracenovamon",
  "gran-kuwagamon": "grankuwagamon",
  "grand-dracumon": "grandracmon",
  "grand-locomon": "groundlocomon",
  "grappu-leomon": "grapleomon",
  "great-gryzmon": "greatgrizzlymon",
  "griffomon": "gryphonmon",
  "growmon": "growlmon",
  "gryzmon": "grizzlymon",
  "hackmon": "huckmon",
  "hangyomon": "divermon",
  "herakle-kabuterimon": "herculeskabuterimon",
  "hi-andromon": "hiandromon",
  "hippogriffomon": "hippogryphonmon",
  "holsmon": "halsemon",
  "holy-angemon": "magnaangemon",
  "holydramon": "magnadramon",
  "hououmon": "phoenixmon",
  "hyougamon": "hyogamon",
  "ice-devimon": "icedevimon",
  "insekimon": "meteormon",
  "jumbo-gamemon": "jumbogamemon",
  "jyureimon": "cherrymon",
  "kaiser-greymon": "emperorgreymon",
  "karatuki-numemon": "shellnumemon",
  "king-etemon": "kingetemon",
  "lady-devimon": "ladydevimon",
  "lilimon": "lillymon",
  "loader-leomon": "loaderleomon",
  "lord-knightmon": "lordknightmon",
  "lotusmon": "lotosmon",
  "mach-gaogamon": "machgaogamon",
  "magna-garurumon-detached": "magnagarurumon-detached",
  "magna-garurumon": "magnagarurumon",
  "magna-kidmon": "magnakidmon",
  "mammon": "mammothmon",
  "marin-angemon": "marineangemon",
  "master-blimpmon": "masterblimpmon",
  "matadrmon": "matadormon",
  "mechanorimon": "mekanorimon",
  "medieval-dukemon": "medievalgallantmon",
  "mega-seadramon": "megaseadramon",
  "megalo-growmon": "wargrowlmon",
  "mercurymon": "merukimon",
  "metal-etemon": "metaletemon",
  "metal-garurumon": "metalgarurumon",
  "metal-greymon": "metalgreymon",
  "metal-mamemon": "metalmamemon",
  "metal-seadramon": "metalseadramon",
  "metal-tyranomon": "metaltyrannomon",
  "millenniumon": "millenniummon",
  "minotaurmon": "minotarumon",
  "mirage-gaogamon-burst-mode": "miragegaogamon-burst-mode",
  "mirage-gaogamon": "miragegaogamon",
  "mochimon": "motimon",
  "mugendramon": "machinedramon",
  "mushmon": "mushroomon",
  "nanomon": "datamon",
  "octmon": "octomon",
  "ofanimon": "ophanimon",
  "omega-shoutmon": "omnishoutmon",
  "omegamon-zwart": "omnimon-zwart",
  "omegamon": "omnimon",
  "orgemon": "ogremon",
  "panjyamon": "iceleomon",
  "pegasmon": "pegasusmon",
  "piccolomon": "piximon",
  "pico-devimon": "demidevimon",
  "piemon": "piedmon",
  "pile-volcamon": "pilevolcanomon",
  "pinochimon": "puppetmon",
  "piyomon": "biyomon",
  "platinum-numemon": "platinumnumemon",
  "platinum-scumon": "platinumsukamon",
  "plotmon": "salamon",
  "prince-mamemon": "princemamemon",
  "pukamon": "bukamon",
  "pumpmon": "pumpkinmon",
  "pyocomon": "yokomon",
  "ranamon": "lanamon",
  "rapidmon-perfect": "rapidmon",
  "ravmon-burst-mode": "ravemon-burst-mode",
  "ravmon": "ravemon",
  "revolmon": "deputymon",
  "rize-greymon": "rizegreymon",
  "rust-tyranomon": "rusttyrannomon",
  "saber-leomon": "saberleomon",
  "saint-galgomon": "megagargomon",
  "savior-hackmon": "saviorhuckmon",
  "scumon": "sukamon",
  "shakomon": "syakomon",
  "shawujinmon": "shaujinmon",
  "shine-greymon-burst-mode": "shinegreymon-burst-mode",
  "shine-greymon": "shinegreymon",
  "titamon-skull-baluchimon": "titamon-skullbaluchimon",
  "skull-baluchimon": "skullbaluchimon",
  "skull-greymon": "skullgreymon",
  "skull-mammon": "skullmammothmon",
  "skull-satamon": "skullsatamon",
  "slash-angemon": "slashangemon",
  "sleipmon": "kentaurosmon",
  "snow-goburimon": "snowgoblimon",
  "sorcerimon": "sorcermon",
  "super-starmon": "superstarmon",
  "susanoomon": "susanomon",
  "tailmon": "gatomon",
  "tiger-vespamon": "tigervespamon",
  "toy-agumon": "toyagumon",
  "tuchidarumon": "mudfrigimon",
  "tunomon": "tsunomon",
  "tyilinmon": "chirinmon",
  "tyranomon": "tyrannomon",
  "tyrant-kabuterimon": "tyrantkabuterimon",
  "tyumon": "chuumon",
  "ulforce-v-dramon": "ulforceveedramon",
  "ultimate-brachiomon": "ultimatebrachiomon",
  "undead-plutomon": "zombieplutomon",
  "v-dramon": "veedramon",
  "v-mon": "veemon",
  "valdurmon": "varodurumon",
  "vamdemon": "myotismon",
  "vegimon": "vegiemon",
  "venom-vamdemon": "venommyotismon",
  "volcamon": "volcanomon",
  "vritramon": "burninggreymon",
  "war-greymon": "wargreymon",
  "waru-seadramon": "waruseadramon",
  "wendimon": "wendigomon",
  "were-garurumon": "weregarurumon",
  "wizarmon": "wizardmon",
  "wolfmon": "lobomon",
  "xv-mon": "exveemon",
  "yatagaramon": "crowmon",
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
