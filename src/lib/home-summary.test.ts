import { EMPTY_LEARNING } from "./learning/progress";
import { TOPICS } from "./learning/topics";
import { describe, expect, it } from "vitest";
import { homeSummary, strategySummary } from "./home-summary";
import { buildDemo } from "./demo";
import { emptyState } from "./engine";
import { fictionalSnapshot } from "./fictional";
import { historyRepository } from "./history/repository";
import { historySnapshot } from "./history/access";
import { EMPTY_LEDGER } from "./backtest/experiments";
import type { ExperimentLedger, Metrics, PeriodResult } from "./backtest/model";
import type { LabState } from "./model";

const origin = "https://course-demo.example";
const snapshot = async (s: LabState, date: string) =>
  s.dataMode === "fictional"
    ? fictionalSnapshot(date)
    : historySnapshot(
        (await historyRepository()).companies,
        date,
        s.trades.map((t) => t.dataDate),
      );
const m = (cagr: number, sharpe: number): Metrics => ({
  cagr,
  sharpe,
  volatility: 0.15,
  maxDrawdown: -0.2,
  annualTurnover: 1,
  costDrag: 0.001,
});
const period = (s: number, spy: number, ew: number) =>
  ({
    strategy: m(s, 0.9),
    spy: m(spy, 0.8),
    equalWeight: m(ew, 0.85),
  }) as PeriodResult;
const ledger = (tested: boolean[]): ExperimentLedger => ({
  configurations: [],
  experiments: tested.map((t, i) => ({
    lock: {
      status: "locked",
      id: "r" + i,
      lockedAt: `2026-12-0${i + 1}T10:00:00Z`,
      rule: {
        sector: "all",
        signals: ["momentum", "profitability"],
        topN: 20,
        rebalance: "quarterly",
        costBps: 10,
      },
      configuration: "c" + i,
      dataVersion: "v",
    },
    receipt: "x",
    exploration: period(0.1, 0.09, 0.11),
    test: t ? period(0.1734 + i / 100, 0.15, 0.16) : undefined,
    variationCount: 1,
    notes: [],
  })),
});

describe("Ana Sayfa özeti yalnızca kayıtlardan gelir", () => {
  it("boş hesapta sahte değer yok, ilk adım ilk işlem", () => {
    for (const mode of ["fictional", "history"] as const) {
      const s = homeSummary(emptyState(mode), EMPTY_LEDGER);
      expect(s.ready).toEqual([]);
      expect(s.upcoming.count).toBe(0);
      expect(s.evaluated).toBe(0);
      expect(s.strategies).toMatchObject({
        locked: 0,
        tested: 0,
        latest: undefined,
      });
      expect(s.learning).toMatchObject({
        completed: 0,
        total: TOPICS.length,
        percent: 0,
        continueLesson: undefined,
      });
      expect(s.nextAction.kind).toBe("first-trade");
    }
  });

  it("kurgusal demo: hazır değerlendirmeler önce gelir", async () => {
    const state = await buildDemo("fictional", snapshot, origin);
    const s = homeSummary(state, EMPTY_LEDGER);
    expect(s.ready.map((d) => d.ticker)).toEqual(
      state.decisions.filter((d) => s.ready.includes(d)).map((d) => d.ticker),
    );
    expect(s.ready.length).toBe(2);
    expect(s.upcoming.count).toBe(1);
    expect(s.nextAction).toMatchObject({ kind: "evaluate", demo: true });
    expect(s.nextAction.href).toBe(`/karar/${s.ready[0].id}`);
  });

  it("gerçek veri demo: bir hazır, bir bekleyen karar", async () => {
    const state = await buildDemo("history", snapshot, origin);
    const s = homeSummary(state, EMPTY_LEDGER);
    expect(s.ready.length).toBe(1);
    expect(s.upcoming.count).toBe(1);
    expect(s.nextAction.kind).toBe("evaluate");
  });

  it("değerlendirme kaydedilince sıradaki adım değişir", async () => {
    const state = await buildDemo("history", snapshot, origin);
    const first = homeSummary(state, EMPTY_LEDGER).ready[0];
    state.evaluations.push({
      decisionId: first.id,
      dataMode: "history",
      seenAt: "2026-12-18T00:00:00Z",
      savedAt: "2026-12-18T00:00:00Z",
    });
    const s = homeSummary(state, EMPTY_LEDGER);
    expect(s.ready).toEqual([]);
    expect(s.evaluated).toBe(1);
    expect(s.nextAction.kind).not.toBe("evaluate");
  });

  it("laboratuvar: kilitli, test edilmiş ve son sonuç defterden okunur", () => {
    const st = strategySummary(ledger([true, false, true]));
    expect(st).toMatchObject({ locked: 3, tested: 2 });
    expect(st.waitingForTest).toHaveLength(1);
    expect(st.latest?.strategyCagr).toBeCloseTo(0.1934);
    expect(st.latest?.spyCagr).toBe(0.15);
    expect(st.latest?.equalWeightCagr).toBe(0.16);
    expect(st.latest?.signals).toContain("Momentum");
  });

  it("gerçek veride bekleyen test, ilk testten önce önerilir", () => {
    const state = emptyState("history");
    state.trades.push({} as never);
    expect(homeSummary(state, ledger([false])).nextAction.kind).toBe(
      "run-test",
    );
    expect(homeSummary(state, EMPTY_LEDGER).nextAction.kind).toBe("first-test");
    // Laboratuvar iki modda da gerçek aylık veriyle çalışır (aşama 5); kurgusal modda da önerilir.
    const f = emptyState("fictional");
    f.trades.push({} as never);
    expect(homeSummary(f, EMPTY_LEDGER).nextAction.kind).toBe("first-test");
  });
});

describe("Sıradaki adım kişisel önerilerden gelir", () => {
  it("değerlendirme yoksa en öncelikli kurallı öneri gösterilir, nedeni ve kaynağıyla", async () => {
    const { recommendations } = await import("./explain/recommendations");
    const s = emptyState("fictional");
    s.trades.push({} as never);
    s.decisions.push({
      id: "d1", dataMode: "fictional", tradeId: "t", ticker: "KRDEN", side: "buy", reasonType: "Haber",
      reason: "r", source: "", horizon: 30, confidence: 3, exitPlan: "x", positionPercent: 5,
      confirmedAt: "2026-12-18T00:00:00Z", simulationDate: "2026-01-05", reviewDate: "2099-01-01", locked: true, notes: [],
    } as never);
    const recs = recommendations({ state: s, ledger: EMPTY_LEDGER, learning: { store: EMPTY_LEARNING, legacy: new Set() } });
    const sum = homeSummary(s, EMPTY_LEDGER, { store: EMPTY_LEARNING, legacy: new Set(), recommendations: recs });
    expect(sum.nextAction.kind).toBe("recommendation");
    expect(sum.nextAction.title).toBe("Bir iddiayı kaynağına kadar izle");
    expect(sum.nextAction.reason).toBe("KRDEN kararında kaynak bağlantısı olmadığı için bu konuyu öneriyoruz.");
    expect(sum.nextAction.recommendation?.from.href).toBe("/karar/d1");
  });
});
