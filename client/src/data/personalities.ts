// 本作 16 種基礎個性。成長值＝每次升級時加在該數碼獸成長量上的加成（社群測試，wikiwiki.jp/digimon_ts 育成頁）
// 中文譯名依遊戲繁中；EN 名稱為英文版用語
export type StatKey = "HP" | "SP" | "ATK" | "DEF" | "INT" | "SPI" | "SPD";

export const STAT_ZH: Record<StatKey, string> = {
  HP: "HP", SP: "SP", ATK: "攻擊", DEF: "防禦", INT: "智力", SPI: "精神", SPD: "敏捷",
};

export type CoreId = "valor" | "amicability" | "philanthropy" | "wisdom";

export const CORES: { id: CoreId; zh: string; en: string; stat: StatKey; bond: string }[] = [
  { id: "valor", zh: "勇猛", en: "Valor", stat: "ATK", bond: "勇猛羈絆" },
  { id: "amicability", zh: "友好", en: "Amicability", stat: "DEF", bond: "友好羈絆" },
  { id: "philanthropy", zh: "博愛", en: "Philanthropy", stat: "SPI", bond: "博愛羈絆" },
  { id: "wisdom", zh: "知啟", en: "Wisdom", stat: "INT", bond: "知啟羈絆" },
];

export type Personality = {
  en: string; zh: string; core: CoreId;
  growth: Partial<Record<StatKey, number>>;
};

export const PERSONALITIES: Personality[] = [
  { en: "Zealous", zh: "熱血", core: "valor", growth: { ATK: 2, SPD: 3 } },
  { en: "Brave", zh: "勇敢", core: "valor", growth: { SP: 2, ATK: 3 } },
  { en: "Reckless", zh: "匹夫之勇", core: "valor", growth: { HP: 4, ATK: 2 } },
  { en: "Daring", zh: "膽識非凡", core: "valor", growth: { ATK: 2, DEF: 3 } },
  { en: "Opportunistic", zh: "投機分子", core: "amicability", growth: { DEF: 3, SPI: 3 } },
  { en: "Friendly", zh: "和藹可親", core: "amicability", growth: { ATK: 3, DEF: 3 } },
  { en: "Sociable", zh: "善於社交", core: "amicability", growth: { SP: 4, DEF: 3 } },
  { en: "Compassionate", zh: "饒富人情味", core: "amicability", growth: { HP: 2, DEF: 4 } },
  { en: "Adoring", zh: "慈愛", core: "philanthropy", growth: { DEF: 2, SPI: 4 } },
  { en: "Devoted", zh: "犧牲奉獻", core: "philanthropy", growth: { INT: 3, SPI: 3 } },
  { en: "Tolerant", zh: "包容力", core: "philanthropy", growth: { SP: 4, SPI: 3 } },
  { en: "Overprotective", zh: "過度保護", core: "philanthropy", growth: { HP: 4, SPI: 3 } },
  { en: "Enlightened", zh: "天啟", core: "wisdom", growth: { SP: 4, INT: 2 } },
  { en: "Sly", zh: "壞點子", core: "wisdom", growth: { HP: 4, INT: 2 } },
  { en: "Astute", zh: "聰穎", core: "wisdom", growth: { INT: 3, SPD: 2 } },
  { en: "Strategic", zh: "戰略家", core: "wisdom", growth: { INT: 2, SPI: 3 } },
];

export const personalityByEn = (en: string) => PERSONALITIES.find(p => p.en === en);
