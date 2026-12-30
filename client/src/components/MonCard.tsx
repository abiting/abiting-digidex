import type { Mon } from "@/lib/data";
import { enSub } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { AttrChip, FavButton, GroupChips, MonThumb, StageChip } from "./Badges";

export function MonCard({ m, className }: { m: Mon; className?: string }) {
  return (
    <Link
      href={`/dex/${m.slug}`}
      className={cn("panel panel-hover group flex gap-3 p-3 items-center", className)}
    >
      <MonThumb m={m} size={76} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="mono text-[11px] text-cyan-300/80">#{String(m.num).padStart(3, "0")}</span>
          {m.dlc && <span className="mono text-[10px] px-1 border border-slate-500/40 text-muted-foreground">DLC</span>}
        </div>
        <div className="display font-semibold text-[15px] text-cyan-50 truncate group-hover:text-white">{m.zh}</div>
        {enSub(m.zh, m.en) && <div className="mono text-[11px] text-muted-foreground truncate" title={m.en}>{m.en}</div>}
        <div className="flex flex-wrap gap-1 mt-1.5">
          <GroupChips slug={m.slug} />
          <StageChip m={m} className="!text-[10px] !px-1.5 !py-1" />
          <AttrChip m={m} className="!text-[10px] !px-1.5 !py-1" />
        </div>
      </div>
      <div className="self-start">
        <FavButton slug={m.slug} size="sm" />
      </div>
    </Link>
  );
}
