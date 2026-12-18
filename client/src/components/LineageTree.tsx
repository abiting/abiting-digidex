import { BY_SLUG, buildTree, type Mon, type TreeNode } from "@/lib/data";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { MonThumb, ReqChips, StageChip } from "./Badges";

function countNodes(n: TreeNode): number {
  return 1 + n.children.reduce((a, c) => a + countNodes(c), 0);
}

function Row({ node, current, open, onToggle, childrenCount }: { node: TreeNode; current: boolean; open: boolean; onToggle: () => void; childrenCount: number }) {
  const m = BY_SLUG[node.slug];
  if (!m) return null;
  return (
    <div className={cn("panel relative flex flex-col sm:flex-row gap-2 sm:gap-3 p-2.5", current && "hl border-cyan-400/60")}>
      <div className="flex items-center gap-3 min-w-0 sm:w-[300px] shrink-0">
        <button
          type="button"
          onClick={onToggle}
          disabled={!childrenCount}
          aria-label={open ? "收合" : "展開"}
          className={cn("h-6 w-6 shrink-0 flex items-center justify-center border border-border mono text-cyan-200", childrenCount ? "hover:border-cyan-400/60" : "opacity-25")}
        >
          {childrenCount ? (open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />) : "·"}
        </button>
        <Link href={`/dex/${m.slug}`} className="flex items-center gap-2.5 min-w-0 group">
          <MonThumb m={m} size={44} />
          <span className="min-w-0">
            <span className="display block text-sm font-semibold text-cyan-50 truncate group-hover:text-white">{m.zh}</span>
            <span className="mono block text-[10px] text-muted-foreground truncate">{m.en}</span>
          </span>
        </Link>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 justify-center min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <StageChip m={m} className="!text-[10px] !px-1.5 !py-1" />
          {childrenCount > 0 && !open && (
            <span className="mono text-[10px] text-muted-foreground">＋{childrenCount} 個分支</span>
          )}
        </div>
        <ReqChips reqs={node.reqs} max={6} />
      </div>
    </div>
  );
}

export default function LineageTree({ root }: { root: Mon }) {
  const nodes = useMemo(() => buildTree(root.slug), [root.slug]);
  const total = nodes.reduce((a, n) => a + countNodes(n), 0);
  const [open, setOpen] = useState<Set<string>>(() => {
    const s = new Set<string>();
    const walk = (ns: TreeNode[]) => ns.forEach(n => { if (n.depth <= 1) { s.add(n.slug); walk(n.children); } });
    walk(nodes);
    return s;
  });

  if (!nodes.length) {
    return <p className="mono text-xs text-muted-foreground p-4 panel">本作資料中，這隻數碼獸沒有可進化的路線</p>;
  }

  const allOpen = (on: boolean) => {
    const s = new Set<string>();
    if (on) {
      const walk = (ns: TreeNode[]) => ns.forEach(n => { if (n.children.length) { s.add(n.slug); walk(n.children); } });
      walk(nodes);
    }
    setOpen(s);
  };

  const render = (ns: TreeNode[], depth: number) =>
    ns.map(n => {
      if (n.cycle) {
        const cm = BY_SLUG[n.slug];
        return (
          <div key={n.slug + depth + "c"} className={cn("flex items-center gap-2 flex-wrap px-2 py-1", depth > 0 && "ml-3 sm:ml-5 pl-3 sm:pl-4 tree-line")}>
            <span className="mono text-[11px] text-muted-foreground inline-flex items-center gap-1">
              <RotateCcw className="h-3 w-3 shrink-0 text-cyan-300" />
              轉換回
              <Link href={`/dex/${n.slug}`} className="text-cyan-200 hover:text-cyan-50 underline underline-offset-2 decoration-cyan-400/40">{cm?.zh ?? n.slug}</Link>
              （已於上方列出）
            </span>
            <ReqChips reqs={n.reqs} max={2} />
          </div>
        );
      }
      const isOpen = open.has(n.slug);
      return (
        <div key={n.slug + depth} className={cn(depth > 0 && "ml-3 sm:ml-5 pl-3 sm:pl-4 tree-line")}>
          <Row
            node={n}
            current={n.slug === root.slug}
            open={isOpen}
            childrenCount={n.children.length}
            onToggle={() => setOpen(prev => { const s = new Set(prev); s.has(n.slug) ? s.delete(n.slug) : s.add(n.slug); return s; })}
          />
          {isOpen && n.children.length > 0 && <div className="mt-2 space-y-2">{render(n.children, depth + 1)}</div>}
        </div>
      );
    });

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
        <p className="mono text-xs text-muted-foreground">
          共 <span className="text-cyan-200">{total}</span> 個分支節點
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => allOpen(true)} className="mono text-[11px] px-2 py-1 border border-border hover:border-cyan-400/50 text-cyan-200 cut-sm">展開全部</button>
          <button type="button" onClick={() => allOpen(false)} className="mono text-[11px] px-2 py-1 border border-border hover:border-cyan-400/50 text-muted-foreground cut-sm">收合全部</button>
        </div>
      </div>
      <div className="space-y-2">{render(nodes, 0)}</div>
    </div>
  );
}
