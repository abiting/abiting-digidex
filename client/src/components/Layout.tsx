import { useCompare, useFav } from "@/lib/store";
import { asset, MONS } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { useEffect, type ReactNode } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import AdModal from "@/components/AdModal";
import MusicPlayer from "@/components/MusicPlayer";
import AbitingLogo from "@/components/AbitingLogo";

const NAV = [
  { href: "/", label: "圖鑑", code: "DEX" },
  { href: "/favorites", label: "收藏", code: "FAV" },
  { href: "/compare", label: "比較", code: "CMP" },
];


const SITE = "Abiting's DigiDex";
const PAGE_TITLE: Record<string, string> = {
  "/": `《數碼寶貝物語 時空異客》圖鑑｜${MONS.length} 隻數碼獸・進化路線・個性加成`,
  "/compare": "數碼獸能力值比較｜Abiting's DigiDex 時空異客圖鑑",
  "/favorites": "我的收藏｜Abiting's DigiDex 時空異客圖鑑",
  "/about": "資料來源與說明｜Abiting's DigiDex 時空異客圖鑑",
};

function Mark() {
  return (
    <img
      src={asset("logo.webp")}
      alt=""
      width={117}
      height={128}
      className="h-8 sm:h-10 w-auto shrink-0 drop-shadow-[0_0_6px_rgba(53,230,255,.45)] transition-transform duration-200 group-hover:scale-105"
    />
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const favs = useFav();
  const cmp = useCompare();
  useEffect(() => {
    const key = loc === "/" ? "/" : "/" + loc.split("/")[1];
    if (PAGE_TITLE[key]) document.title = PAGE_TITLE[key];
  }, [loc]);
  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="bg-deck" aria-hidden />
      <div className="bg-scan" aria-hidden />
      <div className="bg-flicker" aria-hidden />

      <header className="sticky top-0 z-40 site-header border-b border-border backdrop-blur">
        <div className="container px-3 sm:px-6 lg:px-8 flex h-14 items-center gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group shrink-0">
            <Mark />
            <span className="leading-none min-w-0">
              <span className="display block text-[11px] min-[360px]:text-[12px] sm:text-[16px] font-bold tracking-[0.04em] sm:tracking-[0.06em] text-cyan-50 group-hover:text-white whitespace-nowrap">
                Abiting's <span className="text-cyan-300">Digi</span><span className="text-fuchsia-300">Dex</span>
              </span>
              <span className="mono block text-[9px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.14em] text-muted-foreground mt-1 whitespace-nowrap">
                時空異客 <span className="text-fuchsia-400/80">//</span> 繁中全圖鑑
              </span>
            </span>
          </Link>
          <nav className="ml-auto min-w-0 flex items-center gap-0.5 sm:gap-1 overflow-x-auto no-scrollbar">
            {NAV.map(n => {
              const active = n.href === "/" ? loc === "/" || loc.startsWith("/dex") : loc.startsWith(n.href);
              const badge = n.href === "/favorites" ? favs.length : n.href === "/compare" ? cmp.length : 0;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "mono relative px-1 min-[360px]:px-1.5 sm:px-3 py-2 text-[11px] sm:text-xs tracking-normal min-[360px]:tracking-wider sm:tracking-widest border transition-colors cut-sm whitespace-nowrap",
                    active
                      ? "border-cyan-400/60 text-cyan-200 bg-cyan-400/10"
                      : "border-transparent text-muted-foreground hover:text-cyan-200 hover:border-border",
                  )}
                >
                  {n.label}
                  <span className="opacity-50 ml-1.5 hidden lg:inline">{n.code}</span>
                  {badge > 0 && (
                    <span className="ml-1.5 inline-flex min-w-4 h-4 items-center justify-center bg-fuchsia-400 text-[#05090f] text-[10px] px-1">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1">
        <MusicPlayer>{children}</MusicPlayer>
      </main>

      <AdModal />

      <footer className="border-t border-border mt-16">
        <div className="container py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <p className="mono text-xs leading-relaxed max-w-4xl text-muted-foreground">
            <span className="text-yellow-300">// NOTICE //</span>{" "}
            {SITE} 為{" "}
            <a href="https://abiting.cc" rel="me noopener" target="_blank" className="text-cyan-300 hover:text-cyan-100 underline underline-offset-2">Abiting</a>
            {" "}製作的非官方、非商業向遊戲圖鑑，資料來自玩家社群與{" "}
            <a href="https://digi-api.com" rel="noopener" target="_blank" className="text-cyan-300 hover:text-cyan-100 underline underline-offset-2">DAPI</a>
            ，<a href="https://digimon.net" rel="noopener" target="_blank" className="text-cyan-300 hover:text-cyan-100 underline underline-offset-2">Digimon™</a> 商標歸屬於日本萬代株式會社。
          </p>
          <div className="flex justify-center md:justify-end">
            <AbitingLogo />
          </div>
        </div>
      </footer>
    </div>
  );
}
