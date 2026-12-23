import { groupsOf, imgUrl, reqShort, type Mon, type Req } from "@/lib/data";
import { favStore, compareStore, useFav, useCompare } from "@/lib/store";
import { cn } from "@/lib/utils";
import { usePersonality } from "@/components/PersonalityDialog";

export function AttrChip({ m, className }: { m: Mon; className?: string }) {
  const key = m.attr ?? "None";
  return (
    <span className={cn("chip a-" + key, className)} title={m.attr ?? "幼年期・無屬性"}>
      {m.attrZh ?? "無屬性"}
      <span className="opacity-50">{m.attr ?? "—"}</span>
    </span>
  );
}

export function StageChip({ m, className }: { m: Mon; className?: string }) {
  return (
    <span className={cn("chip a-None", className)} title={m.stage}>
      {m.stageZh}
      <span className="opacity-45">{m.stage}</span>
    </span>
  );
}

export function TraitChip({ t }: { t: { en: string; zh: string } }) {
  const { open } = usePersonality();
  return (
    <button
      type="button"
      onClick={() => open(t.en)}
      className="pchip"
      title="點擊查看個性加成表"
    >
      {t.zh}
      <span className="opacity-45">{t.en}</span>
    </button>
  );
}

export function GroupChips({ slug, className }: { slug: string; className?: string }) {
  const g = groupsOf(slug);
  if (!g.length) return null;
  return (
    <span className={cn("inline-flex flex-wrap gap-1 align-middle", className)}>
      {g.map(x => (
        <span key={x} className="gchip">{x}</span>
      ))}
    </span>
  );
}

export function DlcChip() {
  return <span className="chip a-Free">DLC</span>;
}

export function MonThumb({ m, size = 96, className }: { m: Mon; size?: number; className?: string }) {
  const url = imgUrl(m);
  return (
    <div className={cn("dexframe flex items-center justify-center overflow-hidden shrink-0", className)} style={{ width: size, height: size }}>
      {url ? (
        <img src={url} alt={m.zh} loading="lazy" decoding="async" style={{ maxWidth: size * 0.94, maxHeight: size * 0.94 }} />
      ) : (
        <span className="mono text-[10px] text-muted-foreground tracking-widest">NO IMG</span>
      )}
    </div>
  );
}

export function ReqChips({ reqs, max = 99, className }: { reqs: Req[]; max?: number; className?: string }) {
  const persona = usePersonality();
  if (!reqs.length) return null;
  const shown = reqs.slice(0, max);
  const rest = reqs.length - shown.length;
  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {shown.map((r, i) =>
        r.k === "dna" && r.parts ? (
          <span
            key={i}
            title={`原文：${r.raw}\n${r.zh}`}
            className="mono text-[11px] px-1.5 py-0.5 border text-fuchsia-300 border-fuchsia-400/30 bg-black/30 inline-flex items-center gap-1 flex-wrap"
          >
            {r.parts.map((pt, j) => (
              <span key={j} className="inline-flex items-center gap-1">
                {j > 0 && <span className="text-fuchsia-300/70">＋</span>}
                <button type="button" onClick={e => { e.preventDefault(); e.stopPropagation(); persona.open(pt.pen); }} className="pchip !text-[9px] !px-1 !py-0.5" title="點擊查看個性加成表">{pt.pzh}</button>
                <span>{pt.zh}</span>
              </span>
            ))}
          </span>
        ) : (
        <span
          key={i}
          title={`原文：${r.raw}\n${r.zh}`}
          className={cn(
            "mono text-[11px] px-1.5 py-0.5 border bg-black/30 whitespace-nowrap",
            r.k === "rank" && "text-cyan-300 border-cyan-400/30",
            r.k === "stat" && "text-emerald-300 border-emerald-400/30",
            r.k === "mode" && "text-violet-300 border-violet-400/30",
            r.k === "bonds" && "text-sky-300 border-sky-400/30",
            (r.k === "item" || r.k === "raw" || r.k === "talent") && "text-amber-300 border-amber-400/30",
          )}
        >
          {r.k === "rank" ? "AR" : null}
          {reqShort(r).replace(/^幹員 LV/, "")}
        </span>
        ),
      )}
      {rest > 0 && <span className="mono text-[11px] text-muted-foreground">+{rest}</span>}
    </div>
  );
}

export function FavButton({ slug, size = "md" }: { slug: string; size?: "sm" | "md" | "lg" }) {
  const list = useFav();
  const on = list.includes(slug);
  return (
    <button
      type="button"
      onClick={e => {
        e.preventDefault();
        e.stopPropagation();
        favStore.toggle(slug);
      }}
      aria-pressed={on}
      aria-label={on ? "取消收藏" : "加入收藏"}
      className={cn(
        "mono border transition-colors cut-sm",
        size === "lg" ? "px-3 py-2 text-sm" : "px-2 py-1 text-xs",
        on
          ? "border-fuchsia-400/70 text-fuchsia-300 bg-fuchsia-400/10"
          : "border-border text-muted-foreground hover:text-cyan-200 hover:border-cyan-400/50",
      )}
    >
      {on ? "★ 已收藏" : "☆ 收藏"}
    </button>
  );
}

export function CompareButton({ slug, size = "md" }: { slug: string; size?: "sm" | "md" | "lg" }) {
  const list = useCompare();
  const on = list.includes(slug);
  const full = list.length >= compareStore.max && !on;
  return (
    <button
      type="button"
      disabled={full}
      title={full ? `最多同時比較 ${compareStore.max} 隻` : undefined}
      onClick={e => {
        e.preventDefault();
        e.stopPropagation();
        compareStore.toggle(slug);
      }}
      aria-pressed={on}
      className={cn(
        "mono border transition-colors cut-sm disabled:opacity-40 disabled:cursor-not-allowed",
        size === "lg" ? "px-3 py-2 text-sm" : "px-2 py-1 text-xs",
        on
          ? "border-cyan-400/70 text-cyan-200 bg-cyan-400/10"
          : "border-border text-muted-foreground hover:text-cyan-200 hover:border-cyan-400/50",
      )}
    >
      {on ? "✓ 比較中" : "⇄ 比較"}
    </button>
  );
}
