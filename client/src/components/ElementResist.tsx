import resist from "@/data/resist.json";
import type { ReactNode } from "react";

type Key = "fire" | "water" | "plant" | "ice" | "electricity" | "earth" | "steel" | "wind" | "light" | "dark" | "null";
type R = Partial<Record<Key, number>>;
const DATA = resist as Record<string, R>;

const O = "#0a0e13"; // 外框線
const ORDER: Key[] = ["fire", "water", "plant", "ice", "electricity", "earth", "steel", "wind", "light", "dark", "null"];
const ZH: Record<Key, string> = { fire: "火", water: "水", plant: "草", ice: "冰", electricity: "電", earth: "地", steel: "鋼", wind: "風", light: "光", dark: "闇", null: "無" };

const SYM: Record<"w2" | "w15" | "res" | "imm" | "n", ReactNode> = {
  w2: <svg viewBox="0 0 14 14" className="w-3.5 h-3.5"><circle cx="7" cy="7" r="5.2" fill="none" stroke="#1fc6ff" strokeWidth="1.8" /><circle cx="7" cy="7" r="1.9" fill="#1fc6ff" /></svg>,
  w15: <svg viewBox="0 0 14 14" className="w-3.5 h-3.5"><circle cx="7" cy="7" r="5.2" fill="none" stroke="#1fc6ff" strokeWidth="1.8" /></svg>,
  res: <svg viewBox="0 0 14 14" className="w-3.5 h-3.5"><path d="M7 1.6 12.8 12H1.2z" fill="#0b1620" stroke="#ff4d5e" strokeWidth="1.6" strokeLinejoin="round" /></svg>,
  imm: <svg viewBox="0 0 14 14" className="w-3.5 h-3.5"><path d="M3 3l8 8M11 3l-8 8" stroke="#ff4d5e" strokeWidth="2" strokeLinecap="round" /></svg>,
  n: <svg viewBox="0 0 14 14" className="w-3.5 h-3.5"><path d="M3.5 7h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>,
};

export default function ElementResist({ slug }: { slug: string }) {
  const r = DATA[slug];
  if (!r) return null;
  return (
    <div className="resbar mt-6">
      {ORDER.map(k => {
        const v = r[k] ?? 1;
        const sym = v >= 2 ? "w2" : v > 1 ? "w15" : v === 0 ? "imm" : v < 1 ? "res" : "n";
        const tip = `${ZH[k]}：${v === 0 ? "無效" : v > 1 ? `${v} 倍傷害` : v < 1 ? `${v} 倍傷害` : "正常"}`;
        return (
          <div key={k} className="relative flex flex-col items-center sm:flex-1" title={tip}>
            <img src={`/elements/${k}.webp`} alt={ZH[k]} width={32} height={32} className="block w-[23px] h-[23px] sm:w-8 sm:h-8 shrink-0 object-contain select-none"
              draggable={false} style={{ opacity: sym === "n" ? 0.45 : 1, filter: sym === "w2" || sym === "w15" ? "drop-shadow(0 0 6px #1fc6ff99)" : sym === "res" ? "drop-shadow(0 0 6px #ff4d5e88)" : undefined }} />
            <div className="h-4 mt-1 flex items-center justify-center">{SYM[sym]}</div>
          </div>
        );
      })}
    </div>
  );
}
