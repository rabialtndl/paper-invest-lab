import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fictionalSnapshot } from "./fictional";
import scenario from "./fictional-scenario.json";
import {
  FICTIONAL_END_DATE,
  FICTIONAL_START_DATE,
  fictionalSessions,
} from "./fictional-scenario";
import {
  confirmTrade,
  dailyPortfolioPnl,
  emptyState,
  forwardSimulationDate,
  isReady,
  orderError,
  portfolioValue,
  reviewDateFor,
} from "./engine";

describe("Display-only fictional candles", () => {
  it("keeps the pre-change file byte-for-byte, including all day 0–180 closes and the index", () => {
    expect(
      createHash("sha256")
        .update(readFileSync("src/lib/fictional-scenario.json"))
        .digest("hex"),
    ).toBe("487188d4a556eb3d420a5d68664846897e3eb53ac8156910dd25decf5ca8fd5c");
    for (const c of fictionalSnapshot(FICTIONAL_END_DATE).companies) {
      const closes = scenario.closes[c.ticker as "ANDMK" | "BGZSW" | "KRDEN"];
      expect(
        JSON.stringify(
          c.candles!.filter((q) => !q.preScenario).map((q) => q.close),
        ),
      ).toBe(JSON.stringify(closes));
      expect(c.series.map((q) => q.close)).toEqual(closes);
    }
  });
  it("is deterministic with exactly 90 pre-scenario sessions and valid OHLC bounds everywhere", () => {
    const snapshot = fictionalSnapshot(FICTIONAL_END_DATE);
    expect(fictionalSnapshot(FICTIONAL_END_DATE)).toEqual(snapshot);
    for (const c of snapshot.companies) {
      expect(c.candles).toHaveLength(271);
      expect(c.candles!.filter((q) => q.preScenario)).toHaveLength(90);
      expect(new Set(c.candles!.map((q) => q.date)).size).toBe(271);
      for (const q of c.candles!) {
        expect(q.low).toBeGreaterThan(0);
        expect(q.low).toBeLessThanOrEqual(Math.min(q.open, q.close));
        expect(q.high).toBeGreaterThanOrEqual(Math.max(q.open, q.close));
        expect(q.preScenario).toBe(q.date < FICTIONAL_START_DATE);
      }
    }
  });
  it("clips at the clock and excludes prehistory from quotes, returns, index and review windows", () => {
    for (const day of [0, 5, 90, 180]) {
      const date = fictionalSessions()[day],
        snapshot = fictionalSnapshot(date);
      expect(Object.keys(snapshot.comparisonByDate!)).toEqual(
        scenario.dates.slice(0, day + 1),
      );
      for (const [start, value] of Object.entries(snapshot.comparisonByDate!))
        expect(value).toBe(
          (scenario.closes.index[day] /
            scenario.closes.index[scenario.dates.indexOf(start)] -
            1) *
            100,
        );
      for (const c of snapshot.companies) {
        expect(c.candles).toHaveLength(91 + day);
        expect(c.candles!.every((q) => q.date <= date)).toBe(true);
        expect(c.candles!.at(-1)!.date).toBe(date);
        expect(c.series).toHaveLength(day + 1);
        expect(
          c.series.every(
            (q) => q.date >= FICTIONAL_START_DATE && q.date <= date,
          ),
        ).toBe(true);
        expect(c.quote.date).toBe(date);
        expect(c.previousQuote.date >= FICTIONAL_START_DATE).toBe(true);
      }
    }
    const state = emptyState("fictional"),
      market = fictionalSnapshot(),
      candle = market.companies[0].candles![0];
    expect(state.account.simulationDate).toBe(FICTIONAL_START_DATE);
    expect(
      orderError(state, market, {
        ticker: "ANDMK",
        side: "buy",
        quantity: 1,
        price: candle.close,
        dataDate: candle.date,
      }),
    ).toContain("İşlem tarihi değişti");
    expect(() => forwardSimulationDate(state, candle.date)).toThrow(
      "yalnız ileri",
    );
    expect(forwardSimulationDate(state, "2099-01-01")).toBe(FICTIONAL_END_DATE);
    expect(reviewDateFor("fictional", FICTIONAL_START_DATE, 7)).toBe(
      "2026-01-12",
    );
  });
  it("ignores even extreme chart-only candles in fills, portfolio P&L and readiness", () => {
    const market = fictionalSnapshot(),
      changed = structuredClone(market);
    for (const c of changed.companies)
      for (const q of c.candles!) q.open = q.close = q.low = q.high = 1e20;
    const state = emptyState("fictional");
    state.orderDraft = {
      ticker: "ANDMK",
      side: "buy",
      quantity: 2,
      price: market.companies[0].quote.close,
      dataDate: market.asOf,
    };
    state.reasonDraft = {
      reasonType: "Diğer",
      reason: "Bir hafta sonra gözlemle.",
      horizon: 7,
      confidence: 3,
      source: "",
      exitPlan: "",
    };
    const a = confirmTrade(state, market, "2026-12-02T10:00:00Z").state,
      b = confirmTrade(state, changed, "2026-12-02T10:00:00Z").state;
    expect(a.trades[0].price).toBe(b.trades[0].price);
    expect(a.account.cash).toBe(b.account.cash);
    expect(a.decisions[0].reviewDate).toBe(b.decisions[0].reviewDate);
    expect(isReady(a, a.decisions[0])).toBe(false);
    const later = fictionalSnapshot("2026-01-12"),
      altered = structuredClone(later);
    for (const c of altered.companies)
      c.candles = changed.companies.find((x) => x.ticker === c.ticker)!.candles;
    expect(portfolioValue(a, later)).toBe(portfolioValue(a, altered));
    expect(dailyPortfolioPnl(a, later)).toBe(dailyPortfolioPnl(a, altered));
    a.account.simulationDate = "2026-01-12";
    expect(isReady(a, a.decisions[0])).toBe(true);
  });
});
