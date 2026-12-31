import { AttrChip, CompareButton, FavButton, GroupChips, MonThumb, StageChip, TraitChip } from "@/components/Badges";
import AdSlot from "@/components/AdSlot";
import ElementResist from "@/components/ElementResist";
import LineageTree from "@/components/LineageTree";
import EndingsPanel from "@/components/EndingsPanel";
import RouteBoard from "@/components/RouteBoard";
import { BY_SLUG, MONS, STAT_KEYS, STAT_ZH, STAGE_ORDER, ancestors, descendants, terminalForms, type Mon } from "@/lib/data";
import { enSub } from "@/lib/data";
import NotFound from "@/pages/NotFound";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation, useParams } from "wouter";

const MAX_STAT = Math.max(...MONS.map(m => Math.max(...STAT_KEYS.map(k => m.stats[k]))));

function StatRow({ label, code, v, other }: { label: string; code: string; v: number; other?: number }) {
  return (
    <div className="grid grid-cols-[52px_1fr_56px] items-center gap-3">
      <div className="mono text-[11px] text-muted-foreground">
        <span className="text-cyan-200">{code}</span>
        {label !== code && <span className="ml-1">{label}</span>}
      </div>
      <div className="relative">
        <div className="sbar"><i style={{ width: `${(v / MAX_STAT) * 100}%` }} /></div>
        {other != null && <div className="sbar b2 mt-1"><i style={{ width: `${(other / MAX_STAT) * 100}%` }} /></div>}
      </div>
      <div className="mono text-sm text-cyan-50 text-right tabular-nums">{v.toLocaleString()}</div>
    </div>
  );
}

function sortedByStage(list: Mon[]) {
  return [...list].sort((a, b) => STAGE_ORDER.indexOf(a.stageZh) - STAGE_ORDER.indexOf(b.stageZh) || a.num - b.num);
}

export default function DexDetail() {
  const { slug = "" } = useParams<{ slug: string }>();
  const mon = BY_SLUG[slug];
  const [, navigate] = useLocation();
  // 返回上次瀏覽的清單位置（含分頁與捲動）
  const backToList = () => {
    let to = "/";
    try {
      const v = sessionStorage.getItem("dd-dex-url");
      if (v && v.startsWith("/") && !v.startsWith("/dex/") && !v.startsWith("/404")) to = v;
    } catch { /* ignore */ }
    navigate(to);
  };

  useEffect(() => {
    if (mon) document.title = `${mon.zh}${enSub(mon.zh, mon.en) ? " " + mon.en : ""}｜Abiting's DigiDex 時空異客圖鑑`;
    // 離開時不清除標題，由 Layout 依下一個頁面設定
  }, [mon]);

  if (!mon) return <NotFound />;

  const sorted = [...MONS].sort((a, b) => a.num - b.num);
  const idx = sorted.findIndex(m => m.slug === mon.slug);
  const prev = sorted[(idx - 1 + sorted.length) % sorted.length];
  const next = sorted[(idx + 1) % sorted.length];
  const anc = sortedByStage(ancestors(mon.slug).map(s => BY_SLUG[s]).filter(Boolean));
  const desc = descendants(mon.slug).length;
  const terminals = terminalForms(mon.slug);

  return (
    <div className="container py-8 md:py-10">
      {/* breadcrumb + prev/next */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <button type="button" onClick={backToList} className="mono text-xs text-cyan-300 hover:text-cyan-100 flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" /> 返回圖鑑
        </button>
        <div className="flex items-center gap-2">
          <Link href={`/dex/${prev.slug}`} className="mono text-xs px-2.5 py-1.5 border border-border hover:border-cyan-400/50 text-muted-foreground hover:text-cyan-200 cut-sm max-w-[40vw] truncate">
            ← #{String(prev.num).padStart(3, "0")} {prev.zh}
          </Link>
          <Link href={`/dex/${next.slug}`} className="mono text-xs px-2.5 py-1.5 border border-border hover:border-cyan-400/50 text-muted-foreground hover:text-cyan-200 cut-sm max-w-[40vw] truncate">
            #{String(next.num).padStart(3, "0")} {next.zh} →
          </Link>
        </div>
      </div>

      {/* hero */}
      <section className="panel p-4 md:p-6 mb-6 grid md:grid-cols-[300px_minmax(0,1fr)] gap-6">
        <div className="relative">
          <MonThumb m={mon} size={300} className="mx-auto !w-full max-w-[300px] aspect-square !h-auto" />
          <div className="absolute top-2 left-2 mono text-[10px] tracking-[0.2em] text-cyan-300/70">SPECIMEN</div>
    {/* 廣告（僅桌面版） */}
    <div className="hidden lg:block mt-8 max-w-[300px] mx-auto">
      <div className="relative">
        <span className="absolute top-0 left-0 z-10 mono text-[9px] leading-tight py-0.5 px-1 border-r border-b border-slate-500/50 bg-[#08111a] text-muted-foreground">廣告</span>
        <a href="https://www.cloudways.com/en/?id=1714681" target="_blank" rel="sponsored noopener" className="manus-banner block overflow-hidden">
          <img src="/cloudways.webp" alt="Cloudways 管理式雲端主機" width={300} height={300} loading="lazy" className="w-full h-auto" />
        </a>
        {/* 廣告暫停顯示：<AdSlot />（client ca-pub-2648968341090496 / slot 3000272541） */}
      </div>
    </div>
        </div>


        <div className="flex flex-col">
          <div className="flex flex-wrap items-start gap-3">
            <div className="min-w-0">
              <p className="mono text-[11px] tracking-[0.25em] text-fuchsia-300">FIELD GUIDE ENTRY #{String(mon.num).padStart(3, "0")}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-1">
                <h1 className="display text-4xl md:text-5xl font-bold text-cyan-50 leading-tight">{mon.zh}</h1>
                <GroupChips slug={mon.slug} />
              </div>
              {enSub(mon.zh, mon.en) && <p className="mono text-lg md:text-xl text-cyan-200/90 mt-1 break-words">{mon.en}</p>}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mt-4">
            <StageChip m={mon} />
            <AttrChip m={mon} />
            {mon.typeZh && (
              <span className="chip a-None">{mon.typeZh}<span className="opacity-45">{mon.type}</span></span>
            )}
            {mon.dlc && <span className="chip a-None">DLC</span>}
          </div>

          {mon.traits.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mt-3">
              {mon.traits.map(t => <TraitChip key={t.en} t={t} />)}
              <span className="mono text-[11px] text-muted-foreground/70">轉換時約 59% 機率</span>
            </div>
          )}

          <div className="flex flex-wrap gap-2 mt-5">
            <FavButton slug={mon.slug} size="lg" />
            <CompareButton slug={mon.slug} size="lg" />
            <Link href={`/?q=${encodeURIComponent(mon.zh)}`} className="mono text-sm px-3 py-2 border border-border text-muted-foreground hover:text-cyan-200 hover:border-cyan-400/50 cut-sm">
              以「{mon.zh}」搜尋
            </Link>
          </div>

          {/* stats */}
          <div className="mt-6">
            <div className="slabel major mb-3">LV.99 能力值<span className="ml-1.5 font-normal tracking-normal opacity-70">（不包含特訓與藍字累積值）</span></div>
            <div className="space-y-2.5">
              {STAT_KEYS.map(k => <StatRow key={k} code={k} label={STAT_ZH[k]} v={mon.stats[k]} />)}
            </div>
            <ElementResist slug={mon.slug} />
          </div>

          <div className="grid grid-cols-3 gap-2 mt-5 mono text-xs">
            {[
              ["來源路線", anc.length],
              ["可達後續", desc],
              ["終點形態", terminals.length],
            ].map(([l, v]) => (
              <div key={l as string} className="panel p-2.5 text-center">
                <div className="text-cyan-100 text-lg">{v as number}</div>
                <div className="text-muted-foreground text-[10px] tracking-widest mt-0.5">{l as string}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* route board */}
      <section className="mb-10">
        <div className="mb-4">
          <div className="slabel major">進化路線圖</div>
        </div>
        <RouteBoard mon={mon} />
      </section>

      {/* endings: terminal forms + routes — temporarily hidden to keep the page compact.
          To restore, re-enable this block and <EndingsPanel root={mon} />. */}

      {/* lineage tree */}
      <section className="mb-10">
        <div className="slabel mb-3">完整進化血脈</div>
        <LineageTree root={mon} />
      </section>

      {/* ancestors — 暫時隱藏，資料（anc）保留 */}
    </div>
  );
}
