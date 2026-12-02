import { describe, expect, it } from "vitest";
import { emptyState } from "./engine";
import type { DecisionRecord } from "./model";
import { decisionChecks, learningSummary } from "./learning-summary";

const completed = "2026-12-02T10:00:00Z";
function decision(overrides: Partial<DecisionRecord> = {}): DecisionRecord {
  return {
    id: "later",
    dataMode: "fictional",
    tradeId: "t",
    ticker: "ANDMK",
    side: "buy",
    reasonType: "Haber",
    reason: "Kaynağı kontrol et.",
    horizon: 7,
    confidence: 3,
    positionPercent: 1,
    confirmedAt: "2026-12-02T10:01:00Z",
    simulationDate: "2026-01-05",
    reviewDate: "2026-01-12",
    locked: true,
    notes: [],
    checklist: {
      itemId: "rule",
      lessonId: "kaynak",
      kind: "source",
      text: "Kaynak ekle",
      status: "applied",
    },
    ...overrides,
  };
}
function fixture() {
  const state = emptyState("fictional");
  state.lessonProgress = [
    {
      lessonId: "kaynak",
      openedAt: "2026-12-02T09:59:00Z",
      completedAt: completed,
    },
  ];
  return state;
}
describe("Earned concepts", () => {
  it("keeps completion alone and application alone locked", () => {
    const state = fixture();
    expect(learningSummary(state).some((c) => c.earned)).toBe(false);
    state.lessonProgress = [];
    state.decisions = [decision()];
    expect(learningSummary(state)[0]).toMatchObject({
      earned: false,
      applications: 1,
    });
  });
  it("requires a strictly later confirmation, not earlier or simultaneous application", () => {
    const state = fixture();
    for (const confirmedAt of ["2026-12-02T09:59:00Z", completed]) {
      state.decisions = [decision({ confirmedAt })];
      expect(learningSummary(state)[0].earned).toBe(false);
    }
    state.decisions = [decision()];
    expect(learningSummary(state)[0]).toMatchObject({
      earned: true,
      applications: 1,
    });
    expect(
      learningSummary(state)
        .slice(1)
        .every((c) => !c.earned),
    ).toBe(true);
  });
  it("counts applications, never skips or mismatched lesson kinds", () => {
    const state = fixture(),
      applied = decision();
    state.decisions = [
      applied,
      decision({ id: "again" }),
      decision({
        id: "skip",
        checklist: { ...applied.checklist!, status: "skipped" },
      }),
      decision({
        id: "wrong",
        checklist: { ...applied.checklist!, kind: "exit" },
      }),
    ];
    expect(learningSummary(state)[0]).toMatchObject({
      earned: true,
      applications: 2,
      saved: true,
      rule: "Haberi kaynağından doğrula",
    });
    expect(learningSummary(state).map((c) => c.rule)).toEqual([
      "Haberi kaynağından doğrula",
      "Çıkış planı yaz",
      "Tek hisseye çok para koyma",
    ]);
  });
  it("rejects self-references, missing/foreign sources and reverse chronology", () => {
    const state = fixture(),
      applied = decision();
    for (const sourceDecisionId of ["later", "missing", "foreign", "future"]) {
      state.decisions = [
        decision({
          id: "foreign",
          dataMode: "history",
          confirmedAt: "2026-12-02T09:00:00Z",
        }),
        decision({
          id: "future",
          confirmedAt: "2026-12-02T11:00:00Z",
          checklist: undefined,
        }),
        decision({ checklist: { ...applied.checklist!, sourceDecisionId } }),
      ];
      expect(learningSummary(state)[0].earned).toBe(false);
    }
    state.decisions = [
      decision({
        id: "source",
        confirmedAt: "2026-12-02T09:00:00Z",
        checklist: undefined,
      }),
      decision({
        checklist: { ...applied.checklist!, sourceDecisionId: "source" },
      }),
    ];
    expect(learningSummary(state)[0].earned).toBe(true);
  });
  it("never earns from another mode's decisions or lesson sources", () => {
    const state = fixture();
    state.decisions = [decision({ dataMode: "history" })];
    expect(learningSummary(state)[0]).toMatchObject({
      earned: false,
      applications: 0,
    });
    state.decisions = [decision()];
    state.lessonProgress[0].sourceDecisionId = "foreign";
    expect(learningSummary(state)[0].earned).toBe(false);
  });
  it("counts checkable evidence independently of financial outcomes", () => {
    expect(decisionChecks(decision()).filter((c) => c.yes)).toHaveLength(1);
    expect(
      decisionChecks(decision({ source: "   ", exitPlan: "  " })).filter(
        (c) => c.yes,
      ),
    ).toHaveLength(1);
    expect(
      decisionChecks(
        decision({
          source: "https://example.com",
          exitPlan: "Açıklama değişirse yeniden bak.",
        }),
      ).every((c) => c.yes),
    ).toBe(true);
  });
});
