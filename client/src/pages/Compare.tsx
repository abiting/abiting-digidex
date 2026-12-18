import { AttrChip, MonThumb, StageChip, TraitChip } from "@/components/Badges";
import { BY_SLUG, MONS, STAT_KEYS, STAT_ZH, matches, type Mon } from "@/lib/data";
import { compareStore, useCompare } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Plus, X } from "lucide-react";
import { useMemo, useState } from "react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { Link } from "wouter";

const COLORS = ["#35e6ff", "#ff3fd8", "#b6ff3b", "#ffb020"];
const MAX_STAT = Math.max(...MONS.map(m => Math.max(...STAT_KEYS.map(k => m.stats[k]))));

function Picker({ onPick }: { onPick: (m: Mon) => void }) {
  const [q, setQ] = useState("");
  const res = useMemo(() => (q ? MONS.filter(m => matches(m, q)).slice(0, 8) : []), [q]);
  return (
    <div className="relative">
      <input
        value={q}
        onChange={e => setQ(e.target.value)}
        placeholder="加入數碼獸比較：中文名 / English / 編號"
        className="w-full bg-black/40 border border-border focus:border-cyan-400/70 outline-none px-3 py-2.5 mono text-sm text-cyan-50 placeholder:text-muted-foreground/70"
      />
      {res.length > 0 && (
        <ul className="absolute z-30 left-0 right-0 top-full mt-1 panel max-h-80 overflow-auto">
          {res.map(m => (
            <li key={m.slug}>
              <button type="button" onClick={() => { onPick(m); setQ(""); }} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-cyan-400/10 text-left">
                <MonThumb m={m} size={36} />
                <span className="min-w-0 flex-1">
                  <span className="display block text-sm text-cyan-50 truncate">{m.zh}</span>
                  <span className="mono block text-[10px] text-muted-foreground truncate">{m.en} · #{String(m.num).padStart(3, "0")}</span>
                </span>
                <Plus className="h-4 w-4 text-cyan-300" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Compare() {
  const slugs = useCompare();
  const list = slugs.map(s => BY_SLUG[s]).filter(Boolean) as Mon[];

  const radar = STAT_KEYS.map(k => {
    const row: Record<string, number | string> = { stat: k };
    for (const m of list) row[m.en] = m.stats[k];
    return row;
  });

  return (
    <div className="container py-8 md:py-10">
      <p className="mono text-[11px] tracking-[0.25em] text-fuchsia-300 mb-2">&gt; MODULE // COMPARE</p>
      <h1 className="display text-3xl md:text-5xl font-bold text-cyan-50">能力值比較</h1>
      <p className="text-sm text-muted-foreground mt-2">任選最多 4 隻數碼獸並排比較 Lv.99 能力值。清單存在這台裝置的瀏覽器中。</p>

      <div className="panel p-3 md:p-4 mt-6 mb-6 max-w-2xl"><Picker onPick={m => compareStore.add(m.slug)} /></div>

      {list.length === 0 ? (
        <div className="panel p-10 text-center">
          <p className="mono text-cyan-200">NO SPECIMENS SELECTED</p>
          <p className="text-sm text-muted-foreground mt-2">從上方搜尋加入，或在數碼獸卡片上按「⇄ 比較」。</p>
          <Link href="/" className="inline-block mt-4 mono text-xs text-cyan-300 border border-cyan-400/40 px-3 py-2 cut-sm">前往圖鑑</Link>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            {list.map((m, i) => (
              <div key={m.slug} className="panel p-3 relative" style={{ borderColor: COLORS[i] + "88" }}>
                <button type="button" onClick={() => compareStore.remove(m.slug)} aria-label={`移除 ${m.zh}`} className="absolute top-2 right-2 text-muted-foreground hover:text-fuchsia-300">
                  <X className="h-4 w-4" />
                </button>
                <Link href={`/dex/${m.slug}`} className="flex items-center gap-3">
                  <MonThumb m={m} size={64} />
                  <span className="min-w-0">
                    <span className="display block font-semibold text-cyan-50 truncate" style={{ color: COLORS[i] }}>{m.zh}</span>
                    <span className="mono block text-[10px] text-muted-foreground truncate">{m.en}</span>
                    <span className="flex gap-1 mt-1">
                      <StageChip m={m} className="!text-[10px] !px-1.5 !py-1" />
                      <AttrChip m={m} className="!text-[10px] !px-1.5 !py-1" />
                    </span>
                  </span>
                </Link>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6">
            <section className="panel p-4">
              <div className="slabel mb-4">STAT MATRIX</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="mono text-[11px] text-muted-foreground">
                      <th className="text-left font-normal py-2 pr-2">項目</th>
                      {list.map((m, i) => <th key={m.slug} className="text-right font-normal px-2" style={{ color: COLORS[i] }}>{m.zh}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {STAT_KEYS.map(k => {
                      const best = Math.max(...list.map(m => m.stats[k]));
                      return (
                        <tr key={k} className="border-t border-border/60">
                          <td className="py-2.5 pr-2 mono text-xs"><span className="text-cyan-200">{k}</span> <span className="text-muted-foreground">{STAT_ZH[k]}</span></td>
                          {list.map(m => (
                            <td key={m.slug} className="px-2 py-2.5 align-middle">
                              <div className="flex items-center justify-end gap-2">
                                <div className="hidden sm:block w-20 sbar"><i style={{ width: `${(m.stats[k] / MAX_STAT) * 100}%` }} /></div>
                                <span className={cn("mono tabular-nums", m.stats[k] === best ? "text-fuchsia-300" : "text-cyan-50")}>{m.stats[k].toLocaleString()}</span>
                              </div>
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                    <tr className="border-t border-border/60">
                      <td className="py-2.5 pr-2 mono text-xs text-muted-foreground">合計</td>
                      {list.map(m => (
                        <td key={m.slug} className="px-2 py-2.5 text-right mono text-cyan-100">{STAT_KEYS.reduce((a, k) => a + m.stats[k], 0).toLocaleString()}</td>
                      ))}
                    </tr>
                    <tr className="border-t border-border/60">
                      <td className="py-2.5 pr-2 mono text-xs text-muted-foreground">個性</td>
                      {list.map(m => (
                        <td key={m.slug} className="px-2 py-2.5 text-right">
                          <div className="flex justify-end flex-wrap gap-1">{m.traits.map(t => <TraitChip key={t.en} t={t} />)}</div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="panel p-4">
              <div className="slabel mb-4">RADAR OVERLAY</div>
              <div className="h-[340px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radar} outerRadius="72%">
                    <PolarGrid stroke="#17323c" />
                    <PolarAngleAxis dataKey="stat" tick={{ fill: "#9fc4cc", fontSize: 12, fontFamily: "Share Tech Mono" }} />
                    <PolarRadiusAxis tick={false} axisLine={false} />
                    {list.map((m, i) => (
                      <Radar key={m.slug} name={m.zh} dataKey={m.en} stroke={COLORS[i]} fill={COLORS[i]} fillOpacity={0.12} />
                    ))}
                    <Legend wrapperStyle={{ fontSize: 12, fontFamily: "Noto Sans TC" }} />
                    <Tooltip contentStyle={{ background: "#0a1119", border: "1px solid #17323c", color: "#cfe9ee" }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <div className="mt-6">
            <button type="button" onClick={() => compareStore.clear()} className="mono text-xs px-3 py-2 border border-border text-muted-foreground hover:text-fuchsia-300 hover:border-fuchsia-400/50 cut-sm">清除比較清單</button>
          </div>
        </>
      )}
    </div>
  );
}
