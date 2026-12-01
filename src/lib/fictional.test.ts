import { describe, expect, it, vi } from "vitest";
import { fictionalSnapshot } from "./fictional";
import scenario from "./fictional-scenario.json";
import { dateLabel } from "./format";
import {
  fictionalDate,
  fictionalSessions,
  FICTIONAL_START_DATE,
  FICTIONAL_END_DATE,
} from "./fictional-scenario";
import {
  addDays,
  addMonth,
  confirmTrade,
  decodeStored,
  emptyState,
  forwardSimulationDate,
  isReady,
  portfolioValue,
  reviewDateFor,
  storageKey,
} from "./engine";

function buy(ticker: string) {
  const state = emptyState("fictional"),
    market = fictionalSnapshot();
  state.orderDraft = {
    ticker,
    side: "buy",
    quantity: 10,
    price: market.companies.find((c) => c.ticker === ticker)!.quote.close,
    dataDate: state.account.simulationDate,
  };
  state.reasonDraft = {
    reasonType: "Şirket verisi",
    reason: "Kurgusal olayı vadede tekrar incele.",
    source: "",
    horizon: 7,
    confidence: 3,
    exitPlan: "",
  };
  return confirmTrade(state, market).state;
}

describe("Bounded authored fictional scenario", () => {
  it.each(["ANDMK", "BGZSW", "KRDEN", "index"] as const)(
    "%s has at least 30%% down days and no absolute single-session move above 10%%",
    (ticker) => {
      const prices = scenario.closes[ticker];
      const changes = prices.slice(1).map((price, i) => price / prices[i] - 1);
      expect(changes).toHaveLength(180);
      expect(
        changes.filter((r) => r < 0).length / changes.length,
      ).toBeGreaterThanOrEqual(0.3);
      expect(Math.max(...changes.map(Math.abs))).toBeLessThanOrEqual(0.1);
    },
  );

  it.each(["ANDMK", "index"] as const)(
    "%s drifts upward with 40–45%% down days, small daily noise and two short pullbacks",
    (ticker) => {
      const prices = scenario.closes[ticker];
      const changes = prices.slice(1).map((price, i) => price / prices[i] - 1);
      const downFraction = changes.filter((r) => r < 0).length / changes.length;
      expect(downFraction).toBeGreaterThanOrEqual(0.4);
      expect(downFraction).toBeLessThanOrEqual(0.45);
      expect(Math.max(...changes.map(Math.abs))).toBeLessThanOrEqual(0.015);
      const overall = prices.at(-1)! / prices[0] - 1;
      expect(overall).toBeGreaterThanOrEqual(ticker === "ANDMK" ? 0.15 : 0.08);
      expect(overall).toBeLessThanOrEqual(ticker === "ANDMK" ? 0.25 : 0.12);
      for (const firstDay of [45, 115]) {
        const pullback = prices[firstDay + 4] / prices[firstDay - 1] - 1;
        expect(pullback).toBeGreaterThanOrEqual(-0.06);
        expect(pullback).toBeLessThanOrEqual(-0.04);
      }
    },
  );

  it("stages the rate-hike loss across three sessions, then recovers partially and unevenly", () => {
    const prices = scenario.closes.KRDEN;
    expect(prices[5] / prices[4] - 1).toBeCloseTo(-0.07, 3);
    expect(prices[7] / prices[4] - 1).toBeCloseTo(-0.12, 3);
    expect(prices[5] / prices[0] - 1).toBeLessThan(-0.05);
    expect(scenario.closes.index[5]).toBeLessThan(scenario.closes.index[4]);
    expect(prices.at(-1)).toBeGreaterThan(prices[7]);
    expect(Math.max(...prices.slice(8))).toBeLessThan(prices[4]);
    const recoveryMoves = prices.slice(8).map((p, i) => p / prices[i + 7] - 1);
    expect(recoveryMoves.some((r) => r < 0)).toBe(true);
    expect(recoveryMoves.some((r) => r > 0)).toBe(true);
    expect(Math.max(...recoveryMoves.map(Math.abs))).toBeLessThan(0.015);
  });

  it("labels fictional dates with their reachable scenario day without relabeling history", () => {
    expect(dateLabel(FICTIONAL_START_DATE, "fictional")).toBe(
      "5 Ocak 2026 · Senaryo günü 0 / 180",
    );
    expect(dateLabel("2026-01-12T09:00:00Z", "fictional")).toBe(
      "12 Ocak 2026 · Senaryo günü 5 / 180",
    );
    expect(dateLabel(FICTIONAL_END_DATE, "fictional")).toContain(
      "Senaryo günü 180 / 180",
    );
    expect(dateLabel("2022-01-03", "history")).toBe("3 Ocak 2022");
    const weekendReview = reviewDateFor("fictional", "2026-01-15", 30);
    expect(weekendReview).toBe("2026-02-16");
    expect(dateLabel(weekendReview, "fictional")).toBe(
      "16 Şubat 2026 · Senaryo günü 30 / 180",
    );
  });

  it("has 181 stable weekday closes, with complete and consistent quotes and charts", () => {
    const sessions = fictionalSessions();
    expect(sessions).toHaveLength(181);
    expect(sessions[0]).toBe(FICTIONAL_START_DATE);
    expect(sessions.at(-1)).toBe(FICTIONAL_END_DATE);
    const end = fictionalSnapshot(FICTIONAL_END_DATE);
    expect(end).toEqual(fictionalSnapshot(FICTIONAL_END_DATE));
    for (const company of end.companies) {
      expect(company.series.map((q) => q.date)).toEqual(sessions);
      expect(company.quote).toEqual(company.series.at(-1));
      expect(company.previousQuote).toEqual(company.series.at(-2));
      expect(
        company.series.every((q) => q.close > 0 && q.adjustedClose === q.close),
      ).toBe(true);
    }
  });

  it("cuts EVERY day's prices, chart, comparison references and news at the current session", () => {
    const sessions = fictionalSessions();
    for (let i = 0; i < sessions.length; i++) {
      const date = sessions[i],
        snapshot = fictionalSnapshot(date);
      for (const c of snapshot.companies) {
        expect(c.series).toHaveLength(i + 1);
        expect(c.quote.date).toBe(date);
        expect(c.previousQuote.date <= date).toBe(true);
        expect(c.series.every((q) => q.date <= date)).toBe(true);
        expect(
          c.news.every((n) => n.published <= `${date}T23:59:59.999Z`),
        ).toBe(true);
      }
      expect(Object.keys(snapshot.comparisonByDate!)).toEqual(
        sessions.slice(0, i + 1),
      );
    }
    expect(
      fictionalSnapshot().companies.find((c) => c.ticker === "KRDEN")!.news,
    ).toEqual([]);
    const shock = fictionalSnapshot(sessions[5]).companies.find(
      (c) => c.ticker === "KRDEN",
    )!;
    expect(shock.news).toHaveLength(1);
    expect(shock.news[0]).toMatchObject({
      publisher: "Kurgusal haber",
      published: `${sessions[5]}T09:00:00Z`,
    });
    expect(shock.quote.close / shock.previousQuote.close).toBeCloseTo(0.93, 3);
    expect(
      fictionalSnapshot(FICTIONAL_END_DATE).companies.flatMap((c) => c.news),
    ).toHaveLength(5);
  });

  it("snaps weekends forward, clamps at the last session and never rewinds or extends the story", () => {
    const state = emptyState("fictional");
    expect(forwardSimulationDate(state, "2026-01-10")).toBe("2026-01-12");
    state.account.simulationDate = "2026-01-30";
    expect(forwardSimulationDate(state, addMonth("2026-01-30"))).toBe(
      "2026-03-02",
    );
    state.account.simulationDate = FICTIONAL_START_DATE;
    expect(forwardSimulationDate(state, "2030-01-01")).toBe(FICTIONAL_END_DATE);
    expect(() => forwardSimulationDate(state, FICTIONAL_START_DATE)).toThrow(
      "ileri",
    );
    state.account.simulationDate = FICTIONAL_END_DATE;
    expect(() => forwardSimulationDate(state, "2030-01-01")).toThrow("ileri");
    for (const date of ["2026-01-04", "2026-09-15", "2026-02-30", "bad"]) {
      expect(() => fictionalDate(date)).toThrow();
      expect(() => fictionalSnapshot(date)).toThrow();
    }
  });

  it("matures reviews only through scenario time and produces real gain/loss plus a nonzero index", () => {
    for (const [ticker, sign] of [
      ["ANDMK", 1],
      ["KRDEN", -1],
    ] as const) {
      const state = buy(ticker),
        decision = state.decisions[0];
      expect(isReady(state, decision)).toBe(false);
      vi.useFakeTimers();
      try {
        vi.setSystemTime(new Date("2036-12-01T12:00:00Z"));
        const reloaded = decodeStored(JSON.stringify(state), "fictional");
        expect(reloaded.account.simulationDate).toBe(FICTIONAL_START_DATE);
        expect(isReady(reloaded, reloaded.decisions[0])).toBe(false);
        reloaded.account.simulationDate = forwardSimulationDate(
          reloaded,
          decision.reviewDate,
        );
        expect(isReady(reloaded, reloaded.decisions[0])).toBe(true);
        const later = fictionalSnapshot(reloaded.account.simulationDate);
        expect(
          (portfolioValue(reloaded, later) - state.account.startingBalance) *
            sign,
        ).toBeGreaterThan(0);
        expect(later.comparisonByDate![FICTIONAL_START_DATE]).toBeCloseTo(
          0.242,
          3,
        );
        expect(reloaded.decisions[0].reason).toBe(decision.reason);
        expect(reloaded.decisions[0].locked).toBe(true);
      } finally {
        vi.useRealTimers();
      }
    }
  });

  it("caps an end-of-scenario review at the visible final session", () => {
    const state = emptyState("fictional", FICTIONAL_END_DATE),
      market = fictionalSnapshot(FICTIONAL_END_DATE);
    state.orderDraft = {
      ticker: "KRDEN",
      side: "buy",
      quantity: 1,
      price: market.companies[2].quote.close,
      dataDate: FICTIONAL_END_DATE,
    };
    state.reasonDraft = {
      reasonType: "Diğer",
      reason: "Son gün kontrolü",
      source: "",
      horizon: 90,
      confidence: 3,
      exitPlan: "",
    };
    const result = confirmTrade(state, market).state;
    expect(result.decisions[0].reviewDate).toBe(FICTIONAL_END_DATE);
    expect(isReady(result, result.decisions[0])).toBe(true);
    expect(addDays(FICTIONAL_END_DATE, 90) > FICTIONAL_END_DATE).toBe(true);
  });

  it("keeps the historical clock/records and old fixed-price namespace isolated", () => {
    const history = emptyState("history"),
      saved = JSON.stringify(history);
    const fictional = buy("KRDEN");
    fictional.account.simulationDate = forwardSimulationDate(
      fictional,
      "2026-01-12",
    );
    expect(JSON.stringify(history)).toBe(saved);
    expect(storageKey("history")).toBe("paper-invest-lab:v1:history");
    expect(storageKey("fictional")).not.toBe("paper-invest-lab:v1:fictional");
    expect(() => decodeStored(JSON.stringify(fictional), "history")).toThrow();
    expect(() => decodeStored(saved, "fictional")).toThrow();
    expect(
      decodeStored(JSON.stringify(fictional), "fictional").account
        .simulationDate,
    ).toBe("2026-01-12");
  });
});
