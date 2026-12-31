import resist from "@/data/resist.json";

type Key = "fire" | "water" | "plant" | "ice" | "electricity" | "earth" | "steel" | "wind" | "light" | "dark" | "null";

const ELEMENTS: { k: Key; zh: string; c: string; p: string }[] = [
  { k: "fire", zh: "火", c: "#ff6b3d", p: "M12 2c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4 .2 2 1 3 2 3-.8-3-.3-6.5 1-9z" },
  { k: "water", zh: "水", c: "#3aa0ff", p: "M12 2.5S5 10.3 5 14.5a7 7 0 0 0 14 0C19 10.3 12 2.5 12 2.5z" },
  { k: "plant", zh: "草", c: "#4bd16b", p: "M5 19c0-8 5-13 14-15 0 9-5 14-14 15zm0 0c2-3 4-5 8-7" },
  { k: "ice", zh: "冰", c: "#7fdcff", p: "M12 2v20M3.5 7l17 10M3.5 17l17-10M9 4l3 3 3-3M9 20l3-3 3 3" },
  { k: "electricity", zh: "電", c: "#ffd23f", p: "M13.5 2 5 13.5h6L10 22l9-12h-6z" },
  { k: "earth", zh: "地", c: "#c98b4b", p: "M2 20 9 7l4 7 3-4 6 10z" },
  { k: "steel", zh: "鋼", c: "#a8b4bf", p: "M12 2 20 6.5v11L12 22 4 17.5v-11z M12 8.5 15.5 10.5v4L12 16.5 8.5 14.5v-4z" },
  { k: "wind", zh: "風", c: "#3fe0c5", p: "M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h6" },
  { k: "light", zh: "光", c: "#fff2a8", p: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" },
  { k: "dark", zh: "闇", c: "#a06bff", p: "M15.5 3A9 9 0 1 0 21 16.6 7.5 7.5 0 0 1 15.5 3z" },
  { k: "null", zh: "無", c: "#9aa6b2", p: "M12 2.5 20.2 7.2v9.6L12 21.5 3.8 16.8V7.2z" },
];

type R = Partial<Record<Key, number>>;
const DATA = resist as Record<string, R>;

export default function ElementResist({ slug }: { slug: string }) {
  const r = DATA[slug];
  if (!r) return null;
  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-x-5 gap-y-4">
        {ELEMENTS.map(e => {
          const v = r[e.k] ?? 1;
          const weak = v > 1, res = v < 1 && v > 0, imm = v === 0;
          const tip = `${e.zh}：${imm ? "無效" : weak ? `${v} 倍傷害` : res ? "傷害減半" : "正常"}`;
          return (
            <div key={e.k} className="relative w-8 h-8" title={tip}>
              <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke={e.c} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"
                style={{ opacity: weak || res || imm ? 1 : 0.45, filter: weak || res || imm ? `drop-shadow(0 0 4px ${e.c}66)` : undefined }}>
                <path d={e.p} />
              </svg>
              {weak && <span className="absolute -bottom-2.5 -right-1.5 text-[11px] font-bold leading-none" style={{ color: "#ff5a5a", textShadow: "0 0 4px rgba(255,60,60,.8)" }}>▲</span>}
              {res && <span className="absolute -bottom-2.5 -right-1.5 text-[11px] font-bold leading-none" style={{ color: "#5ab4ff", textShadow: "0 0 4px rgba(60,150,255,.8)" }}>△</span>}
              {imm && <span className="absolute -bottom-2.5 -right-1.5 text-[11px] font-bold leading-none" style={{ color: "#c3ccd4" }}>×</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
