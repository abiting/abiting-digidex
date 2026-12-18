import { useCompare, useFav } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import type { ReactNode } from "react";

const NAV = [
  { href: "/", label: "圖鑑", code: "DEX" },
  { href: "/favorites", label: "收藏", code: "FAV" },
  { href: "/compare", label: "比較", code: "CMP" },
  { href: "/about", label: "關於", code: "INF" },
];

function Mark() {
  return (
    <span className="relative inline-flex h-9 w-9 items-center justify-center shrink-0">
      <span className="absolute inset-0 rotate-45 border border-cyan-400/70" />
      <span className="absolute inset-[5px] rotate-45 border border-fuchsia-400/50" />
      <span className="mono relative text-[11px] text-cyan-200">D</span>
    </span>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const favs = useFav();
  const cmp = useCompare();
  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="bg-deck" aria-hidden />
      <div className="bg-scan" aria-hidden />
      <div className="bg-flicker" aria-hidden />

      <header className="sticky top-0 z-40 border-b border-border bg-[#05090f]/85 backdrop-blur">
        <div className="container flex h-14 items-center gap-4">
          <Link href="/" className="flex items-center gap-3 group">
            <Mark />
            <span className="leading-none">
              <span className="display block text-[15px] font-bold tracking-[0.22em] text-cyan-100 group-hover:text-white">
                DIGITAL<span className="text-fuchsia-300">DEX</span>
              </span>
              <span className="mono block text-[10px] tracking-[0.18em] text-muted-foreground mt-1">
                TIME STRANGER // 繁中圖鑑
              </span>
            </span>
          </Link>
          <nav className="ml-auto flex items-center gap-1 overflow-x-auto no-scrollbar">
            {NAV.map(n => {
              const active = n.href === "/" ? loc === "/" || loc.startsWith("/dex") : loc.startsWith(n.href);
              const badge = n.href === "/favorites" ? favs.length : n.href === "/compare" ? cmp.length : 0;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "mono relative px-3 py-2 text-xs tracking-widest border transition-colors cut-sm whitespace-nowrap",
                    active
                      ? "border-cyan-400/60 text-cyan-200 bg-cyan-400/10"
                      : "border-transparent text-muted-foreground hover:text-cyan-200 hover:border-border",
                  )}
                >
                  <span className="opacity-50 mr-1.5 hidden sm:inline">{n.code}</span>
                  {n.label}
                  {badge > 0 && (
                    <span className="ml-1.5 inline-flex min-w-4 h-4 items-center justify-center bg-fuchsia-400 text-[#05090f] text-[10px] px-1">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border mt-16">
        <div className="container py-8 flex flex-col md:flex-row gap-4 md:items-center text-xs text-muted-foreground">
          <p className="mono leading-relaxed max-w-3xl">
            <span className="text-cyan-300">// NOTICE</span> 非官方、非商業粉絲作品。資料來自社群拆包資料與 DAPI，圖片版權屬各自權利人。Digimon™ 為
            Akiyoshi Hongo、東映動畫、Bandai Namco 之商標。
          </p>
          <Link href="/about" className="mono text-cyan-300 hover:text-cyan-100 md:ml-auto whitespace-nowrap">
            ▸ 資料來源與說明
          </Link>
        </div>
      </footer>
    </div>
  );
}
