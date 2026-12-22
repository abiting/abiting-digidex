// Pre-renders one static HTML file per route from the dataset, for search engines.
//
//   SITE_URL=https://digidex.abiting.cc PRERENDER_OUT=dist/ghpages node scripts/prerender.mjs
//
// Output (all with trailing-slash canonical URLs):
//   dex/<slug>/index.html   475 Digimon pages (title, description, canonical, OG, crawler-visible text)
//   compare/index.html, about/index.html
//   index.html              home (canonical + og:url)
// The SPA replaces #root on load, so client-side behaviour is unchanged.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.resolve(root, process.env.PRERENDER_OUT || "dist/ghpages");
const siteUrl = (process.env.SITE_URL || "").trim().replace(/\/?$/, "/");
if (!siteUrl) {
  console.error("SITE_URL is required, e.g. SITE_URL=https://digidex.abiting.cc");
  process.exit(1);
}
const data = JSON.parse(fs.readFileSync(path.join(root, "client/src/data/digimon.json"), "utf8"));
const bySlug = Object.fromEntries(data.map(m => [m.slug, m]));
const SITE = "Abiting's DigiDex";
const GAME = "《數碼寶貝物語 時空異客》";

const esc = s =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const clamp = (s, n = 155) => (s.length <= n ? s : s.slice(0, n - 1) + "…");
const url = rel => siteUrl + rel;

// ---------- shared HTML shell ----------
const template = fs.readFileSync(path.join(out, "index.html"), "utf8");
const fallbackRe = /<!--seo:fallback-->[\s\S]*?<!--\/seo:fallback-->/;
if (!fallbackRe.test(template)) throw new Error("seo:fallback marker missing in index.html");
const HEAD_START = template.slice(0, template.indexOf("    <!--seo:schema-->"));

function page({ title, description, canonical, ogType = "website", body, jsonld, noindex = false, preload = [] }) {
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`);
  html = html.replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${esc(title)}$2`);
  html = html.replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/, `$1${esc(title)}$2`);
  html = html.replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`);
  html = html.replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`);
  html = html.replace(/(<meta\s+property="og:type"\s+content=")[^"]*(")/, `$1${ogType}$2`);
  html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${esc(canonical)}" />`);
  if (!html.includes('rel="canonical"')) {
    html = html.replace("</head>", `    <link rel="canonical" href="${esc(canonical)}" />\n  </head>`);
  }
  html = html.replace(
    /(<meta name="theme-color"[^>]*\/>)/,
    `$1\n    <meta property="og:url" content="${esc(canonical)}" />` +
      (noindex ? `\n    <meta name="robots" content="noindex" />` : ""),
  );
  if (preload.length) {
    const tags = preload.map(u => `    <link rel="preload" as="image" href="${esc(u)}" />`).join("\n");
    html = html.replace("</head>", `${tags}\n  </head>`);
  }
  if (jsonld) html = html.replace("</head>", `    <script type="application/ld+json">${JSON.stringify(jsonld)}</script>\n  </head>`);
  html = html.replace(fallbackRe, body.trim());
  html = html.replace(/\s*<script src="[^"]*\/api\/platform\/config\.js"><\/script>/, "");
  return html;
}

const write = (rel, html) => {
  const file = path.join(out, rel, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};

const reqText = e => (e.reqs?.length ? e.reqs.map(r => r.zh).join("、") : "無額外條件");
const link = (slug, label) => `<a href="${esc(url(`dex/${slug}/`))}">${esc(label)}</a>`;

const STYLE = `max-width:960px;margin:0 auto;padding:32px 16px;color:#c9f3ff;background:#05090f;font-family:system-ui,'Noto Sans TC',sans-serif;line-height:1.7`;
const wrap = inner => `      <div id="seo-fallback" style="${STYLE}">\n${inner}\n      </div>`;

// ---------- per-Digimon pages ----------
const dName = x => `${x.zh}${x.zh === x.en || x.zh.includes("（") ? "" : `（${x.en}）`}`;
const stageGroups = list => {
  const g = new Map();
  for (const x of [...list].sort((a, b) => a.num - b.num)) {
    if (!g.has(x.stageZh)) g.set(x.stageZh, []);
    g.get(x.stageZh).push(x);
  }
  return [...g.values()];
};
const evoText = (verb, list) => {
  const [first] = stageGroups(list);
  return `${verb}${dName(first[0])}等 ${first.length} 種${first[0].stageZh}${/[A-Za-z0-9]$/.test(first[0].stageZh) ? " " : ""}數碼獸。`;
};
function monDesc(m, parents) {
  const t = m.traits[0];
  const trait = t ? `，基礎性格為${t.zh}${t.zh === t.en ? "" : `（${t.en}）`}` : "";
  const head = `${dName(m)}是在${GAME}登場的${m.stageZh}、${m.attrZh ?? "無屬性"}數碼獸${trait}`;
  if (m.into.length) return `${head}，可進化成${evoText("", m.into.map(e => bySlug[e.slug]).filter(Boolean))}`;
  const ps = parents.map(p => p.from);
  if (ps.length) return `${head}，可退化成${evoText("", ps)}`;
  return `${head}。`;
}

const parentsOf = slug => data.flatMap(m => m.into.filter(e => e.slug === slug).map(e => ({ ...e, from: m })));

function monPage(m) {
  const parents = parentsOf(m.slug);
  const descs = m.into.map(e => bySlug[e.slug]).filter(Boolean);
  const desc = clamp(monDesc(m, parents));

  const title = clamp(`${m.zh}${m.zh === m.en || m.zh.includes("（") ? "" : " " + m.en}｜${m.stageZh}・${m.attrZh ?? "無屬性"}｜${SITE} 時空異客圖鑑`, 60 + 40);
  const canonical = url(`dex/${m.slug}/`);

  const stats = Object.entries(m.stats)
    .map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v.toLocaleString("en-US"))}</td></tr>`)
    .join("");
  const traits = m.traits.map(t => `${esc(t.zh)}（${esc(t.en)}）`).join("、");

  const parentHtml = parents.length
    ? `<ul>${parents
        .map(p => `<li>${link(p.from.slug, p.from.zh)}（${esc(p.from.stageZh)}）— ${esc(reqText({ reqs: p.reqs }))}</li>`)
        .join("")}</ul>`
    : "<p>這是進化路線的起點，沒有前置數碼獸。</p>";

  const descHtml = descs.length
    ? `<ul>${m.into
        .map(e => {
          const d = bySlug[e.slug];
          return d ? `<li>${link(d.slug, d.zh)}（${esc(d.stageZh)}・${esc(d.attrZh ?? "無屬性")}）— ${esc(reqText(e))}</li>` : "";
        })
        .join("")}</ul>`
    : "<p>這是進化路線的終點。</p>";

  const body = wrap(`        <nav aria-label="breadcrumb"><a href="${esc(siteUrl)}">Abiting's DigiDex</a> ／ ${esc(m.zh)}</nav>
        <h1>${esc(m.zh)} ${esc(m.en)}</h1>
        <p>${GAME}的${esc(m.stageZh)}・${esc(m.attrZh ?? "無屬性")}數碼獸${m.type ? `，${esc(m.typeZh ?? "")}${esc(m.type ? `（${m.type}）` : "")}` : ""}。圖鑑編號 #${String(m.num).padStart(3, "0")}。${m.dlc ? "（DLC 追加）" : ""}</p>
        <h2>Lv.99 能力值</h2>
        <table><tbody>${stats}</tbody></table>
        <h2>進化條件：可進化成這隻的數碼獸</h2>
        ${parentHtml}
        <h2>進化條件：由這隻可進化成的數碼獸</h2>
        ${descHtml}
        <p><a href="${esc(url(""))}">回到全圖鑑</a> ・ <a href="${esc(url("compare/"))}">能力值比較</a> ・ <a href="${esc(url("about/"))}">資料來源</a></p>`);

  const jsonld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE, item: siteUrl },
      { "@type": "ListItem", position: 2, name: m.zh, item: canonical },
    ],
  };
  const preloadImgs = [...new Set([
    m.img ? siteUrl + `digimon/${m.slug}.webp` : null,
    ...descs.slice(0, 6).map(d => (d.img ? siteUrl + `digimon/${d.slug}.webp` : null)),
    ...parents.slice(0, 4).map(x => (x.from.img ? siteUrl + `digimon/${x.from.slug}.webp` : null)),
  ].filter(Boolean))];

  return page({ title, description: desc, canonical, ogType: "article", body, jsonld, preload: preloadImgs });
}

// ---------- simple pages ----------
function simplePage(rel, { title, description, body, noindex = false }) {
  return page({ title, description, canonical: url(rel), body: wrap(body), noindex });
}

const compareHtml = simplePage("compare/", {
  title: `數碼獸能力值比較｜${SITE} 時空異客圖鑑`,
  description: clamp(`在 ${SITE} 中選擇最多 4 隻數碼獸，並排比較 Lv.99 的 HP、SP、攻擊、防禦、智力、精神、敏捷能力值，並以雷達圖呈現差異。`),
  body: `        <h1>數碼獸能力值比較</h1>\n        <p>選擇最多 4 隻${GAME}數碼獸，並排比較 Lv.99 的 HP、SP、攻擊、防禦、智力、精神、敏捷，並以雷達圖呈現差異。</p>\n        <p><a href="${esc(url(""))}">回到全圖鑑</a></p>`,
});
const aboutHtml = simplePage("about/", {
  title: `資料來源與說明｜${SITE} 時空異客圖鑑`,
  description: clamp(`Abiting's DigiDex 的資料來源（玩家社群資料、DAPI、繁體中文數碼寶貝維基）、名稱與譯名說明、已知限制與版權聲明。`),
  body: `        <h1>資料來源與說明</h1>\n        <p>${SITE} 的資料來自玩家社群整理的《數碼寶貝物語 時空異客》數碼獸資料、DAPI（digi-api.com）與繁體中文數碼寶貝維基。中文名以社群譯名為準，英文名為官方本地化名稱；個別 DLC 角色譯名可能與遊戲內不同。</p>\n        <p><a href="${esc(url(""))}">回到全圖鑑</a></p>`,
});

const favoritesHtml = simplePage("favorites/", {
  title: `我的收藏｜${SITE} 時空異客圖鑑`,
  description: clamp(`收藏的數碼獸會存在你自己的瀏覽器裡，不需要登入。`),
  noindex: true,
  body: `        <h1>我的收藏</h1>\n        <p>收藏清單存在你自己的瀏覽器裡（localStorage），不需要登入。\n        <p><a href="${esc(url(""))}">回到全圖鑑</a></p>`,
});
write("compare", compareHtml);
write("about", aboutHtml);
write("favorites", favoritesHtml);
let n = 0;
for (const m of data) {
  write(`dex/${m.slug}`, monPage(m));
  n++;
}

// home: canonical + og:url only (body already contains the full list from gen-seo)
const homeCanonical = siteUrl;
let home = fs.readFileSync(path.join(out, "index.html"), "utf8");
home = home.replace(/(<meta name="theme-color"[^>]*\/>)/, `$1\n    <meta property="og:url" content="${esc(homeCanonical)}" />`);
if (!home.includes('rel="canonical"')) {
  home = home.replace("</head>", `    <link rel="canonical" href="${esc(homeCanonical)}" />\n  </head>`);
}
home = home.replace(/\s*<script src="[^"]*\/api\/platform\/config\.js"><\/script>/, "");
fs.writeFileSync(path.join(out, "index.html"), home);

console.log(`prerendered ${n} Digimon pages + compare/ + about/ + home for ${siteUrl}`);
