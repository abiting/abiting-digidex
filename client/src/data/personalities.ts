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

// 個性技能（來源：game8.co 個性技能列表、巴哈姆特整理）。每區 2 個通用技能，每種個性 2 個稀有個性技能。
// gold＝二周目強力特性（使用者實戰後評定）。desc 先整理、暫不顯示。
export type PersonaSkill = { en: string; zh: string; gold?: boolean; desc: string };

const S = (en: string, zh: string, desc: string, gold = false): PersonaSkill => ({ en, zh, desc, gold });

export const CORE_COMMON_SKILLS: Record<CoreId, PersonaSkill[]> = {
  valor: [
    S("Warrior Wisdom", "戰士的領會", "物理攻擊技能的消耗 SP 下降 10%。"),
    S("Song of Triumph", "戰友的凱歌", "CP 增加量微幅提升。"),
  ],
  amicability: [
    S("Prankster", "喜歡惡作劇", "提升技能負面效果的命中率。"),
    S("Cheer", "應援歌", "戰鬥開始時，隊伍成員的友情總和越高，我方全體的攻擊力與智力提升越多。"),
  ],
  philanthropy: [
    S("Healing Wisdom", "治愈的領會", "恢復技能的消耗 SP 下降 10%。"),
    S("SP Supplement", "安寧成分補充", "以自己的技能恢復我方 HP 時，也會恢復該對象最大 SP 的 10%。"),
  ],
  wisdom: [
    S("Secret Sage Art", "賢者的秘技", "攻擊會變成魔法攻擊。"),
    S("Magical Wisdom", "魔法的領會", "魔法攻擊技能的消耗 SP 下降 10%。"),
  ],
};

export const RARE_SKILLS: Record<string, [PersonaSkill, PersonaSkill]> = {
  Zealous: [S("First in Line", "打頭陣", "行動順序維持在第一位。"), S("Fast Break", "快攻", "前三輪提升攻擊力（輪數越早，攻擊力越高）。", true)],
  Brave: [S("Vitality Theft", "活力搶奪", "將物理攻擊技能造成傷害的 10% 轉為 HP 恢復自己。"), S("Extra Strikes Tech", "追擊強襲的精髓", "觸發追擊強襲時，額外追加攻擊。")],
  Reckless: [S("Counter", "反擊", "受到攻擊時，有一定機率以攻擊反擊（HP 越低機率越高）。"), S("Steadfast Might", "不屈的力量", "HP 低於 90% 時提升攻擊力（HP 越少越高）。")],
  Daring: [S("Strategic Order", "作戰指令", "爆擊率提升 5%。"), S("Stout Defense", "堅定守護", "自身 HP 越高，防禦力越高。")],
  Opportunistic: [S("Planning Ahead", "事前對策", "戰鬥開始時，隊伍成員的友情總和越高，敵方全體的防禦力與精神下降越多。"), S("Slow Starter", "漸入佳境", "第四輪後提升攻擊力（輪數越多越高）。", true)],
  Friendly: [S("Strategic Order", "作戰指令", "爆擊率提升 5%。"), S("Fortifying Charge", "加油蓄氣", "以自己的技能恢復我方 HP 時，該對象的全能力值提升。")],
  Sociable: [S("Booing", "倒喝采", "自己技能造成的負面效果持續回合數 +2。"), S("Weak Point Blitz", "弱點連彈", "我方連續攻擊敵方弱點時，提升自己造成的傷害。")],
  Compassionate: [S("Hustle Cry", "拼命打氣", "自己技能造成的增益效果持續回合數 +2。"), S("Stout Strength", "堅若磐石的力量", "自身 HP 越高，攻擊力越高。")],
  Adoring: [S("Follow-Up", "跟隨在後", "行動順序維持在最後一位。"), S("Prayer for Aid", "互相扶持的祈禱", "每一輪開始時，微幅恢復我方全體 HP。")],
  Devoted: [S("First Aid", "緊急治療", "以自己的恢復技能恢復我方 HP 時，同時解除對象的受傷狀態。"), S("Stout Spirit", "無可動搖的精神", "自身 HP 越高，精神越高。")],
  Tolerant: [S("Rally Blessing", "再次奮起的祝福", "無法戰鬥時，每場戰鬥限一次，以 HP 50% 復活。"), S("Steadfast Heart", "不屈的心靈", "HP 低於 90% 時提升防禦力（HP 越少越高）。")],
  Overprotective: [S("First in Line", "打頭陣", "行動順序維持在第一位。"), S("Great Embrace", "偉大擁抱", "使用恢復技能時，可恢復至最大 HP 的 200%。", true)],
  Enlightened: [S("Haymaker", "竭盡全力的一擊", "爆擊傷害提升 20%。"), S("Intense Focus", "短期專注", "前三輪提升智力（輪數越早，智力越高）。", true)],
  Sly: [S("Combo Magic", "連續魔法", "使用魔法技能時，有一定機率發動相同技能（HP 越低機率越高）。"), S("Meditation", "悠哉冥想", "第四輪後提升智力（輪數越多越高）。", true)],
  Astute: [S("Magic Theft", "魔力搶奪", "將魔法攻擊技能造成傷害的 10% 轉為 SP 恢復自己。"), S("Steadfast Emotion", "不屈的意念", "HP 低於 90% 時提升智力（HP 越少越高）。")],
  Strategic: [S("Follow-Up", "跟隨在後", "行動順序維持在最後一位。"), S("Soothing Song", "安寧之歌", "每一輪開始時，微幅恢復我方全體 SP。", true)],
};
