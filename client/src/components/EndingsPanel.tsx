import { BY_SLUG, pathsTo, terminalForms, type Mon } from "@/lib/data";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { MonThumb } from "./Badges";

const PAGE = 6;

export default function EndingsPanel({ root }: { root: Mon }) {
  const ends = useMemo(() => terminalForms(root.slug).filter(m => m.slug !== root.slug), [root.slug]);
  const [open, setOpen] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [extra, setExtra] = useState<Record<string, boolean>>({});
  if (!ends.length) return null;

  return (
    <div className="panel">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="w-full flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 text-left hover:bg-cyan-400/[0.03] transition-colors"
      >
        <span className="min-w-0">
          <span className="slabel">ENDINGS · 終點形態與路線</span>
          <span className="block text-xs text-muted-foreground mt-1.5">
            這隻最終可以進化成 <span className="mono text-cyan-200">{ends.length}</span> 種究極／超究極體{open ? "，以下每種列出一條主要路線" : ""}。
          </span>
        </span>
        <span className="flex -space-x-2 ml-auto">
          {ends.slice(0, 6).map(t => (
            <span key={t.slug} className="ring-2 ring-[#0a111a] bg-[#0a111a]" title={`${t.zh} ${t.en}`}>
              <MonThumb m={t} size={34} />
            </span>
          ))}
        </span>
        <span className={"mono text-xs px-2.5 py-1 border cut-sm transition-colors " + (open ? "border-fuchsia-400/60 text-fuchsia-200" : "border-border text-cyan-200")}>
          {open ? "收起 ▲" : "展開 ▼"}
        </span>
      </button>

      {open && (
        <div className="border-t border-border p-4 space-y-2.5">
          {ends.slice(0, limit).map(t => {
            const paths = pathsTo(root.slug, t.slug, 2);
            if (!paths.length) return null;
            const shown = extra[t.slug] ? paths : paths.slice(0, 1);
            return (
              <div key={t.slug} className="flex flex-col xl:flex-row gap-3 xl:items-center border border-border/70 px-3 py-2.5">
                <Link href={`/dex/${t.slug}`} className="flex items-center gap-2.5 min-w-0 xl:w-[210px] shrink-0 group">
                  <MonThumb m={t} size={44} />
                  <span className="min-w-0">
                    <span className="display block text-sm font-semibold text-cyan-50 truncate group-hover:text-white">{t.zh}</span>
                    <span className="mono block text-[10px] text-muted-foreground truncate">{t.en} · {t.stageZh}</span>
                  </span>
                </Link>
                <div className="flex-1 space-y-1.5 min-w-0">
                  {shown.map((p, i) => (
                    <div key={i} className="flex flex-wrap items-center gap-1">
                      {p.length > 1 && <span className="mono text-[10px] text-muted-foreground mr-1">{i === 0 ? "主線" : `備線${i}`}</span>}
                      {p.map((e, j) => {
                        const m = BY_SLUG[e.slug];
                        return (
                          <span key={e.slug + j} className="flex items-center gap-1">
                            {j > 0 && <span className="text-cyan-400/70 mono text-[11px]">→</span>}
                            <Link
                              href={`/dex/${m.slug}`}
                              title={e.reqs.map(r => `• ${r.zh}\n   原文：${r.raw}`).join("\n")}
                              className={
                                "mono text-[11px] px-2 py-1 border cut-sm whitespace-nowrap " +
                                (j === p.length - 1 ? "border-fuchsia-400/60 text-fuchsia-200 bg-fuchsia-400/10" : "border-border text-cyan-100 hover:border-cyan-400/50")
                              }
                            >
                              {m.zh}
                            </Link>
                          </span>
                        );
                      })}
                    </div>
                  ))}
                  {paths.length > 1 && (
                    <button type="button" onClick={() => setExtra(x => ({ ...x, [t.slug]: !x[t.slug] }))} className="mono text-[10px] text-muted-foreground hover:text-cyan-200 underline underline-offset-2">
                      {extra[t.slug] ? "只看主線" : `顯示另一條路線（共 ${paths.length} 條）`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {ends.length > limit && (
              <button type="button" onClick={() => setLimit(limit + PAGE)} className="mono text-xs px-3 py-2 border border-border text-cyan-200 hover:border-cyan-400/50 cut-sm">
                再顯示 {Math.min(PAGE, ends.length - limit)} 種（共 {ends.length} 種）
              </button>
            )}
            <span className="mono text-[10px] text-muted-foreground">將滑鼠停在每隻數碼獸上，可看那一步的進化條件</span>
          </div>
        </div>
      )}
    </div>
  );
}
