import { describe, expect, it } from "vitest";
import { backtestData } from "./repository";
import { eligibleAt, runExploration, runTest, signalValue } from "./engine";
import {
  EXAMPLE,
  lockRule,
  parseRule,
  PLANNED_SIGNALS,
  PRESETS,
  SIGNALS,
  type BacktestData,
  type StockData,
} from "./model";

describe("grubun örnek stratejisi gerçek veride aynen üretilir", () => {
  it("Momentum 12–1 + Kârlılık · 20 hisse · üç aylık · 10 bp → test dönemi yıllık +%17,34", () => {
    const data = backtestData();
    const test = runTest(data, lockRule(EXAMPLE, "g", "2026-12-18T00:00:00Z", "v"));
    expect(test.start).toBe("2017-01");
    expect(Math.round(test.strategy.cagr * 10000) / 100).toBe(17.34);
    expect(Math.round(test.spy.cagr * 10000) / 100).toBe(14.38);
  });
});

const stock = (funds: StockData["funds"], ticker = "X"): StockData => ({
  ticker,
  name: ticker,
  sector: "Energy",
  prices: [10, 10, 10],
  funds,
});

describe("ROE sinyali", () => {
  it("net kâr / aynı dönemin özkaynağı; negatif özkaynak dışlanır", () => {
    const s = stock({
      net_income: [["2020-12-31", "2021-02-10", 50]],
      equity: [["2020-12-31", "2021-02-10", 200]],
    });
    expect(signalValue(s, "roe", 2, "2021-03")).toBeCloseTo(0.25);
    const neg = stock({
      net_income: [["2020-12-31", "2021-02-10", 50]],
      equity: [["2020-12-31", "2021-02-10", -5]],
    });
    expect(signalValue(neg, "roe", 2, "2021-03")).toBeNull();
  });
  it("geleceğe bakmaz: açıklanma ayında ve sonrasında açıklanan veri kullanılmaz", () => {
    const s = stock({
      net_income: [["2020-12-31", "2021-03-15", 50]],
      equity: [["2020-12-31", "2021-03-15", 200]],
    });
    expect(signalValue(s, "roe", 2, "2021-03")).toBeNull();
    expect(signalValue(s, "roe", 2, "2021-04")).toBeCloseTo(0.25);
  });
  it("pay ve payda farklı dönemdense hesaplanmaz", () => {
    const s = stock({
      net_income: [["2021-12-31", "2022-02-10", 50]],
      equity: [["2020-12-31", "2021-02-10", 200]],
    });
    expect(signalValue(s, "roe", 2, "2022-03")).toBeNull();
  });
  it("sıralamada yüksek ROE önce gelir", () => {
    const data: BacktestData = {
      months: ["2021-01", "2021-02", "2021-03"],
      spy: [1, 1, 1],
      riskFreeAnnualPct: [0, 0, 0],
      stocks: [
        stock({ net_income: [["2020-12-31", "2021-01-20", 10]], equity: [["2020-12-31", "2021-01-20", 100]] }, "LOW"),
        stock({ net_income: [["2020-12-31", "2021-01-20", 40]], equity: [["2020-12-31", "2021-01-20", 100]] }, "HIGH"),
      ],
    };
    const rule = parseRule({ sector: "all", signals: ["roe"], topN: 5, rebalance: "monthly", costBps: 0 });
    expect(eligibleAt(data, rule, 2).ranked.map((x) => x.ticker)).toEqual(["HIGH", "LOW"]);
  });
  it("gerçek veride ROE kuralı keşif dönemini çalıştırır", () => {
    const r = runExploration(backtestData(), { sector: "all", signals: ["roe"], topN: 20, rebalance: "quarterly", costBps: 10 });
    expect(Number.isFinite(r.strategy.cagr)).toBe(true);
    expect(r.months.length).toBeGreaterThan(60);
  });
});

describe("Value kapsam dışı, mimari hazır", () => {
  it("Value seçilebilir sinyal değil ve kural olarak reddedilir", () => {
    expect(SIGNALS.map((s) => s.id)).not.toContain("value");
    expect(PLANNED_SIGNALS.map((s) => s.id)).toEqual(["value"]);
    expect(PLANNED_SIGNALS[0].missing).toContain("Veri gerekiyor");
    expect(() =>
      parseRule({ sector: "all", signals: ["value"], topN: 20, rebalance: "monthly", costBps: 10 }),
    ).toThrow();
  });
  it("hazır kurallar geçerli; grubun örneği EXAMPLE ile aynı", () => {
    for (const p of PRESETS) expect(() => parseRule(p.rule)).not.toThrow();
    expect(parseRule(PRESETS.find((p) => p.id === "momentum-quality")!.rule)).toEqual(parseRule(EXAMPLE));
  });
});
