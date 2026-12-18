import Fireworks from "@/components/Fireworks";
import { MonCard } from "@/components/MonCard";
import {
  ATTR_LIST, MONS, STAGE_LIST, TRAIT_LIST, matches, type Mon,
} from "@/lib/data";
import { cn } from "@/lib/utils";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearch } from "wouter";

const PAGE_SIZE = 36;
const SORTS = [
  { id: "num", label: "圖鑑編號" },
  { id: "name", label: "英文名 A→Z" },
  { id: "zh", label: "中文名（筆畫）" },
  { id: "HP", label: "HP 最高" },
  { id: "ATK", label: "攻擊 最高" },
  { id: "INT", label: "智力 最高" },
  { id: "SPD", label: "敏捷 最高" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

function toggleIn<T>(arr: T[], v: T) {
  return arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
}

function FilterGroup({ title, items, active, onToggle }: { title: string; items: string[]; active: string[]; onToggle: (v: string) => void }) {
  return (
    <div>
      <div className="mono text-[10px] tracking-[0.2em] text-muted-foreground mb-2">{title}</div>
      <div className="flex flex-wrap gap-1.5">
        {items.map(it => {
          const on = active.includes(it);
          return (
            <button
              key={it}
              type="button"
              onClick={() => onToggle(it)}
              aria-pressed={on}
              className={cn(
                "mono text-[11px] px-2 py-1 border transition-colors cut-sm",
                on ? "border-cyan-400/70 bg-cyan-400/15 text-cyan-100" : "border-border text-muted-foreground hover:text-cyan-200 hover:border-cyan-400/40",
              )}
            >
              {it}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function DexList() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const params = new URLSearchParams(search);
  const initialQ = params.get("q") ?? "";
  const initialStage = params.get("stage");

  const [q, setQ] = useState(initialQ);
  const [stages, setStages] = useState<string[]>(initialStage ? [initialStage] : []);
  const [attrs, setAttrs] = useState<string[]>([]);
  const [traits, setTraits] = useState<string[]>([]);
  const [dlc, setDlc] = useState<"all" | "hide" | "only">("all");
  const [sort, setSort] = useState<SortId>("num");
  const [page, setPage] = useState(0);
  const [openFilters, setOpenFilters] = useState(false);

  // keep ?q= in the URL so searches can be shared
  useEffect(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    const next = p.toString();
    const now = window.location.pathname + (next ? "?" + next : "");
    if (window.location.pathname === "/" && now !== window.location.pathname + window.location.search) {
      navigate(now, { replace: true });
    }
  }, [q, navigate]);

  useEffect(() => setPage(0), [q, stages, attrs, traits, dlc, sort]);

  const list = useMemo(() => {
    let out: Mon[] = MONS.filter(m => {
      if (!matches(m, q)) return false;
      if (stages.length && !stages.includes(m.stageZh)) return false;
      if (attrs.length && !attrs.includes(m.attrZh ?? "無屬性")) return false;
      if (traits.length && !m.traits.some(t => traits.includes(t.zh))) return false;
      if (dlc === "hide" && m.dlc) return false;
      if (dlc === "only" && !m.dlc) return false;
      return true;
    });
    out = [...out].sort((a, b) => {
      if (sort === "num") return a.num - b.num;
      if (sort === "name") return a.en.localeCompare(b.en);
      if (sort === "zh") return a.zh.localeCompare(b.zh, "zh-Hant");
      return b.stats[sort] - a.stats[sort];
    });
    return out;
  }, [q, stages, attrs, traits, dlc, sort]);

  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const slice = list.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const activeCount = stages.length + attrs.length + traits.length + (dlc !== "all" ? 1 : 0);

  const attrItems = [...ATTR_LIST, "無屬性"];

  const heroRef = useRef<HTMLElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);

  return (
    <div className="container py-8 md:py-10">
      {/* hero */}
      <section ref={heroRef} className="relative mb-8 md:mb-10">
        <Fireworks anchorRef={h1Ref} boxRef={heroRef} />
        <p className="mono text-[11px] tracking-[0.25em] text-fuchsia-300 mb-3">
          &gt; FIELD GUIDE LOADED // {MONS.length} ENTRIES · {MONS.reduce((n, m) => n + m.into.length, 0)} EVOLUTION LINKS
        </p>
        <h1 ref={h1Ref} className="text-cyan-50">
          <span className="display block text-4xl md:text-6xl font-bold tracking-tight leading-[1.05]">
            <span className="glitch" data-text="Abiting's DigiDex">Abiting's DigiDex</span>
          </span>
          <span className="display block text-xl md:text-3xl font-semibold tracking-[0.12em] mt-3 text-cyan-200">
            時空異客全圖鑑
          </span>
        </h1>
        <p className="mt-4 max-w-2xl text-sm md:text-base text-muted-foreground leading-relaxed">
          歡迎來到 Abiting's DigiDex，這是電玩遊戲《數碼寶貝物語：時空異客》的繁中圖鑑資料庫，共收錄 475 隻數碼獸。每隻數碼獸都提供<strong className="text-cyan-200 font-medium">中英雙語名稱</strong>，方便與遊戲、攻略、官方資料互相查證。
          進化關係以分層路線圖呈現，進化條件與能力值完整且一目瞭然。
        </p>
      </section>

      {/* search bar */}
      <div className="panel p-3 md:p-4 mb-6 flex flex-col md:flex-row gap-3 md:items-center">
        <label className="relative flex-1 flex items-center">
          <Search className="absolute left-3 h-4 w-4 text-cyan-300/70" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="搜尋：亞古獸 / Agumon / 021"
            className="w-full bg-black/40 border border-border focus:border-cyan-400/70 outline-none pl-9 pr-9 py-2.5 mono text-sm text-cyan-50 placeholder:text-muted-foreground/70"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} className="absolute right-2 p-1 text-muted-foreground hover:text-cyan-200" aria-label="清除搜尋">
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setOpenFilters(v => !v)}
            className={cn("mono text-xs px-3 py-2.5 border cut-sm flex items-center gap-2 lg:hidden", activeCount ? "border-cyan-400/60 text-cyan-200" : "border-border text-muted-foreground")}
          >
            <SlidersHorizontal className="h-4 w-4" /> 篩選{activeCount ? `（${activeCount}）` : ""}
          </button>
          <select
            value={sort}
            onChange={e => setSort(e.target.value as SortId)}
            className="mono text-xs bg-black/40 border border-border px-3 py-2.5 text-cyan-100 outline-none focus:border-cyan-400/70"
            aria-label="排序"
          >
            {SORTS.map(s => (
              <option key={s.id} value={s.id} className="bg-[#0a1119]">{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-[240px_minmax(0,1fr)] gap-6">
        {/* filters */}
        <aside className={cn("panel p-4 space-y-5 self-start lg:sticky lg:top-20", openFilters ? "block" : "hidden lg:block")}>
          <div className="flex items-center justify-between">
            <span className="slabel">FILTER</span>
            {activeCount > 0 && (
              <button type="button" onClick={() => { setStages([]); setAttrs([]); setTraits([]); setDlc("all"); }} className="mono text-[10px] text-fuchsia-300 hover:text-fuchsia-200">
                重置
              </button>
            )}
          </div>
          <FilterGroup title="成長期 STAGE" items={STAGE_LIST} active={stages} onToggle={v => setStages(toggleIn(stages, v))} />
          <FilterGroup title="屬性 ATTRIBUTE" items={attrItems} active={attrs} onToggle={v => setAttrs(toggleIn(attrs, v))} />
          <FilterGroup title="個性 TRAIT" items={TRAIT_LIST.map(t => t.zh)} active={traits} onToggle={v => setTraits(toggleIn(traits, v))} />
          <div>
            <div className="mono text-[10px] tracking-[0.2em] text-muted-foreground mb-2">DLC</div>
            <div className="flex gap-1.5">
              {([["all", "全部"], ["hide", "排除 DLC"], ["only", "只看 DLC"]] as const).map(([k, l]) => (
                <button key={k} type="button" onClick={() => setDlc(k)} className={cn("mono text-[11px] px-2 py-1 border cut-sm", dlc === k ? "border-cyan-400/70 bg-cyan-400/15 text-cyan-100" : "border-border text-muted-foreground")}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* results */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <span className="mono text-xs text-muted-foreground">
              <span className="text-cyan-200">{list.length}</span> / {MONS.length} 筆結果
            </span>
            <span className="mono text-xs text-muted-foreground">PAGE {page + 1}/{pages}</span>
          </div>
          {slice.length ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {slice.map(m => <MonCard key={m.slug} m={m} />)}
            </div>
          ) : (
            <div className="panel p-10 text-center">
              <p className="mono text-cyan-200">NO DATA FOUND</p>
              <p className="text-sm text-muted-foreground mt-2">找不到符合條件的數碼獸，試試更換關鍵字或篩選條件。</p>
            </div>
          )}
          {pages > 1 && (
            <nav className="flex items-center justify-center gap-2 mt-8 flex-wrap" aria-label="分頁">
              <button type="button" disabled={page === 0} onClick={() => { setPage(p => p - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="mono text-xs px-3 py-2 border border-border disabled:opacity-30 cut-sm">← 上一頁</button>
              {Array.from({ length: pages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => { setPage(i); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  aria-current={i === page ? "page" : undefined}
                  className={cn("mono text-xs w-9 h-9 border cut-sm", i === page ? "border-cyan-400/70 bg-cyan-400/15 text-cyan-100" : "border-border text-muted-foreground hover:text-cyan-200")}
                >
                  {i + 1}
                </button>
              ))}
              <button type="button" disabled={page >= pages - 1} onClick={() => { setPage(p => p + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="mono text-xs px-3 py-2 border border-border disabled:opacity-30 cut-sm">下一頁 →</button>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
