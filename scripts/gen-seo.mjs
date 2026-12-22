// Regenerates SEO blocks in client/index.html from the dataset.
// Usage: node scripts/gen-seo.mjs
// Blocks are delimited by <!--seo:*--> markers so the rest of index.html stays editable.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const htmlPath = path.join(root, "client/index.html");
const data = JSON.parse(fs.readFileSync(path.join(root, "client/src/data/digimon.json"), "utf8"));

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const escJs = s => JSON.stringify(s).replace(/</g, "\\u003c");

const SITE = "Abiting's DigiDex";
// Public origin, e.g. SITE_URL=https://abiting.github.io/abiting-digidex
// When set: absolute og:image, canonical, sitemap.xml and robots.txt are generated. Unset: relative URLs, no sitemap.
const SITE_URL = (process.env.SITE_URL || "").trim() ? process.env.SITE_URL.trim().replace(/\/?$/, "/") : "";
const abs = p => (SITE_URL ? SITE_URL + String(p).replace(/^\//, "") : p);
const DESC = `歡迎來到 Abiting's DigiDex，這是電玩遊戲《數碼寶貝物語 時空異客》的繁中圖鑑資料庫，共收錄 ${data.length} 隻數碼獸。每隻數碼獸都提供中英雙語名稱，方便與遊戲、攻略、官方資料互相查證。進化關係以分層路線圖呈現，並完整收錄每隻數碼獸的進化條件、能力值、個性加成。`;

const graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": (SITE_URL ? SITE_URL : "/") + "#website",
      name: SITE,
      alternateName: "Abiting's DigiDex 時空異客圖鑑",
      url: SITE_URL ? SITE_URL : "/",
      inLanguage: "zh-Hant",
      publisher: { "@id": "https://abiting.cc/#person" },
    },
    {
      "@type": "Person",
      "@id": "https://abiting.cc/#person",
      name: "阿比丁",
      alternateName: ["Abiting", "abiting1998"],
      url: "https://abiting.cc",
      sameAs: ["https://abiting.cc", "https://abiurl.me", "https://github.com/abiting"],
    },
    {
      "@type": "WebApplication",
      "@id": SITE_URL ? SITE_URL : "#webapp",
      name: SITE,
      alternateName: ["Abiting's DigiDex 時空異客圖鑑", "Abiting DigiDex"],
      description: DESC,
      applicationCategory: "GameApplication",
      applicationSubCategory: "Game guide / database",
      operatingSystem: "Web Browser",
      browserRequirements: "Requires JavaScript.",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "TWD" },
      inLanguage: "zh-Hant",
      ...(SITE_URL ? { url: SITE_URL } : {}),
      author: { "@id": "https://abiting.cc/#person" },
      about: { "@id": "#videogame" },
      mainEntity: { "@id": "#digimon-list" },
      featureList: [
        `${data.length} 隻數碼獸圖鑑`,
        "中文名與官方英文名對照",
        "分層進化路線圖與進化條件",
        "Lv.99 能力值比較",
        "收藏清單",
      ],
    },
    {
      "@type": "VideoGame",
      "@id": "#videogame",
      name: "數碼寶貝物語 時空異客",
      alternateName: ["Digimon Story: Time Stranger", "デジモンストーリー タイムストレンジャー"],
      genre: "Role-playing game",
      gamePlatform: ["PlayStation 5", "Xbox Series X/S", "Windows PC", "Nintendo Switch", "Nintendo Switch 2"],
      inLanguage: "zh-TW",
      publisher: { "@type": "Organization", name: "Bandai Namco Entertainment" },
      creator: { "@type": "Organization", name: "Media.Vision" },
    },
    {
      "@type": "ItemList",
      "@id": "#digimon-list",
      name: "《數碼寶貝物語 時空異客》數碼獸列表",
      description: `《數碼寶貝物語 時空異客》全部 ${data.length} 隻數碼獸，含中文名與官方英文名。`,
      numberOfItems: data.length,
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      itemListElement: data.map(m => ({
        "@type": "ListItem",
        position: m.num,
        name: m.zh === m.en ? m.zh : `${m.zh} ${m.en}`,
        url: abs(`/dex/${m.slug}`),
      })),
    },
  ],
};

const schemaBlock = `    <script type="application/ld+json">
${JSON.stringify(graph, null, 2)}
    </script>`;

const links = data
  .map(
    m =>
      `        <li><a href="/dex/${m.slug}">${esc(m.zh)}${m.zh === m.en ? "" : " " + esc(m.en)}</a>（${esc(m.stageZh)}・${esc(m.attrZh ?? "無屬性")}）</li>`,
  )
  .join("\n");

const fallback = `      <!-- Static fallback for crawlers and no-JS visitors; replaced when the app mounts. -->
      <div id="seo-fallback" style="max-width:960px;margin:0 auto;padding:32px 16px;color:#c9f3ff;background:#05090f;font-family:system-ui,'Noto Sans TC',sans-serif;line-height:1.7">
        <h1>Abiting's DigiDex 時空異客全圖鑑</h1>
        <p>${esc(DESC)}</p>
        <nav><a href="/favorites">收藏</a>・<a href="/compare">能力值比較</a>・<a href="/about">資料來源與說明</a></nav>
        <h2>數碼獸列表（${data.length} 隻）</h2>
        <ul>
${links}
        </ul>
      </div>`;

let html = fs.readFileSync(htmlPath, "utf8");
const put = (name, content) => {
  const re = new RegExp(`(<!--seo:${name}-->)[\\s\\S]*?(<!--/seo:${name}-->)`);
  if (!re.test(html)) throw new Error(`marker ${name} not found in index.html`);
  html = html.replace(re, `$1\n${content}\n    $2`);
};
put("schema", schemaBlock);
put("fallback", fallback);
html = html.replace(
  /(<meta\s+name="description"\s+content=")[^"]*(")/,
  `$1${esc(DESC)}$2`,
);
html = html.replace(
  /(<meta\s+(?:property|name)="(?:og|twitter):description"\s+content=")[^"]*(")/g,
  `$1${esc(DESC)}$2`,
);
html = html.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${abs("/og-image.jpg")}$2`);
html = html.replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${abs("/og-image.jpg")}$2`);
html = html.replace(/\n?    <link rel="canonical" href="[^"]*" \/>/, "");
if (SITE_URL) {
  html = html.replace(/(<meta name="theme-color"[^>]*\/>)/, `$1\n    <link rel="canonical" href="${SITE_URL}" />`);
}
fs.writeFileSync(htmlPath, html);

if (SITE_URL) {
  // trailing-slash URLs (GitHub Pages folder indexes)
  const urls = ["", "compare/", "about/", ...data.map(m => `dex/${m.slug}/`)];
  const today = new Date().toISOString().slice(0, 10);
  const sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(u => `  <url><loc>${SITE_URL}${u}</loc><lastmod>${today}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`;
  fs.writeFileSync(path.join(root, "client/public/sitemap.xml"), sm);
  fs.writeFileSync(
    path.join(root, "client/public/robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`,
  );
  console.log(`sitemap.xml (${urls.length} urls) + robots.txt written for ${SITE_URL}`);
} else {
  console.log("SITE_URL not set: skipping sitemap/robots and canonical (relative URLs only)");
}
console.log(`index.html updated: ${data.length} items, description ${[...DESC].length} chars`);
