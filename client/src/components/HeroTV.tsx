import { asset } from "@/lib/data";
import type { RefObject } from "react";

/**
 * 首頁電腦版標題右側：《數碼寶貝 04》劇照，套復古 CRT 電視特效（掃描線、輕微色偏、閃爍、掃光帶）
 */
export default function HeroTV({ tvRef }: { tvRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={tvRef} aria-hidden className="tv04 hidden xl:block absolute right-0 top-0 w-[330px] min-[1360px]:w-[370px]">
      <div className="tv04-screen">
        <img src={asset("hero-04.webp")} alt="數碼寶貝 04" width={760} height={519} loading="eager" draggable={false} className="tv04-img" />
        <span className="tv04-sweep" />
        <span className="tv04-lines" />
        <span className="tv04-vig" />
        <span className="tv04-tag">數碼寶貝 04</span>
      </div>
    </div>
  );
}
