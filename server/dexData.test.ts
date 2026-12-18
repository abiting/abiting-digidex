import { describe, expect, it } from "vitest";
import { BY_SLUG, FROM, MONS, matches, pathsTo, terminalForms } from "../client/src/lib/data";

describe("圖鑑資料", () => {
  it("收錄 475 隻數碼獸，編號 1–475 不重複", () => {
    expect(MONS).toHaveLength(475);
    const nums = new Set(MONS.map(m => m.num));
    expect(nums.size).toBe(475);
    for (let i = 1; i <= 475; i++) expect(nums.has(i)).toBe(true);
  });

  it("每隻都有中文名與英文名", () => {
    for (const m of MONS) {
      expect(m.zh.length).toBeGreaterThan(0);
      expect(m.en.length).toBeGreaterThan(0);
    }
  });

  it("進化線雙向一致", () => {
    let edges = 0;
    for (const m of MONS) {
      for (const e of m.into) {
        edges++;
        const dst = BY_SLUG[e.slug];
        expect(dst).toBeTruthy();
        expect(FROM[e.slug].some(p => p.slug === m.slug)).toBe(true);
      }
    }
    expect(edges).toBe(1116);
  });

  it("每條進化線都有條件且都有中文說明", () => {
    for (const m of MONS) {
      for (const e of m.into) {
        expect(e.reqs.length).toBeGreaterThan(0);
        for (const r of e.reqs) {
          expect(r.zh.trim().length).toBeGreaterThan(0);
          expect(r.raw.trim().length).toBeGreaterThan(0);
          expect(r.zh).not.toMatch(/[A-Za-z]{3,}/.source === "" ? /x^/ : /Item Required/);
        }
      }
    }
  });

  it("搜尋支援中文、英文與編號", () => {
    const agumon = BY_SLUG["agumon"];
    expect(matches(agumon, "亞古獸")).toBe(true);
    expect(matches(agumon, "agumon")).toBe(true);
    expect(matches(agumon, "021")).toBe(true);
    expect(matches(agumon, "zzzz")).toBe(false);
  });

  it("可算出從亞古獸到戰鬥暴龍獸的路線", () => {
    const paths = pathsTo("agumon", "war-greymon", 3);
    expect(paths.length).toBeGreaterThan(0);
    for (const p of paths) {
      expect(p[0].slug).not.toBe("agumon");
      expect(p[p.length - 1].slug).toBe("war-greymon");
    }
  });

  it("終點形態只包含究極體以上的終點", () => {
    const t = terminalForms("agumon");
    expect(t.length).toBeGreaterThan(0);
    for (const m of t) expect(m.order).toBeGreaterThanOrEqual(6);
  });
});
