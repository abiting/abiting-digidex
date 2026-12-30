import Fireworks from "@/components/Fireworks";
import { asset } from "@/lib/data";
import HeroTV from "@/components/HeroTV";
import { useMusicPlayer } from "@/components/MusicPlayer";
import { MonCard } from "@/components/MonCard";
import {
  ATTR_LIST, GROUP_LIST, MONS, STAGE_LIST, groupsOf, matches, type Mon,
} from "@/lib/data";
import { cn } from "@/lib/utils";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearch } from "wouter";

const PAGE_SIZE = 36;
const STORE_KEY = "dd-dex-list";
type SavedList = {
  q: string; stages: string[]; attrs: string[]; traits: string[]; groups: string[];
  dlc: "all" | "hide" | "only"; sort: SortId; page: number; scroll: number;
};
function loadSaved(): Partial<SavedList> {
  try { return JSON.parse(sessionStorage.getItem(STORE_KEY) || "{}"); } catch { return {}; }
}
const SORTS = [
  { id: "num", label: "圖鑑編號" },
  { id: "HP", label: "HP 最高" },
  { id: "SP", label: "SP 最高" },
  { id: "ATK", label: "攻擊最高" },
  { id: "DEF", label: "防禦最高" },
  { id: "INT", label: "智力最高" },
  { id: "SPI", label: "精神最高" },
  { id: "SPD", label: "敏捷最高" },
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
  const [location, navigate] = useLocation();
  // 離開清單（unmount）時 window.location 已是下一個頁面，改用清單自己的網址
  const listUrlRef = useRef("/");
  if (location === "/") listUrlRef.current = "/" + (search ? (search.startsWith("?") ? search : "?" + search) : "");
  const params = new URLSearchParams(search);
  const initialStage = params.get("stage");
  // 從怪獸頁返回時，還原上次的篩選、分頁與捲動位置
  const saved = useRef(loadSaved()).current;
  const pageParam = params.get("page");
  const initialPage = pageParam ? Math.max(0, (parseInt(pageParam, 10) || 1) - 1) : (saved.page ?? 0);
  const firstRun = useRef(true);

  const [q, setQ] = useState(params.get("q") ?? saved.q ?? "");
  const [stages, setStages] = useState<string[]>(initialStage ? [initialStage] : (saved.stages ?? []));
  const [attrs, setAttrs] = useState<string[]>(saved.attrs ?? []);
  const [traits, setTraits] = useState<string[]>(saved.traits ?? []);
  const [groups, setGroups] = useState<string[]>(saved.groups ?? []);
  const [dlc, setDlc] = useState<"all" | "hide" | "only">(saved.dlc ?? "all");
  const [sort, setSort] = useState<SortId>(SORTS.some(s => s.id === saved.sort) ? (saved.sort as SortId) : "num");
  const [page, setPage] = useState(initialPage);
  const [openFilters, setOpenFilters] = useState(false);

  // keep ?q= and ?page= in the URL so the list can be shared and browser back works
  useEffect(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (page > 0) p.set("page", String(page + 1));
    const next = p.toString();
    const now = window.location.pathname + (next ? "?" + next : "");
    if (window.location.pathname === "/" && now !== window.location.pathname + window.location.search) {
      navigate(now, { replace: true });
    }
  }, [q, page, navigate]);

  // 條件改變時回到第一頁（首次進入還原時不觸發）
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    setPage(0);
  }, [q, stages, attrs, traits, groups, dlc, sort]);

  // 儲存清單狀態，供返回時還原
  const state = { q, stages, attrs, traits, groups, dlc, sort, page };
  const stateRef = useRef(state);
  stateRef.current = state;
  const scrollRef = useRef(saved.scroll ?? 0);
  // 點擊前往怪獸頁時先鎖定捲動位置（pushState 後瀏覽器會歸零並觸發捲動事件）
  const leavingRef = useRef(false);
  const writeSaved = () => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ ...stateRef.current, scroll: scrollRef.current }));
      sessionStorage.setItem("dd-dex-url", listUrlRef.current);
    } catch { /* ignore */ }
  };
  useEffect(writeSaved, [q, stages, attrs, traits, groups, dlc, sort, page]);
  useEffect(() => {
    let t = 0;
    const onScroll = () => { if (leavingRef.current) return; scrollRef.current = window.scrollY; window.clearTimeout(t); t = window.setTimeout(writeSaved, 150); };
    const onLinkClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href^="/dex/"]');
      if (a) { scrollRef.current = window.scrollY; leavingRef.current = true; writeSaved(); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onLinkClick, true);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onLinkClick, true);
      writeSaved();
    };
  }, []);
  useEffect(() => {
    if (!saved.scroll) return;
    const id = window.setTimeout(() => window.scrollTo(0, saved.scroll!), 60);
    return () => window.clearTimeout(id);
  }, []);

  const list = useMemo(() => {
    let out: Mon[] = MONS.filter(m => {
      if (!matches(m, q)) return false;
      if (stages.length && !stages.includes(m.stageZh)) return false;
      if (attrs.length && !attrs.includes(m.attrZh ?? "無屬性")) return false;
      if (traits.length && !m.traits.some(t => traits.includes(t.zh))) return false;
      if (groups.length && !groupsOf(m.slug).some(g => groups.includes(g))) return false;
      if (dlc === "hide" && m.dlc) return false;
      if (dlc === "only" && !m.dlc) return false;
      return true;
    });
    out = [...out].sort((a, b) => {
      if (sort === "num") return a.num - b.num;
      return b.stats[sort] - a.stats[sort];
    });
    return out;
  }, [q, stages, attrs, traits, groups, dlc, sort]);

  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const slice = list.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const activeCount = stages.length + attrs.length + traits.length + groups.length + (dlc !== "all" ? 1 : 0);

  const attrItems = [...ATTR_LIST, "無屬性"];

  const heroRef = useRef<HTMLElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const tvRef = useRef<HTMLDivElement>(null);
  const player = useMusicPlayer();

  return (
    <div className="container py-8 md:py-10">
      {/* hero */}
      <section ref={heroRef} className="relative mb-8 md:mb-10">
        <HeroTV tvRef={tvRef} />
        <button
          type="button"
          onClick={player.open}
          aria-label="播放 an Endless tale"
          title="播放 an Endless tale"
          className="xl:hidden absolute right-3 top-5 h-12 w-12 rounded-full overflow-hidden ring-1 ring-cyan-300/50 shadow-[0_0_14px_rgba(53,230,255,.35)]"
        >
          <span className="disc block h-full w-full" data-on={player.playing ? "1" : "0"}>
            <img src={asset("hero-04-cd.webp")} alt="" width={400} height={400} className="h-full w-full object-cover" />
          </span>
        </button>
        <Fireworks anchorRef={h1Ref} boxRef={heroRef} avoidRef={tvRef} />
        <p className="mono text-[11px] tracking-[0.08em] text-fuchsia-300 mb-3">
          https://digidex.abiting.cc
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
          歡迎來到 Abiting's DigiDex！這是一款專屬《數碼寶貝物語 時空異客》的繁中圖鑑，共收錄 {MONS.length} 隻數碼獸的中英名稱、進化路線、進化條件、能力值、個性加成。</p>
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
              <button type="button" onClick={() => { setStages([]); setAttrs([]); setTraits([]); setGroups([]); setDlc("all"); }} className="mono text-[10px] text-fuchsia-300 hover:text-fuchsia-200">
                重置
              </button>
            )}
          </div>
          <FilterGroup title="GENERATION" items={STAGE_LIST} active={stages} onToggle={v => setStages(toggleIn(stages, v))} />
          <FilterGroup title="ATTRIBUTE" items={attrItems} active={attrs} onToggle={v => setAttrs(toggleIn(attrs, v))} />
          <FilterGroup title="GROUP" items={GROUP_LIST} active={groups} onToggle={v => setGroups(toggleIn(groups, v))} />
          <div>
            <div className="mono text-[10px] tracking-[0.2em] text-muted-foreground mb-2">VERSION</div>
            <div className="flex gap-1.5">
              {([["all", "全部"], ["hide", "排除 DLC"], ["only", "只看 DLC"]] as const).map(([k, l]) => (
                <button key={k} type="button" onClick={() => setDlc(k)} className={cn("mono text-[11px] px-2 py-1 border cut-sm", dlc === k ? "border-cyan-400/70 bg-cyan-400/15 text-cyan-100" : "border-border text-muted-foreground")}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          <a
            href="https://manus.im/invitation/TWNEAQT6C9EW6?utm_source=invitation&utm_medium=social&utm_campaign=copy_link"
            target="_blank"
            rel="noopener noreferrer"
            className="manus-banner relative hidden lg:block cut-sm overflow-hidden"
          >
            <span className="ad-badge">廣告</span>
            <img src={asset("manus-banner.webp")} alt="數碼寶貝圖鑑" width={480} height={640} loading="lazy" className="block w-full h-auto" />
          </a>

          <a
            href="https://manus.im/invitation/TWNEAQT6C9EW6?utm_source=invitation&utm_medium=social&utm_campaign=copy_link"
            target="_blank"
            rel="noopener noreferrer"
            className="manus-banner relative block lg:hidden cut-sm overflow-hidden"
          >
            <span className="ad-badge">廣告</span>
            <img src={asset("manus-banner-m.webp")} alt="數碼寶貝圖鑑" width={1100} height={619} loading="lazy" className="block w-full h-auto" />
          </a>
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
