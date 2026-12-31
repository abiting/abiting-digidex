import { useEffect, useRef } from "react";

const CLIENT = "ca-pub-2648968341090496";
const SLOT = "3000272541";

declare global {
  interface Window { adsbygoogle?: unknown[] }
}

let scriptPromise: Promise<void> | null = null;
function loadScript() {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<void>((resolve) => {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`;
    s.crossOrigin = "anonymous";
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export default function AdSlot({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const host = location.hostname;
    if (!/(^|\.)abiting\.cc$/.test(host)) return; // 只在正式網域顯示
    let alive = true;
    loadScript().then(() => {
      if (!alive || !ref.current) return;
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* ignore */ }
    });
    return () => { alive = false; };
  }, []);

  return (
    <ins
      ref={ref as never}
      className={`adsbygoogle block w-full ${className}`}
      style={{ display: "block" }}
      data-ad-client={CLIENT}
      data-ad-slot={SLOT}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
