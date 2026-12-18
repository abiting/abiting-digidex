import { useEffect, useRef, type RefObject } from "react";

/**
 * 首頁標題煙火特效（canvas 粒子）
 * - 電腦版（>= 1024px）：在 H1 右側空白處施放
 * - 行動版：直接在 H1 文字上方施放
 * - 每 5 秒放一輪；只在有粒子時才跑 rAF，其餘時間不佔 CPU
 */
const COLORS = ["#22d3ee", "#e879f9", "#facc15", "#ffffff", "#67e8f9"];

type P = {
  x: number; y: number; vx: number; vy: number; life: number; max: number;
  color: string; size: number; rocket: boolean; crackle: boolean;
};

export default function Fireworks({
  anchorRef,
  boxRef,
  interval = 5000,
}: {
  anchorRef: RefObject<HTMLElement | null>;
  boxRef: RefObject<HTMLElement | null>;
  interval?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = boxRef.current;
    const anchor = anchorRef.current;
    if (!canvas || !box || !anchor) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0, H = 0, dpr = 1, raf = 0, last = 0;
    let parts: P[] = [];
    let timer: number | undefined;
    const pending: { at: number; x: number; y: number; kind: "rocket" | "burst"; size: number; from?: number }[] = [];

    const resize = () => {
      const r = box.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);

    const origin = () => {
      const b = box.getBoundingClientRect();
      const a = anchor.getBoundingClientRect();
      const desktop = window.innerWidth >= 1024;
      if (desktop && a.right - b.left + 140 < W) {
        return { x: a.right - b.left + 90, y: a.top - b.top + a.height * 0.42, big: 1 };
      }
      // 行動版（或右側沒空間）：放在 H1 英文標題上
      return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height * 0.28, big: 0.7 };
    };

    const burst = (x: number, y: number, scale: number, count = 70) => {
      const n = Math.round(count * Math.min(1, scale * 1.3));
      const palette = Array.from({ length: 3 }, () => COLORS[Math.floor(Math.random() * COLORS.length)]);
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + Math.random() * 0.15;
        const sp = (170 + Math.random() * 300) * scale * (Math.random() < 0.15 ? 1.4 : 1);
        const max = 0.9 + Math.random() * 0.9;
        parts.push({
          x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          life: max, max, color: palette[i % 3],
          size: (1.8 + Math.random() * 2.4) * scale, rocket: false,
          crackle: Math.random() < 0.18,
        });
      }
    };

    const launch = (x: number, y: number, scale: number, fromY: number) => {
      const n = 22;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        parts.push({
          x, y: fromY + (y - fromY) * t, vx: (Math.random() - 0.5) * 8, vy: 10,
          life: 0.25, max: 0.25, color: Math.random() < 0.5 ? "#fde68a" : "#facc15",
          size: 1.2 * scale, rocket: true, crackle: false,
        });
      }
      // 預先排入爆炸
      pending.push({ at: performance.now() + 420, x, y, kind: "burst", size: scale });
      const rocket: P = { x, y: fromY, vx: 0, vy: -(fromY - y) / 0.42, life: 0.42, max: 0.42, color: "#fde68a", size: 2 * scale, rocket: false, crackle: false };
      parts.push(rocket);
      void n;
    };

    const show = () => {
      const { x, y, big } = origin();
      const scale = big * (W < 480 ? 0.9 : 1);
      launch(x, y, scale, Math.min(H - 6, y + 120 + Math.random() * 40));
      // 電腦版加兩個側邊小煙火
      if (big === 1) {
        const dx = 70 + Math.random() * 60;
        pending.push({ at: performance.now() + 520, x: x + dx * (Math.random() < 0.5 ? -1 : 1), y: y - 40 + Math.random() * 80, kind: "burst", size: 0.55 });
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      while (pending.length && pending[0].at <= now) {
        const p = pending.shift()!;
        if (p.kind === "burst") burst(p.x, p.y, p.size, 90);
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      const next: P[] = [];
      for (const p of parts) {
        p.life -= dt;
        if (p.life <= 0) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (!p.rocket) {
          p.vy += 120 * dt; // 重力
          const f = Math.pow(0.93, dt * 60);
          p.vx *= f; p.vy *= f;
        }
        const a = Math.max(0, p.life / p.max);
        const alpha = p.crackle ? (Math.random() < 0.35 ? a : a * 0.2) : a;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 8 * p.size;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + a * 0.6), 0, Math.PI * 2);
        ctx.fill();
        // 拖尾
        ctx.globalAlpha = alpha * 0.35;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.8;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        ctx.stroke();
        next.push(p);
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = "source-over";
      parts = next;
      if (parts.length || pending.length) raf = requestAnimationFrame(frame);
      else raf = 0;
    };

    const kick = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const tick = () => {
      show();
      kick();
    };

    // 首次延遲 0.8 秒，之後每 interval 放一次；分頁切走時暫停
    timer = window.setTimeout(() => {
      tick();
      timer = window.setInterval(tick, interval);
    }, 800);

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(timer);
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [anchorRef, boxRef, interval]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[5]"
    />
  );
}
