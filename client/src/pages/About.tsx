import { MONS } from "@/lib/data";
import { asset } from "@/lib/data";
import { Link } from "wouter";

const SOURCES = [
  {
    name: "社群拆包資料（Time Stranger Complete Digimon List）",
    url: "https://digimondex-production.up.railway.app/",
    desc: "本圖鑑的核心資料：475 隻數碼獸、1,116 條進化線、成長期、屬性、個性、類型、Lv.99 能力值與進化條件（幹員等級、能力值門檻、DNA 合體進化、模式變化、道具需求）。英文名沿用官方式本地化名稱。",
  },
  {
    name: "DAPI（digi-api.com）",
    url: "https://digi-api.com/",
    desc: "補齊部分社群拆包沒有圖片的數碼獸（官方設定圖，約 31 隻），以及作為日後補設定描述的參考來源。它不是為這款遊戲設計的，所以不會用它覆蓋遊戲內數值。",
  },
  {
    name: "數碼寶貝維基（Fandom 繁中版）",
    url: "https://digimon.fandom.com/zh/wiki/",
    desc: "繁體中文名稱的主要來源（以《數碼寶貝物語：時空異客》數碼寶貝列表為對照），並以 zh-tw 字體變體取得繁體字形。",
  },
];

export default function About() {
  const dlc = MONS.filter(m => m.dlc).length;
  return (
    <div className="container py-8 md:py-10 max-w-4xl">
      <p className="mono text-[11px] tracking-[0.25em] text-fuchsia-300 mb-2">&gt; MODULE // INFO</p>
      <h1 className="display text-3xl md:text-5xl font-bold text-cyan-50">資料來源與說明</h1>

      <section className="panel p-5 mt-6">
        <h2 className="slabel mb-4">DATA SOURCES</h2>
        <div className="space-y-5">
          {SOURCES.map((s, i) => (
            <div key={s.url} className="grid grid-cols-[32px_minmax(0,1fr)] gap-3">
              <span className="mono text-cyan-300/80 text-sm">0{i + 1}</span>
              <div>
                <a href={s.url} target="_blank" rel="noreferrer" className="display font-semibold text-cyan-100 hover:text-white underline underline-offset-4 decoration-cyan-400/40">{s.name}</a>
                <p className="text-sm text-muted-foreground leading-relaxed mt-1.5">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel p-5 mt-5">
        <h2 className="slabel mb-4">ABOUT THE AUTHOR · 關於作者</h2>
        <div className="flex flex-col sm:flex-row gap-4 sm:items-center text-sm text-muted-foreground leading-relaxed">
          <img src={asset("icon-192.png")} alt="阿比丁" width={72} height={72} className="h-[72px] w-[72px] border border-border cut-sm shrink-0" />
          <div className="space-y-2">
            <p>
              <strong className="text-cyan-200 font-medium">阿比丁（Abiting）</strong>：熱愛 ACG 與數碼寶貝系列的開發者，製作各種免費線上工具與粉絲資料庫。
            </p>
            <p className="mono text-xs flex flex-wrap gap-x-4 gap-y-1">
              <a href="https://abiting.cc" rel="me noopener" target="_blank" className="text-cyan-300 hover:text-cyan-100 underline underline-offset-2">abiting.cc</a>
              <a href="https://abiurl.me" rel="me noopener" target="_blank" className="text-cyan-300 hover:text-cyan-100 underline underline-offset-2">abiurl.me</a>
              <a href="https://github.com/abiting" rel="me noopener" target="_blank" className="text-cyan-300 hover:text-cyan-100 underline underline-offset-2">github.com/abiting</a>
            </p>
          </div>
        </div>
      </section>

      <section className="panel p-5 mt-5">
        <h2 className="slabel mb-4">COVERAGE</h2>
        <ul className="text-sm text-muted-foreground space-y-2 leading-relaxed">
          <li>• 收錄 <span className="mono text-cyan-200">{MONS.length}</span> 隻數碼獸，其中 DLC 追加 <span className="mono text-cyan-200">{dlc}</span> 隻。</li>
          <li>• 每隻數碼獸都並列<strong className="text-cyan-200 font-medium">中文名</strong>與<strong className="text-cyan-200 font-medium">官方英文名</strong>，方便與遊戲、攻略或官方資料互相查證。</li>
          <li>• 進化條件都附「原文」，在條件標籤上停留即可看到英文原文（例如 Agent Rank 3+、DNA Digivolution）。</li>
          <li>• {MONS.length} 隻數碼獸全部都有圖片。</li>
        </ul>
      </section>

      <section className="panel p-5 mt-5">
        <h2 className="slabel mb-4">KNOWN CAVEATS</h2>
        <ul className="text-sm text-muted-foreground space-y-2 leading-relaxed">
          <li>• <strong className="text-cyan-100 font-medium">中文譯名</strong>：以繁中社群資料為準，少數 DLC 數碼獸（例如 24 隻 DLC 追加角色）的譯名是依系列慣例翻譯，可能與遊戲內實際譯名不同。</li>
          <li>• <strong className="text-cyan-100 font-medium">個性（Trait）</strong>：社群整理的分類名稱，中文為直譯（例如 Daring＝勇敢），僅供參考。</li>
          <li>• <strong className="text-cyan-100 font-medium">幹員等級（Agent Rank）</strong>：原文是 Agent Rank，遊戲內實際稱呼請以繁中版本為準。</li>
          <li>• <strong className="text-cyan-100 font-medium">絆技能條件</strong>：例如「46 Bonds of Valor skills」，依原文直譯為絆技能條件。</li>
          <li>• 拆包資料無法保證 100% 正確；若有錯誤，歡迎回報 Digimondex 的 GitHub 或自行修正本專案資料檔。</li>
        </ul>
      </section>

      <section className="panel p-5 mt-5">
        <h2 className="slabel mb-4">LEGAL</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          本網站為非官方、非商業的粉絲作品，與 Bandai Namco Entertainment、東映動畫及相關權利人沒有任何關係，也不代表其立場。
          Digimon™ 及所有相關角色版權屬 Akiyoshi Hongo、Toei Animation、Bandai Namco Entertainment Inc. 所有。圖片取自遊戲素材與 Digimon Reference Book，
          版權屬各自權利人，僅供同好查詢使用。如有權利人要求，將移除相關內容。
        </p>
      </section>

      <Link href="/" className="inline-block mt-6 mono text-xs text-cyan-300 border border-cyan-400/40 px-3 py-2 cut-sm">返回圖鑑</Link>
    </div>
  );
}
