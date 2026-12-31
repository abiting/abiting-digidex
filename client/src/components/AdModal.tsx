import { asset } from "@/lib/data";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";

const AD_URL = "https://s.shopee.tw/8fUqZtYzs5";
const SESSION_KEY = "dd-ad-promo";
const VISIT_KEY = "dd-dex-views";

export default function AdModal() {
  const [loc] = useLocation();
  const [open, setOpen] = useState(false);

  // 看過兩隻數碼獸頁面後，在下一隻（第三隻）數碼獸頁面跳出，同一次瀏覽只跳一次
  useEffect(() => {
    if (!loc.startsWith("/dex/")) return;
    let seen = 0;
    let done = false;
    try {
      seen = Number(sessionStorage.getItem(VISIT_KEY) || "0");
      done = !!sessionStorage.getItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    if (done) return;
    seen += 1;
    try {
      sessionStorage.setItem(VISIT_KEY, String(seen));
    } catch {
      /* ignore */
    }
    if (seen < 3) return;
    const t = setTimeout(() => setOpen(true), 700);
    return () => clearTimeout(t);
  }, [loc]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  function close() {
    setOpen(false);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* ignore */
    }
  }

  if (!open) return null;

  return (
    <div
      className="ad-backdrop fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="推薦商品"
      onClick={close}
    >
      <div
        className={cn(
          "ad-panel panel relative w-full max-w-[420px] flex flex-col",
          "bg-[#070d14] border-cyan-400/40 shadow-[0_0_0_1px_rgba(53,230,255,.2),0_30px_80px_-20px_rgba(0,0,0,.9)]",
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="關閉"
          className="absolute -top-3 -right-3 z-10 h-8 w-8 flex items-center justify-center cut-sm bg-[#0b1620] border border-fuchsia-400/60 text-fuchsia-200 hover:bg-fuchsia-500/20 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <a
          href={AD_URL}
          target="_blank"
          rel="noopener sponsored"
          className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        >
          <div className="ad-screen relative overflow-hidden bg-[#05090f] p-3 sm:p-4">
            <img
              src={asset("promo-d3-25th-v2.webp")}
              alt="《數碼寶貝》D-3 怪獸對打機 25 週年彩色進化版"
              width={1000}
              height={655}
              className="ad-img block w-full h-auto aspect-[3/2] object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <span className="ad-badge">廣告</span>
            <div className="ad-shade pointer-events-none absolute inset-0" aria-hidden />
            <div className="ad-scanlines pointer-events-none absolute inset-0" aria-hidden />
            <div className="ad-glitch-bars pointer-events-none absolute inset-0" aria-hidden />
          </div>

          <div className="ad-copy relative px-5 pt-4 pb-5 text-center">
            <div className="h-px w-full mb-3 bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent" />
            <p className="display text-[17px] sm:text-lg font-bold leading-snug text-cyan-50">
              《數碼寶貝》<span className="text-cyan-300">D-3</span> 怪獸對打機
            </p>
            <p className="mt-1.5 text-xl sm:text-2xl font-black tracking-[0.06em]">
              <span className="mono text-yellow-300 drop-shadow-[0_0_10px_rgba(250,204,21,.45)]">25</span>
              <span className="text-cyan-50"> 週年彩色進化版</span>
            </p>
            <p className="mono mt-3 text-[11px] tracking-widest text-fuchsia-300/80 group-hover:text-fuchsia-200 transition-colors">
              [ 點擊查看商品 → ]
            </p>
          </div>
        </a>
      </div>
    </div>
  );
}
