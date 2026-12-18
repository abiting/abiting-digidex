import { Link } from "wouter";
import { useEffect } from "react";

export default function NotFound() {
  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    document.title = "找不到頁面｜Abiting's DigiDex 時空異客圖鑑";

    // Full-page navigation so the host returns a real 404 (GitHub Pages serves 404.html for it).
    const target = `${import.meta.env.BASE_URL}404`;
    if (window.location.pathname.replace(/\/$/, "") !== target.replace(/\/$/, "")) {
      window.location.replace(target);
    }
    return () => robots.remove();
  }, []);

  return (
    <div className="container py-16 md:py-24">
      <p className="mono text-xs tracking-[0.25em] text-fuchsia-300 mb-4">&gt; ERROR 404 // DATA NOT FOUND</p>
      <h1 className="display text-6xl md:text-8xl font-bold text-cyan-50">
        <span className="glitch" data-text="404">404</span>
      </h1>
      <p className="mt-6 max-w-xl text-muted-foreground leading-relaxed">
        這個位址沒有對應的數碼獸或頁面，可能打錯網址，或是資料已經被移動了。
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="mono text-xs px-4 py-2.5 border border-cyan-400/60 text-cyan-200 bg-cyan-400/10 hover:bg-cyan-400/20 cut-sm">
          回到圖鑑
        </Link>
        <Link href="/compare" className="mono text-xs px-4 py-2.5 border border-border text-muted-foreground hover:text-cyan-200 hover:border-cyan-400/50 cut-sm">
          能力值比較
        </Link>
      </div>
    </div>
  );
}
