import { asset } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Pause, Play, Repeat, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

const SRC = asset("audio/an-endless-tale.mp3");
const COVER = "hero-04.webp";
const ALBUM_URL = "https://music.apple.com/jp/album/an-endless-tale-ep/520581366";

type Ctx = { open: () => void; playing: boolean; toggle: () => void };
const PlayerCtx = createContext<Ctx | null>(null);

export function useMusicPlayer() {
  const c = useContext(PlayerCtx);
  if (!c) throw new Error("MusicPlayer missing");
  return c;
}

const fmt = (s: number) => {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, "0")}`;
};

/** 首頁：《數碼寶貝 04》an Endless tale 播放器（點開後為大圖 + 播放控制） */
export default function MusicPlayer({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [loop, setLoop] = useState(true);
  const loopRef = useRef(true);
  useEffect(() => {
    loopRef.current = loop;
    if (audio.current) audio.current.loop = loop;
  }, [loop]);

  const getAudio = useCallback(() => {
    if (!audio.current) {
      const a = new Audio(SRC);
      a.preload = "metadata";
      a.loop = loopRef.current;
      a.addEventListener("timeupdate", () => setTime(a.currentTime));
      a.addEventListener("loadedmetadata", () => setDur(a.duration));
      a.addEventListener("play", () => setPlaying(true));
      a.addEventListener("pause", () => setPlaying(false));
      a.addEventListener("ended", () => {
        a.currentTime = 0;
        if (!loopRef.current) setPlaying(false);
      });
      audio.current = a;
    }
    return audio.current;
  }, []);

  const toggle = useCallback(() => {
    const a = getAudio();
    if (a.paused) a.play().catch(() => setPlaying(false));
    else a.pause();
  }, [getAudio]);

  const openPlayer = useCallback(() => {
    setOpen(true);
    const a = getAudio();
    if (a.paused) a.play().catch(() => undefined);
  }, [getAudio]);

  // 關閉面板時繼續播放，要暫停就再進面板按暫停
  const close = useCallback(() => setOpen(false), []);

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
  }, [open, close]);

  const pct = dur ? (time / dur) * 100 : 0;

  return (
    <PlayerCtx.Provider value={{ open: openPlayer, playing, toggle }}>
      {children}
      {open && (
        <div
          className="ad-backdrop fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="an Endless tale 音樂播放器"
          onClick={close}
        >
          <div
            className="ad-panel panel relative w-full max-w-[420px] flex flex-col bg-[#070d14] border-cyan-400/40 shadow-[0_0_0_1px_rgba(53,230,255,.2),0_30px_80px_-20px_rgba(0,0,0,.9)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={close}
              aria-label="關閉播放器"
              className="absolute -top-3 -right-3 z-10 h-8 w-8 flex items-center justify-center cut-sm bg-[#0b1620] border border-fuchsia-400/60 text-fuchsia-200 hover:bg-fuchsia-500/20 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="ad-screen relative overflow-hidden bg-[#05090f] p-3 sm:p-4">
              <img
                src={asset(COVER)}
                alt="數碼寶貝物語時空異客進化路線"
                width={760}
                height={519}
                className="ad-img block w-full h-auto aspect-[3/2] object-cover"
              />
              <div className="ad-shade pointer-events-none absolute inset-0" aria-hidden />
              <div className="pointer-events-none absolute inset-3 sm:inset-4 bg-black/35" aria-hidden />
              <div className="ad-scanlines pointer-events-none absolute inset-0" aria-hidden />
              <span className="mp-label">NOW PLAYING</span>
            </div>

            <div className="ad-copy relative px-5 pt-4 pb-5">
              <div className="slabel mb-2">數碼寶貝 04 // 片尾曲</div>
              <div className="mt-1 flex gap-4 items-start">
                <div className="min-w-0 flex-1">
                  <p className="display text-xl sm:text-2xl font-bold text-cyan-50">an Endless tale</p>
                  <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[13px]">
                    <dt className="text-cyan-300/80">演唱</dt>
                    <dd className="text-cyan-50">和田光司、前田愛</dd>
                    <dt className="text-cyan-300/80">作曲</dt>
                    <dd className="text-cyan-50">太田美知彥</dd>
                    <dt className="text-cyan-300/80">作詞</dt>
                    <dd className="text-cyan-50">山田弘志</dd>
                  </dl>
                </div>
                <a
                  href={ALBUM_URL}
                  target="_blank"
                  rel="noopener"
                  title="在 Apple Music 收聽 an Endless tale - EP"
                  className="group shrink-0 w-[112px] sm:w-[128px]"
                >
                  <span className="album-cover block">
                    <img src={asset("an-endless-tale-cover.webp")} alt="an Endless tale - EP 專輯封面" width={600} height={600} className="block w-full h-auto aspect-square object-cover" />
                  </span>
                  <span className="mono mt-1.5 block text-[10px] tracking-[0.08em] text-fuchsia-300/80 group-hover:text-fuchsia-200 transition-colors">APPLE MUSIC ↗</span>
                </a>
              </div>

              <button
                type="button"
                aria-label="跳到指定時間"
                className="mt-5 block w-full h-5 group"
                onClick={(e) => {
                  const a = getAudio();
                  const r = e.currentTarget.getBoundingClientRect();
                  const x = Math.min(Math.max(e.clientX - r.left, 0), r.width);
                  if (dur) a.currentTime = (x / r.width) * dur;
                }}
              >
                <span className="block h-1 mt-2 bg-cyan-400/15 relative">
                  <span className="absolute inset-y-0 left-0 bg-cyan-300 shadow-[0_0_8px_rgba(53,230,255,.8)]" style={{ width: `${pct}%` }} />
                </span>
              </button>

              <div className="mt-3 flex items-center gap-4">
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={playing ? "暫停" : "播放"}
                  className={cn(
                    "relative h-12 w-12 shrink-0 flex items-center justify-center rounded-full border transition-colors",
                    playing
                      ? "bg-emerald-400/20 border-emerald-300/80 text-emerald-50 shadow-[0_0_14px_rgba(52,211,153,.45)]"
                      : "bg-cyan-400/10 border-cyan-300/40 text-cyan-100/70 hover:bg-cyan-400/25",
                  )}
                >
                  {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-[1px]" />}
                  <span className={cn("mp-led", playing ? "on" : "off")} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => setLoop(v => !v)}
                  aria-label={loop ? "關閉重複播放" : "開啟重複播放"}
                  aria-pressed={loop}
                  title={loop ? "重複播放：開" : "重複播放：關"}
                  className={cn(
                    "h-9 w-9 shrink-0 flex items-center justify-center rounded-full border transition-colors",
                    loop
                      ? "bg-fuchsia-400/20 border-fuchsia-300/70 text-fuchsia-100 shadow-[0_0_10px_rgba(232,121,249,.4)]"
                      : "border-cyan-300/30 text-cyan-100/50 hover:text-cyan-100",
                  )}
                >
                  <Repeat className="h-4 w-4" />
                </button>
                <span className="mono text-xs text-cyan-200/80 tabular-nums">
                  {fmt(time)} / {fmt(dur)}
                </span>
                <span className="cd ml-auto" data-on={playing ? "1" : "0"} aria-hidden />
              </div>
            </div>
          </div>
        </div>
      )}
    </PlayerCtx.Provider>
  );
}
