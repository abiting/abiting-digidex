import type { ReactNode } from "react";
import resist from "@/data/resist.json";

type Key = "fire" | "water" | "plant" | "ice" | "electricity" | "earth" | "steel" | "wind" | "light" | "dark" | "null";
type R = Partial<Record<Key, number>>;
const DATA = resist as Record<string, R>;

const O = "#0a0e13"; // 外框線
const DEFS = (
  <defs>
    <linearGradient id="er-fire" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff2a00" /><stop offset="1" stopColor="#ff8a00" /></linearGradient>
    <linearGradient id="er-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fd0ff" /><stop offset="1" stopColor="#1570ff" /></linearGradient>
    <linearGradient id="er-plant" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a6ff4d" /><stop offset="1" stopColor="#19b83a" /></linearGradient>
    <linearGradient id="er-ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#eef6ff" /><stop offset="1" stopColor="#7fa8d9" /></linearGradient>
    <linearGradient id="er-ele" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffd000" /><stop offset="1" stopColor="#ff7a00" /></linearGradient>
    <linearGradient id="er-earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c4843f" /><stop offset="1" stopColor="#7a4a1c" /></linearGradient>
    <linearGradient id="er-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d6dde4" /><stop offset="1" stopColor="#6b7580" /></linearGradient>
    <linearGradient id="er-wind" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9fbef" /><stop offset="1" stopColor="#3fb59a" /></linearGradient>
    <linearGradient id="er-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff35c" /><stop offset="1" stopColor="#ffb400" /></linearGradient>
    <linearGradient id="er-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b07bff" /><stop offset="1" stopColor="#4c1d95" /></linearGradient>
    <linearGradient id="er-null" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9d1d9" /><stop offset="1" stopColor="#5b6570" /></linearGradient>
  </defs>
);

const ICONS: Record<Key, ReactNode> = {
  fire: (<>
    <path d="M16 3c1.5 4.5 6 6.5 6 12a6 6 0 0 1-12 0c0-2.5 1-4 2.5-5.5.2 2.4 1.2 3.6 2.6 3.6-1-3.4-.6-7.4.9-10.1z" fill="url(#er-fire)" stroke={O} strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M16 15c1 1.8 2.6 2.6 2.6 4.6a2.6 2.6 0 0 1-5.2 0c0-1.4.9-2 1.6-3 .2 1 .7 1.4 1.3 1.4-.4-1-.6-2-.3-3z" fill="#ffd84d" stroke={O} strokeWidth="1" />
  </>),
  water: (<>
    <path d="M16 3S6.5 13.2 6.5 19.5a9.5 9.5 0 0 0 19 0C25.5 13.2 16 3 16 3z" fill="url(#er-water)" stroke={O} strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M11 19.5c0-2.2 1.3-4.6 2.6-6.2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".85" />
  </>),
  plant: (<>
    <path d="M16 27c0-7 0-13 0-22" stroke={O} strokeWidth="2" strokeLinecap="round" />
    <path d="M16 27C9 20 5 14 6 5c7 1.5 11 7 10 22z" fill="url(#er-plant)" stroke={O} strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M16 27c7-7 11-13 10-22-7 1.5-11 7-10 22z" fill="url(#er-plant)" stroke={O} strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M16 27c-3-8-3-15 0-20 3 5 3 12 0 20z" fill="#c8ff66" stroke={O} strokeWidth="1.2" strokeLinejoin="round" />
  </>),
  ice: (<>
    <g stroke={O} strokeWidth="1.3" strokeLinejoin="round">
      <path d="M16 2l3 14-3 14-3-14z" fill="url(#er-ice)" />
      <path d="M16 2l3 14-3 14-3-14z" fill="url(#er-ice)" transform="rotate(60 16 16)" />
      <path d="M16 2l3 14-3 14-3-14z" fill="url(#er-ice)" transform="rotate(120 16 16)" />
    </g>
    <circle cx="16" cy="16" r="2.4" fill="#fff" stroke={O} strokeWidth="1.1" />
  </>),
  electricity: (<>
    <circle cx="7" cy="8" r="2.4" fill="#fff" stroke={O} strokeWidth="1.2" />
    <path d="M18 3 8 18h7l-3 11 12-15h-7l4-11z" fill="url(#er-ele)" stroke={O} strokeWidth="1.4" strokeLinejoin="round" />
  </>),
  earth: (<>
    <circle cx="16" cy="16" r="12.5" fill="url(#er-earth)" stroke={O} strokeWidth="1.5" />
    <path d="M4 15c4-3 8 2 12-1s8 1 12-1" stroke="#e7b47a" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M4 22c4-3 8 2 12-1s8 1 12-1" stroke="#e7b47a" strokeWidth="3" fill="none" strokeLinecap="round" />
    <circle cx="11" cy="12" r="1.6" fill={O} />
    <circle cx="21" cy="12" r="1.6" fill={O} />
  </>),
  steel: (<>
    <path d="M10 3h12v4l-4 3v14l2 5H12l2-5V10L10 7z" fill="url(#er-steel)" stroke={O} strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M12.5 15h7M12.5 19h7M12.5 23h7" stroke={O} strokeWidth="1.4" strokeLinecap="round" />
  </>),
  wind: (<>
    <path d="M3 8h19l6 6-9 11-5-5 7-5H3z" fill="url(#er-wind)" stroke={O} strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M6 12h13l4 3" stroke="#fff" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity=".7" />
  </>),
  light: (<>
    <circle cx="16" cy="16" r="9.5" fill="none" stroke="url(#er-light)" strokeWidth="5" />
    <path d="M16 1.5v29M1.5 16h29" stroke="url(#er-light)" strokeWidth="3" strokeLinecap="round" />
    <circle cx="16" cy="16" r="4.5" fill="#fff8c9" stroke={O} strokeWidth="1.2" />
  </>),
  dark: (<>
    <circle cx="16" cy="15.5" r="12" fill="url(#er-dark)" stroke={O} strokeWidth="1.5" />
    <path d="M10 20c3.5 3 8.5 3 12 0" stroke="#3b0f80" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M8 9c2-1.5 4-1.5 6 0" stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity=".6" />
  </>),
  null: (<>
    <path d="M16 2.5 28 9.2v13.6L16 29.5 4 22.8V9.2z" fill="url(#er-null)" stroke={O} strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M9.5 16h13" stroke={O} strokeWidth="2.4" strokeLinecap="round" />
  </>),
};

const ORDER: Key[] = ["fire", "water", "plant", "ice", "electricity", "earth", "steel", "wind", "light", "dark", "null"];
const ZH: Record<Key, string> = { fire: "火", water: "水", plant: "草", ice: "冰", electricity: "電", earth: "地", steel: "鋼", wind: "風", light: "光", dark: "闇", null: "無" };

export default function ElementResist({ slug }: { slug: string }) {
  const r = DATA[slug];
  if (!r) return null;
  return (
    <div className="resbar mt-6">
      <svg width="0" height="0" className="absolute">{DEFS}</svg>
      {ORDER.map(k => {
        const v = r[k] ?? 1;
        const weak = v > 1, res = v < 1 && v > 0, imm = v === 0;
        const tip = `${ZH[k]}：${imm ? "無效" : weak ? `${v} 倍傷害` : res ? "傷害減半" : "正常"}`;
        return (
          <div key={k} className="relative shrink-0" title={tip}>
            <svg viewBox="0 0 32 32" className="w-8 h-8" style={{ opacity: weak || res || imm ? 1 : 0.5, filter: weak || res || imm ? `drop-shadow(0 0 5px ${weak ? "#ff5a5a" : res ? "#5ab4ff" : "#c3ccd4"}88)` : undefined }}>
              {ICONS[k]}
            </svg>
            {weak && <span className="er-mark" style={{ color: "#ff5a5a" }}>▲</span>}
            {res && <span className="er-mark" style={{ color: "#5ab4ff" }}>△</span>}
            {imm && <span className="er-mark" style={{ color: "#c3ccd4" }}>×</span>}
          </div>
        );
      })}
    </div>
  );
}
