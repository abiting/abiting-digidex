import resist from "@/data/resist.json";

type Key = "fire" | "water" | "plant" | "ice" | "electricity" | "earth" | "steel" | "wind" | "light" | "dark" | "null";
type R = Partial<Record<Key, number>>;
const DATA = resist as Record<string, R>;

const O = "#0a0e13"; // 外框線
const ORDER: Key[] = ["fire", "water", "plant", "ice", "electricity", "earth", "steel", "wind", "light", "dark", "null"];
const ZH: Record<Key, string> = { fire: "火", water: "水", plant: "草", ice: "冰", electricity: "電", earth: "地", steel: "鋼", wind: "風", light: "光", dark: "闇", null: "無" };

export default function ElementResist({ slug }: { slug: string }) {
  const r = DATA[slug];
  if (!r) return null;
  return (
    <div className="resbar mt-6 !grid grid-cols-6 gap-y-3 sm:!flex">
      {ORDER.map(k => {
        const v = r[k] ?? 1;
        const weak = v > 1, res = v < 1 && v > 0, imm = v === 0;
        const tip = `${ZH[k]}：${imm ? "無效" : weak ? `${v} 倍傷害` : res ? "傷害減半" : "正常"}`;
        return (
          <div key={k} className="relative flex justify-center sm:flex-1" title={tip}>
            <img src={`/elements/${k}.webp`} alt={ZH[k]} width={32} height={32} className="block w-8 h-8 sm:w-8 sm:h-8 shrink-0 select-none" draggable={false}
              style={{ opacity: weak || res || imm ? 1 : 0.45, filter: weak || res || imm ? `drop-shadow(0 0 6px ${weak ? "#5ab4ff" : res ? "#ff5a5a" : "#c3ccd4"}99)` : undefined }} />
            {weak && <span className="er-mark" style={{ color: "#5ab4ff" }}>○</span>}
            {res && <span className="er-mark" style={{ color: "#ff5a5a" }}>△</span>}
            {imm && <span className="er-mark" style={{ color: "#c3ccd4" }}>×</span>}
          </div>
        );
      })}
    </div>
  );
}
