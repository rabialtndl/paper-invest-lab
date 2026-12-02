import { describe, expect, it } from "vitest";
import { buildDemo, replaceWorkspace, validateWorkspace } from "./demo";
import { emptyState, isReady } from "./engine";
import { fictionalSnapshot } from "./fictional";
import { fictionalSessions } from "./fictional-scenario";
import { decisionChecks, learningSummary } from "./learning-summary";
import { historyRepository } from "./history/repository";
import { historySnapshot } from "./history/access";
import { openLesson, completeLesson, saveChecklist } from "./learning-actions";
import type { LabState } from "./model";
import { readFileSync } from "node:fs";
const origin = "https://course-demo.example";
const snapshot = async (s: LabState, date: string) =>
  s.dataMode === "fictional"
    ? fictionalSnapshot(date)
    : historySnapshot(
        (await historyRepository()).companies,
        date,
        s.trades.map((t) => t.dataDate),
      );
describe("Validated, isolated demo replay", () => {
  it("creates opposite financial/quality outcomes, a later application and exactly one earned badge", async () => {
    const s = await buildDemo("fictional", snapshot, origin);
    expect(s.account.simulationDate).toBe(fictionalSessions()[30]);
    expect(s.decisions).toHaveLength(3);
    expect(
      s.decisions.map((d) => decisionChecks(d).filter((c) => c.yes).length),
    ).toEqual([1, 3, 3]);
    expect(s.decisions.map((d) => isReady(s, d))).toEqual([true, true, false]);
    const market = fictionalSnapshot(s.account.simulationDate);
    for (const [ticker, positive] of [
      ["ANDMK", true],
      ["KRDEN", false],
    ] as const) {
      const trade = s.trades.find((t) => t.ticker === ticker)!;
      expect(
        market.companies.find((c) => c.ticker === ticker)!.quote.close >
          trade.price,
      ).toBe(positive);
    }
    expect(s.decisions.every((d) => d.locked && d.demo)).toBe(true);
    expect(s.lessonProgress).toHaveLength(1);
    const concepts = learningSummary(s);
    expect(concepts.map((c) => c.earned)).toEqual([true, false, false]);
    expect(concepts[0].applications).toBe(1);
    expect(concepts[0].taughtBy && concepts[0].taughtBy.id).toBe(
      s.decisions[0].id,
    );
    expect(Date.parse(s.lessonProgress[0].completedAt!)).toBeLessThan(
      Date.parse(s.decisions[2].confirmedAt),
    );
  });
  it("creates one ready and one pending real-history decision without fictional records", async () => {
    const s = await buildDemo("history", snapshot, origin);
    expect(s.decisions.map((d) => isReady(s, d))).toEqual([true, false]);
    expect(s.decisions.map((d) => d.ticker)).toEqual(["AAPL", "MSFT"]);
    expect(s.trades.every((t) => t.dataMode === "history")).toBe(true);
  });
  it("requires confirmation, replaces user records instead of mixing, and rejects mixed provenance", async () => {
    const user = emptyState("fictional");
    user.recentSearches = ["user record"];
    const before = JSON.stringify(user),
      demo = await buildDemo("fictional", snapshot, origin);
    expect(() => replaceWorkspace(user, demo, false)).toThrow("onay");
    const next = replaceWorkspace(user, demo, true);
    expect(next.recentSearches).toEqual([]);
    expect(next.decisions.every((d) => d.demo)).toBe(true);
    expect(JSON.stringify(user)).toBe(before);
    expect(() => replaceWorkspace(user, emptyState("history"), true)).toThrow(
      "karıştırılamaz",
    );
    const mixed = structuredClone(next);
    delete mixed.decisions[0].demo;
    expect(() => validateWorkspace(mixed)).toThrow("aynı çalışma alanında");
    const repeated = replaceWorkspace(
      next,
      await buildDemo("fictional", snapshot, origin),
      true,
    );
    expect(repeated.decisions).toHaveLength(3);
    const reset = replaceWorkspace(repeated, emptyState("fictional"), true);
    expect(reset.decisions).toEqual([]);
    expect(reset.demo).toBeUndefined();
  });
  it("cannot bypass the ordinary lesson completion prerequisites", () => {
    expect(() => completeLesson(emptyState("fictional"), "kaynak")).toThrow(
      "dersi aç",
    );
    expect(() => saveChecklist(emptyState("fictional"), "kaynak")).toThrow(
      "dersi tamamla",
    );
  });
  it("uses public same-origin source notes available by each decision date, not private repository or future data", async () => {
    const s = await buildDemo("fictional", snapshot, origin);
    for (const d of s.decisions.filter((d) => d.source)) {
      const url = new URL(d.source!);
      expect(url.origin).toBe(origin);
      const html = readFileSync("public" + url.pathname, "utf8");
      expect(html).toContain("Kurgusal veri");
      const published = /datetime="([\d-]+)"/.exec(html)![1];
      expect(published <= d.simulationDate).toBe(true);
      expect(html).not.toMatch(/<script|fictional-scenario.json/);
    }
  });
  it("opens a bookmarked lesson after its source decision was reset without inventing attribution", () => {
    const s = emptyState("fictional");
    openLesson(s, "plan", "old-deleted-decision");
    completeLesson(s, "plan");
    saveChecklist(s, "plan", "old-deleted-decision");
    expect(s.lessonProgress[0].sourceDecisionId).toBeUndefined();
    expect(s.activeChecklist?.sourceDecisionId).toBeUndefined();
    expect(learningSummary(s).some((c) => c.earned)).toBe(false);
  });
});
