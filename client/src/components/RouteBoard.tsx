import { BY_SLUG, FROM, STAGE_ORDER, type Edge, type Mon } from "@/lib/data";
import { enSub } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { AttrChip, MonThumb, ReqChips, StageChip } from "./Badges";

function stageKey(m: Mon) {
  const i = STAGE_ORDER.indexOf(m.stageZh);
  return i < 0 ? 99 : i;
}

function groupByStage<T extends { m: Mon }>(items: T[]) {
  const map = new Map<string, T[]>();
  for (const it of [...items].sort((a, b) => stageKey(a.m) - stageKey(b.m) || a.m.num - b.m.num)) {
    const k = it.m.stageZh;
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(it);
  }
  return Array.from(map.entries());
}

function MiniCard({ m, reqs, caption }: { m: Mon; reqs?: Edge["reqs"]; caption?: string }) {
  return (
    <Link href={`/dex/${m.slug}`} className="panel panel-hover flex flex-col gap-2 p-2.5 group">
      <div className="flex items-center gap-2.5 min-w-0">
        <MonThumb m={m} size={52} />
        <div className="min-w-0">
          <div className="display text-[13px] font-semibold text-cyan-50 truncate group-hover:text-white leading-tight">{m.zh}</div>
          {enSub(m.zh, m.en) && <div className="mono text-[10px] text-muted-foreground truncate">{m.en}</div>}
        </div>
      </div>
      <div className="flex flex-wrap gap-1">
        <AttrChip m={m} className="!text-[10px] !px-1.5 !py-1" />
      </div>
      {reqs && reqs.length > 0 && (
        <div className="border-t border-border/70 pt-1.5">
          {caption && <div className="mono text-[9px] tracking-[0.2em] text-fuchsia-300/80 mb-1">{caption}</div>}
          <ReqChips reqs={reqs} max={6} />
        </div>
      )}
    </Link>
  );
}

function StageLabel({ zh, n }: { zh: string; n: number }) {
  return (
    <div className="flex items-center gap-2 mb-2">
      <span className="mono text-[11px] text-cyan-200">{zh}</span>
      <span className="mono text-[10px] text-muted-foreground">×{n}</span>
      <span className="flex-1 h-px bg-gradient-to-r from-cyan-400/30 to-transparent" />
    </div>
  );
}

function Arrow({ dir, className }: { dir: "l" | "r"; className?: string }) {
  return (
    <div className={cn("flex items-center justify-center text-cyan-300/80", className)} aria-hidden>
      <span className="mono text-lg">{dir === "l" ? "◀" : "▶"}</span>
    </div>
  );
}

export default function RouteBoard({ mon }: { mon: Mon }) {
  const parents = (FROM[mon.slug] ?? []).map(p => ({
    m: BY_SLUG[p.slug],
    reqs: p.reqs,
  })).filter(p => p.m);
  const kids = mon.into.map(e => ({ m: BY_SLUG[e.slug], reqs: e.reqs })).filter(k => k.m);

  const parentGroups = groupByStage(parents);
  const kidGroups = groupByStage(kids);

  return (
    <div className="grid gap-4 lg:gap-5 lg:grid-cols-[minmax(0,0.9fr)_auto_minmax(0,1.7fr)] items-start min-w-0 [&>*]:min-w-0">
      {/* parents */}
      <div className="route-col min-w-0">
        <div className="slabel mb-3">可退化成</div>
        {parents.length === 0 ? (
          <div className="panel p-4 mono text-xs text-muted-foreground">這是進化路線的起點</div>
        ) : (
          <div className="lg:overflow-x-auto no-scrollbar lg:-mx-1 lg:px-1 pb-2">
            <div className="flex flex-col lg:flex-row gap-4 lg:min-w-max">
              {parentGroups.map(([stage, items]) => (
                <div key={stage} className="w-full lg:w-[260px] shrink-0">
                  <StageLabel zh={stage} n={items.length} />
                  <div className="space-y-2">
                    {items.map(({ m, reqs }) => <MiniCard key={m.slug} m={m} reqs={reqs} caption="成為本體所需條件" />)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* current */}
      <div className="panel p-4 text-center w-full lg:w-[220px] lg:sticky lg:top-20 order-first lg:order-none hl border-cyan-400/50">
        <div className="mono text-[10px] tracking-[0.25em] text-fuchsia-300 mb-2">CURRENT TARGET</div>
        <div className="flex justify-center">
          <MonThumb m={mon} size={132} />
        </div>
        <div className="display mt-3 text-lg font-bold text-white leading-tight">{mon.zh}</div>
        {enSub(mon.zh, mon.en) && <div className="mono text-[11px] text-muted-foreground">{mon.en}</div>}
        <div className="flex flex-wrap justify-center gap-1 mt-2">
          <StageChip m={mon} className="!text-[10px] !px-1.5 !py-1" />
          <AttrChip m={mon} className="!text-[10px] !px-1.5 !py-1" />
        </div>
      </div>

      {/* children */}
      <div className="route-col min-w-0">
        <div className="slabel mb-3">可進化成</div>
        {kids.length === 0 ? (
          <div className="panel p-4 mono text-xs text-muted-foreground">這是進化路線的終點</div>
        ) : (
          <div className="lg:overflow-x-auto no-scrollbar lg:-mx-1 lg:px-1 pb-2">
            <div className="flex flex-col lg:flex-row gap-4 lg:min-w-max">
              {kidGroups.map(([stage, items]) => (
                <div key={stage} className="w-full lg:w-[260px] shrink-0">
                  <StageLabel zh={stage} n={items.length} />
                  <div className="space-y-2">
                    {items.map(({ m, reqs }) => <MiniCard key={m.slug} m={m} reqs={reqs} caption="進化條件" />)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
