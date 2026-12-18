import { BY_SLUG, pathsTo, terminalForms, type Mon } from "@/lib/data";
import { useState } from "react";
import { Link } from "wouter";
import { MonThumb } from "./Badges";

export default function RoutesToEnds({ root }: { root: Mon }) {
  const ends = terminalForms(root.slug).filter(m => m.slug !== root.slug);
  const [limit, setLimit] = useState(8);
  if (!ends.length) return null;
  return (
    <div>
      <div className="space-y-2.5">
        {ends.slice(0, limit).map(t => {
          const paths = pathsTo(root.slug, t.slug, 2);
          if (!paths.length) return null;
          return (
            <div key={t.slug} className="panel p-3 flex flex-col xl:flex-row gap-3 xl:items-center">
              <Link href={`/dex/${t.slug}`} className="flex items-center gap-2.5 min-w-0 xl:w-[210px] shrink-0 group">
                <MonThumb m={t} size={48} />
                <span className="min-w-0">
                  <span className="display block text-sm font-semibold text-cyan-50 truncate group-hover:text-white">{t.zh}</span>
                  <span className="mono block text-[10px] text-muted-foreground truncate">{t.en} · {t.stageZh}</span>
                </span>
              </Link>
              <div className="flex-1 space-y-1.5 min-w-0">
                {paths.map((p, i) => (
                  <div key={i} className="flex flex-wrap items-center gap-1">
                    <span className="mono text-[10px] text-muted-foreground mr-1">路線{i + 1}</span>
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
                <p className="mono text-[10px] text-muted-foreground">將滑鼠停在每隻數碼獸上，可看那一步的進化條件</p>
              </div>
            </div>
          );
        })}
      </div>
      {ends.length > limit && (
        <button type="button" onClick={() => setLimit(limit + 8)} className="mt-3 mono text-xs px-3 py-2 border border-border text-cyan-200 hover:border-cyan-400/50 cut-sm">
          再顯示 {Math.min(8, ends.length - limit)} 條終點路線（共 {ends.length} 條）
        </button>
      )}
    </div>
  );
}
