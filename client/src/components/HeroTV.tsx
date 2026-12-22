import { asset } from "@/lib/data";
import { useMusicPlayer } from "@/components/MusicPlayer";
import { Play } from "lucide-react";
import { useEffect } from "react";
import type { RefObject } from "react";

/**
 * 首頁電腦版標題右側：《數碼寶貝 04》劇照，套復古 CRT 電視特效（掃描線、輕微色偏、閃爍、掃光帶）
 */
export default function HeroTV({ tvRef }: { tvRef: RefObject<HTMLDivElement | null> }) {
  // 底部對齊 hero 內文段落
  useEffect(() => {
    const el = tvRef.current;
    const sec = el?.closest("section");
    const p = sec?.querySelector("p.max-w-2xl");
    if (!el || !sec || !p) return;
    const align = () => {
      const s = sec.getBoundingClientRect();
      const b = p.getBoundingClientRect();
      el.style.top = `${Math.round(b.bottom - s.top - el.offsetHeight)}px`;
    };
    align();
    window.addEventListener("resize", align);
    document.fonts?.ready.then(align);
    return () => window.removeEventListener("resize", align);
  }, [tvRef]);

  const { open } = useMusicPlayer();
  return (
    <div ref={tvRef} className="tv04 hidden xl:block absolute right-[110px] min-[1360px]:right-[80px] w-[260px] min-[1360px]:w-[290px]">
      <div className="tv04-screen">
        <img src={asset("hero-04.webp")} alt="數碼寶貝物語時空異客進化路線" width={760} height={519} loading="eager" draggable={false} className="tv04-img" />
        <span className="tv04-sweep" />
        <span className="tv04-lines" />
        <span className="tv04-vig" />
        <button
          type="button"
          onClick={open}
          aria-label="播放 an Endless tale"
          title="播放 an Endless tale"
          className="tv04-play"
        >
          <Play className="h-4 w-4 translate-x-[1px]" />
        </button>
      </div>
    </div>
  );
}
