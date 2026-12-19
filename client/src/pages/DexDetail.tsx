import { AttrChip, CompareButton, FavButton, MonThumb, StageChip, TraitChip } from "@/components/Badges";
import LineageTree from "@/components/LineageTree";
import EndingsPanel from "@/components/EndingsPanel";
import RouteBoard from "@/components/RouteBoard";
import { BY_SLUG, MONS, STAT_KEYS, STAT_ZH, STAGE_ORDER, ancestors, descendants, terminalForms, type Mon } from "@/lib/data";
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
    if (mon) document.title = `${mon.zh} ${mon.en}｜Abiting's DigiDex 時空異客圖鑑`;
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
          <div className="absolute bottom-2 right-2 mono text-[10px] tracking-[0.2em] text-fuchsia-300/80">#{String(mon.num).padStart(3, "0")}</div>
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-start gap-3">
            <div className="min-w-0">
              <p className="mono text-[11px] tracking-[0.25em] text-fuchsia-300">FIELD GUIDE ENTRY #{String(mon.num).padStart(3, "0")}</p>
              <h1 className="display text-4xl md:text-5xl font-bold text-cyan-50 leading-tight mt-1">{mon.zh}</h1>
              <p className="mono text-lg md:text-xl text-cyan-200/90 mt-1 break-words">{mon.en}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mt-4">
            <StageChip m={mon} />
            <AttrChip m={mon} />
            {mon.dlc && <span className="chip a-Free">DLC</span>}
            {mon.typeZh && (
              <span className="chip a-None" title={mon.type ?? undefined}>{mon.typeZh}<span className="opacity-45">{mon.type}</span></span>
            )}
          </div>

          {mon.traits.length > 0 && (
            <p className="mono text-xs text-muted-foreground mt-2.5" title="社群拆包資料，非官方公布">
              {mon.traits.map((t, i) => (
                <span key={t.en}>
                  {i > 0 && <span className="opacity-50"> / </span>}
                  <span className="text-purple-300">{t.zh}</span>{" "}
                  <span className="opacity-50">{t.en}</span>
                </span>
              ))}
              <span className="opacity-60">（轉換時約 59% 機率）</span>
            </p>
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
            <div className="slabel mb-3">STATS · Lv.99 能力值</div>
            <div className="space-y-2.5">
              {STAT_KEYS.map(k => <StatRow key={k} code={k} label={STAT_ZH[k]} v={mon.stats[k]} />)}
            </div>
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
          <div className="slabel">EVOLUTION ROUTE · 進化路線圖</div>
        </div>
        <RouteBoard mon={mon} />
      </section>

      {/* endings: terminal forms + routes — temporarily hidden to keep the page compact.
          To restore, re-enable this block and <EndingsPanel root={mon} />. */}

      {/* lineage tree */}
      <section className="mb-10">
        <div className="slabel mb-3">FULL LINEAGE · 完整進化血脈</div>
        <LineageTree root={mon} />
      </section>

      {/* ancestors */}
      {anc.length > 0 && (
        <section className="mb-6">
          <div className="slabel mb-3">ANCESTRY · 可進化成這隻的來源路線 · {anc.length}</div>
          <div className="flex flex-wrap gap-2">
            {anc.map(a => (
              <Link key={a.slug} href={`/dex/${a.slug}`} className="mono text-[11px] px-2 py-1.5 border border-border hover:border-cyan-400/50 text-muted-foreground hover:text-cyan-200 cut-sm">
                <span className="text-cyan-300/80">#{String(a.num).padStart(3, "0")}</span> {a.zh}
                <span className="opacity-50 ml-1">{a.stageZh}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
