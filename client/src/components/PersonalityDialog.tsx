import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CORES, PERSONALITIES, STAT_ZH, personalityByEn, type CoreId, type StatKey } from "@/data/personalities";
import { cn } from "@/lib/utils";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Ctx = { open: (en?: string) => void };
const PersonalityCtx = createContext<Ctx>({ open: () => {} });

export const usePersonality = () => useContext(PersonalityCtx);

const CORE_COLOR: Record<CoreId, string> = {
  valor: "text-fuchsia-300",
  amicability: "text-emerald-300",
  philanthropy: "text-cyan-300",
  wisdom: "text-violet-300",
};

function Growth({ growth }: { growth: Partial<Record<StatKey, number>> }) {
  const items = (Object.entries(growth) as [StatKey, number][]).sort((a, b) => b[1] - a[1]);
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {items.map(([k, v], i) => (
        <span
          key={k}
          className={cn(
            "mono text-[11px] px-1.5 py-0.5 border whitespace-nowrap",
            i === 0 ? "text-cyan-200 border-cyan-400/50 bg-cyan-400/10" : "text-muted-foreground border-border",
          )}
        >
          {STAT_ZH[k]} <span className="text-emerald-300">+{v}</span>
        </span>
      ))}
    </span>
  );
}

export function PersonalityDialogProvider({ children }: { children: ReactNode }) {
  const [en, setEn] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback((next?: string) => {
    setEn(next ?? null);
    setIsOpen(true);
  }, []);
  const current = en ? personalityByEn(en) : undefined;
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen || !en) return;
    const t = setTimeout(() => {
      listRef.current?.querySelector<HTMLElement>(`[data-pen="${en}"]`)?.scrollIntoView({ block: "center" });
    }, 120);
    return () => clearTimeout(t);
  }, [isOpen, en]);

  return (
    <PersonalityCtx.Provider value={{ open }}>
      {children}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="persona-dialog bg-[#0a1119] border-cyan-400/40 p-0 gap-0 max-w-[min(640px,94vw)] max-h-[88vh] overflow-hidden flex flex-col text-cyan-50">
          <div className="px-5 pt-5 pb-3 border-b border-cyan-400/20">
            <p className="mono text-[11px] tracking-[0.25em] text-fuchsia-300">PERSONALITY MATRIX</p>
            <DialogTitle className="mt-1 text-xl font-bold text-cyan-50">個性加成表</DialogTitle>
            <DialogDescription className="mt-1.5 text-sm text-muted-foreground">
              基礎個性決定升級時哪些能力長得比較快，每種個性一個主能力、一個副能力
            </DialogDescription>
            {current && (
              <p className="mt-2 text-sm">
                目前檢視：<span className="text-purple-200 font-medium">{current.zh}</span>
                <span className="mono text-muted-foreground ml-1.5">{current.en}</span>
              </p>
            )}
          </div>

          <div ref={listRef} className="overflow-y-auto px-3 py-3">
            {CORES.map(core => (
              <div key={core.id} className="mb-3 last:mb-0">
                <div className="flex items-baseline gap-2 px-2 py-1.5">
                  <span className={cn("mono text-sm font-bold", CORE_COLOR[core.id])}>{core.zh}</span>
                  <span className="mono text-[11px] text-muted-foreground">{core.en} · 主 {STAT_ZH[core.stat]}</span>
                  <span className="mono text-[11px] text-muted-foreground/70 ml-auto">{core.bond}</span>
                </div>
                <ul className="space-y-1">
                  {PERSONALITIES.filter(p => p.core === core.id).map(p => (
                    <li
                      key={p.en}
                      data-pen={p.en}
                      onClick={() => setEn(p.en)}
                      className={cn(
                        "flex flex-wrap items-center gap-x-3 gap-y-1 px-2 py-2 border transition-colors cursor-pointer",
                        p.en === en
                          ? "border-cyan-400/70 bg-cyan-400/10"
                          : "border-transparent hover:border-cyan-400/30 hover:bg-cyan-400/5",
                      )}
                    >
                      <span className="min-w-[6.5rem] text-purple-200">
                        {p.zh}
                        <span className="mono text-[11px] text-muted-foreground ml-1.5">{p.en}</span>
                      </span>
                      <Growth growth={p.growth} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="px-5 py-3 border-t border-cyan-400/20 mono text-[11px] leading-relaxed text-muted-foreground">
            數值為每次升級時加在成長量上的加成（社群測試）・羈絆技能「極致」可再加成該個性的主副能力
          </p>
        </DialogContent>
      </Dialog>
    </PersonalityCtx.Provider>
  );
}
