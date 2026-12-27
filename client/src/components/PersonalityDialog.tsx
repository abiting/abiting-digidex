import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CORE_COMMON_SKILLS, CORES, PERSONALITIES, RARE_SKILLS, STAT_ZH, type PersonaSkill, type StatKey } from "@/data/personalities";
import { cn } from "@/lib/utils";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Ctx = { open: (en?: string) => void };
const PersonalityCtx = createContext<Ctx>({ open: () => {} });

export const usePersonality = () => useContext(PersonalityCtx);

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

function SkillChip({ s }: { s: PersonaSkill }) {
  return (
    <span
      title={s.desc}
      className={cn(
        "mono text-[11px] px-1.5 py-0.5 border whitespace-nowrap",
        s.gold ? "persona-gold text-amber-200 border-amber-400/70 bg-amber-400/10" : "text-cyan-100 border-cyan-400/40 bg-cyan-400/5",
      )}
    >
      {s.zh}
    </span>
  );
}

function SkillRow({ label, skills }: { label: string; skills: PersonaSkill[] }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mono text-[10px] tracking-widest text-muted-foreground w-[2.6rem] shrink-0 pt-1">{label}</span>
      <span className="inline-flex flex-wrap gap-1.5">
        {skills.map(s => <SkillChip key={label + s.en} s={s} />)}
      </span>
    </div>
  );
}

export function PersonalityDialogProvider({ children }: { children: ReactNode }) {
  const [en, setEn] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback((next?: string) => {
    setEn(next ?? null);
    setIsOpen(true);
  }, []);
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
        <DialogContent className="persona-dialog bg-[#0a1119] border-cyan-400/40 p-0 gap-0 max-w-[min(640px,94vw)] max-h-[88svh] overflow-hidden flex flex-col text-cyan-50">
          <div className="px-5 pt-5 pb-3 border-b border-cyan-400/20 shrink-0 pr-12">
            <DialogTitle className="text-xl font-bold text-white">個性加成表</DialogTitle>
            <p className="mt-1 text-[12px] text-muted-foreground">點擊個性，查看可取得的個性技能</p>
          </div>

          <div ref={listRef} className="overflow-y-auto px-3 py-3 border-t border-cyan-400/20">
            {CORES.map(core => (
              <div key={core.id} className="mb-3 last:mb-0">
                <div className="px-2 py-1.5">
                  <span className="pchip">
                    {core.zh}
                    <span className="opacity-45">{core.en}</span>
                  </span>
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
                      <span className="min-w-[6.5rem] text-white">
                        {p.zh}
                        <span className="mono text-[11px] text-muted-foreground ml-1.5">{p.en}</span>
                      </span>
                      <Growth growth={p.growth} />
                      {p.en === en && (
                        <div className="w-full mt-2 pt-2 border-t border-dashed border-cyan-400/25 space-y-1.5 cursor-default">
                          <SkillRow label="通用" skills={CORE_COMMON_SKILLS[p.core]} />
                          <SkillRow label="稀有" skills={RARE_SKILLS[p.en] ?? []} />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>


        </DialogContent>
      </Dialog>
    </PersonalityCtx.Provider>
  );
}
