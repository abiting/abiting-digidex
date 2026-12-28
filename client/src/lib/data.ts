import raw from "@/data/digimon.json";
import groupsRaw from "@/data/groups.json";

const GROUPS = groupsRaw as Record<string, string[]>;
/** 特殊分類（皇家騎士團、七大魔王、奧林匹斯十二神等） */
export const groupsOf = (slug: string): string[] => GROUPS[slug] ?? [];
/** 篩選用的特殊分類清單（依隻數排序） */
export const GROUP_LIST: string[] = Object.values(GROUPS)
  .flat()
  .reduce<[string, number][]>((acc, g) => { const i = acc.findIndex(x => x[0] === g); if (i < 0) acc.push([g, 1]); else acc[i][1]++; return acc; }, [])
  .sort((a, b) => b[1] - a[1])
  .map(x => x[0]);

export type DnaPart = { en: string; zh: string; pzh: string; pen: string };
export type Req = { k: string; zh: string; raw: string; v?: number; stat?: string; parts?: DnaPart[] };
export type Edge = { slug: string; zh: string; en: string; reqs: Req[] };
export type Stats = { HP: number; SP: number; ATK: number; DEF: number; INT: number; SPI: number; SPD: number };
export type Mon = {
  num: number;
  slug: string;
  zh: string;
  en: string;
  stage: string;
  stageZh: string;
  order: number;
  attr: string | null;
  attrZh: string | null;
  dlc: boolean;
  type: string | null;
  typeZh: string | null;
  traits: { en: string; zh: string }[];
  stats: Stats;
  into: Edge[];
  img: boolean;
};

/** Insert a space at every CJK <-> Latin boundary in names (e.g. "XV獸" -> "XV 獸"). */
const spaceNames = (s: string) =>
  s
    .replace(/([\u4e00-\u9fff])([A-Za-z])/g, "$1 $2")
    .replace(/([A-Za-z])([\u4e00-\u9fff])/g, "$1 $2")
    .replace(/ {2,}/g, " ");

export const MONS = (raw as unknown as Mon[]).map(m => ({
  ...m,
  zh: spaceNames(m.zh),
  en: spaceNames(m.en),
  into: m.into.map(e => ({ ...e, zh: spaceNames(e.zh), en: spaceNames(e.en), reqs: e.reqs.map(r => ({ ...r, zh: spaceNames(r.zh) })) })),
}));
export const BY_SLUG: Record<string, Mon> = Object.fromEntries(MONS.map(m => [m.slug, m]));
export const FROM: Record<string, Edge[]> = Object.fromEntries(MONS.map(m => [m.slug, []]));
for (const m of MONS) {
  for (const e of m.into) {
    const dst = BY_SLUG[e.slug];
    if (dst) FROM[e.slug].push({ slug: m.slug, zh: m.zh, en: m.en, reqs: e.reqs });
  }
}
// Dedupe incoming edges
for (const k of Object.keys(FROM)) {
  const seen = new Set<string>();
  FROM[k] = FROM[k].filter(e => (seen.has(e.slug) ? false : (seen.add(e.slug), true)));
}

export const STAGE_ORDER = [
  "幼年期 I", "幼年期 II", "成長期", "裝甲體", "黃金裝甲體", "混合體（人型）", "混合體（獸型）",
  "成熟期", "完全體", "混合體（融合）", "究極體", "混合體（超越）", "超究極體",
];
export const STAGE_LIST = Array.from(new Set(MONS.map(m => m.stageZh))).sort(
  (a, b) => STAGE_ORDER.indexOf(a) - STAGE_ORDER.indexOf(b),
);
export const ATTR_LIST = ["疫苗種", "資料種", "病毒種", "自由種", "可變種", "不明種"];
export const TRAIT_LIST = Array.from(
  new Map(
    MONS.flatMap(m => m.traits)
      .sort((a, b) =>
        MONS.filter(x => x.traits.some(t => t.en === b.en)).length - MONS.filter(x => x.traits.some(t => t.en === a.en)).length)
      .map(t => [t.en, t]),
  ).values(),
);
export const STAT_KEYS: (keyof Stats)[] = ["HP", "SP", "ATK", "DEF", "INT", "SPI", "SPD"];
export const STAT_ZH: Record<string, string> = {
  HP: "HP", SP: "SP", ATK: "攻擊", DEF: "防禦", INT: "智力", SPI: "精神", SPD: "敏捷",
};

export const norm = (s: string) => s.toLowerCase().replace(/[\s\-_.'()（）:：・]/g, "");

export function matches(m: Mon, q: string) {
  if (!q) return true;
  const nq = norm(q);
  return norm(m.zh).includes(nq) || norm(m.en).includes(nq) || String(m.num).padStart(3, "0").includes(q.trim());
}

/** Vite base URL (ends with "/"); "/" on Manus, "/<repo>/" on GitHub Pages project sites. */
export const BASE: string = import.meta.env.BASE_URL || "/";
export const asset = (path: string) => BASE + path.replace(/^\//, "");
/** 遊戲內名稱為英文時，不重複顯示英文 */
export const enSub = (zh: string, en: string) => (en === zh ? null : en);

export const imgUrl = (m: Mon) => (m.img ? asset(`digimon/${m.slug}.webp`) : null);

/** Minimal requirement summary for compact chips. */
export function reqShort(r: Req): string {
  if (r.k === "stat" && r.v != null) return `${STAT_ZH[r.stat ?? ""] ?? r.stat} ${r.v}`;
  if (r.k === "rank" && r.v != null) return `幹員 LV${r.v}`;
  if (r.k === "talent" && r.v != null) return `才能 ${r.v}`;
  if (r.k === "item") return r.zh.replace(/^需要道具：\s*/, "");
  if (r.k === "dna") return r.zh.replace(/^DNA 合體進化：\s*/, "");
  return r.zh;
}

/** Ancestors of a mon, grouped by distance. */
export function ancestors(slug: string): string[] {
  const seen = new Set<string>();
  const q = [slug];
  while (q.length) {
    const s = q.shift()!;
    for (const e of FROM[s] ?? []) {
      if (!seen.has(e.slug)) {
        seen.add(e.slug);
        q.push(e.slug);
      }
    }
  }
  return Array.from(seen);
}

export function descendants(slug: string): string[] {
  const seen = new Set<string>();
  const q = [slug];
  while (q.length) {
    const s = q.shift()!;
    for (const e of BY_SLUG[s]?.into ?? []) {
      if (!seen.has(e.slug) && e.slug !== slug) {
        seen.add(e.slug);
        q.push(e.slug);
      }
    }
  }
  return Array.from(seen);
}

/** Terminal evolutions reachable from slug (no further evolutions, or Mega+). */
export function terminalForms(slug: string): Mon[] {
  const out: Mon[] = [];
  for (const s of descendants(slug)) {
    const m = BY_SLUG[s];
    if (!m) continue;
    if (m.order >= 6 && (m.into.length === 0 || m.order === 7)) out.push(m);
  }
  return out.sort((a, b) => a.num - b.num);
}

export type TreeNode = { slug: string; reqs: Req[]; children: TreeNode[]; depth: number; cycle?: boolean };

/** Expandable descendant tree (guards against cycles). */
export function buildTree(slug: string, depth = 0, path: string[] = []): TreeNode[] {
  const m = BY_SLUG[slug];
  if (!m) return [];
  return m.into
    .filter(e => BY_SLUG[e.slug])
    .map(e => {
      const cycle = path.includes(e.slug);
      return {
        slug: e.slug,
        reqs: e.reqs,
        depth: depth + 1,
        cycle,
        children: cycle || depth > 8 ? [] : buildTree(e.slug, depth + 1, [...path, slug]),
      };
    });
}

export const LINEAGES: Record<string, string> = {
  "In-Training I": "幼年期 I", "In-Training II": "幼年期 II", Rookie: "成長期", Champion: "成熟期",
  Ultimate: "完全體", Mega: "究極體", "Mega+": "超究極體",
};

/** Up to `max` distinct evolution paths from -> to, as lists of edge steps. */
export function pathsTo(from: string, to: string, max = 2, maxDepth = 14): Edge[][] {
  const out: Edge[][] = [];
  const walk = (cur: string, path: Edge[], depth: number) => {
    if (out.length >= max || depth > maxDepth) return;
    if (cur === to) {
      out.push(path);
      return;
    }
    const m = BY_SLUG[cur];
    if (!m) return;
    const seen = new Set(path.map(p => p.slug));
    for (const e of m.into) {
      if (seen.has(e.slug) || !BY_SLUG[e.slug]) continue;
      walk(e.slug, [...path, e], depth + 1);
    }
  };
  walk(from, [], 0);
  return out;
}
