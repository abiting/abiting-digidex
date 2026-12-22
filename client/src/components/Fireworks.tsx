import { asset } from "@/lib/data";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

/**
 * 首頁標題煙火：整張 logo 圖片直接當煙火（純 CSS，無粒子模擬）
 * - 每 5 秒一輪：logo 像火箭一樣升起 → 到頂點閃光、放大淡出（炸開）
 * - 電腦版（>= 1024px）：在 H1 右側空白處施放
 * - 行動版：直接在 H1 文字上方施放
 */
const LOGO_SRC = asset("logo.webp");
const RISE = 0.7; // 秒

export default function Fireworks({
  anchorRef,
  boxRef,
  avoidRef,
  interval = 5000,
}: {
  anchorRef: RefObject<HTMLElement | null>;
  boxRef: RefObject<HTMLElement | null>;
  avoidRef?: RefObject<HTMLElement | null>;
  interval?: number;
}) {
  const [burst, setBurst] = useState<{ id: number; x: number; y: number; rise: number; size: number } | null>(null);
  const n = useRef(0);

  useEffect(() => {
    const box = boxRef.current;
    const anchor = anchorRef.current;
    if (!box || !anchor) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: number | undefined;
    const show = () => {
      const b = box.getBoundingClientRect();
      const a = anchor.getBoundingClientRect();
      let x: number, y: number, size: number, rise: number;
      const tv = avoidRef?.current?.getBoundingClientRect();
      const tvLeft = tv && tv.width ? tv.left - b.left : Infinity;
      if (window.innerWidth >= 1280 && Math.min(tvLeft, b.width) - (a.right - b.left) > 190) {
        x = Math.min(a.right - b.left + 90, tvLeft - 90);
        y = a.top - b.top + a.height * 0.42;
        size = 112;
        rise = Math.min(b.height - y - 8, 170);
      } else {
        x = a.left - b.left + a.width / 2;
        y = a.top - b.top + a.height * 0.3;
        size = 76;
        rise = 140;
      }
      n.current += 1;
      setBurst({ id: n.current, x, y, rise, size });
    };

    const first = window.setTimeout(() => {
      show();
      timer = window.setInterval(show, interval);
    }, 800);
    return () => {
      window.clearTimeout(first);
      if (timer) window.clearInterval(timer);
    };
  }, [anchorRef, boxRef, avoidRef, interval]);

  // 一輪播完後清掉，避免 DOM 越積越多
  useEffect(() => {
    if (!burst) return;
    const t = window.setTimeout(() => setBurst(null), 2600);
    return () => window.clearTimeout(t);
  }, [burst]);

  if (!burst) return null;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[5]">
      <div key={burst.id} className="absolute" style={{ left: burst.x, top: burst.y }}>
        <span className="fw-ring" style={{ animationDelay: RISE + "s" }} />
        <span className="fw-flash" style={{ animationDelay: RISE + "s" }} />
        <img
          src={LOGO_SRC}
          alt=""
          draggable={false}
          className="fw-logo absolute max-w-none"
          style={
            {
              width: burst.size,
              height: burst.size * 1.09,
              marginLeft: -burst.size / 2,
              marginTop: -(burst.size * 1.09) / 2,
              "--rise": burst.rise + "px",
              animation: `fw-rise ${RISE}s cubic-bezier(.25,.9,.4,1) forwards, fw-boom 1.3s ${RISE}s cubic-bezier(.2,.7,.3,1) forwards`,
            } as CSSProperties
          }
        />
      </div>
    </div>
  );
}
