import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  calculateMetrics,
  eligibleAt,
  latestFact,
  monthlyRiskFree,
  runExploration,
  runTest,
  signalValue,
  stepPortfolio,
} from "./engine";
import {
  EXAMPLE,
  lockRule,
  recordVariation,
  STORAGE_KEY,
  type BacktestData,
  type LockedRule,
  type Rule,
  type StockData,
} from "./model";
import {
  addLocked,
  appendNote,
  attachResult,
  EMPTY_LEDGER,
  writeLedger,
} from "./experiments";
import { resultsCSV } from "./export";
import { POST } from "@/app/api/strategy-lab/route";
import { sealRule, verifyReceipt } from "./repository";

function fixture(): BacktestData {
  const months = Array.from(
    { length: 275 },
    (_, i) =>
      `${2004 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`,
  );
  return {
    months,
    spy: months.map((_, i) => 100 * 1.005 ** i),
    riskFreeAnnualPct: months.map(() => 4),
    stocks: Array.from({ length: 20 }, (_, s) => ({
      ticker: `S${s}`,
      name: `Şirket ${s}`,
      sector: "Industrials",
      prices: months.map((_, i) => 100 * (1 + (s + 1) / 1000) ** i),
      funds: {
        net_income: [["2008-12-31", "2009-06-15", s + 1]],
        revenue: [["2008-12-31", "2009-06-15", 100]],
        long_term_debt: [["2008-12-31", "2009-06-15", s + 1]],
        equity: [["2008-12-31", "2009-06-15", 100]],
      },
    })),
  };
}
const rule: Rule = {
  ...EXAMPLE,
  topN: 5,
  signals: ["profitability"],
  rebalance: "monthly",
};
const stock = (): StockData => fixture().stocks[0];
describe("Point-in-time signals and honest periods", () => {
  it("excludes the filing month and later restatements; uses matching annual periods", () => {
    const s = stock();
    s.funds.net_income!.push(["2008-12-31", "2010-03-01", 999]);
    expect(latestFact(s, "net_income", "2009-06")).toBeUndefined();
    expect(signalValue(s, "profitability", 66, "2009-07")).toBe(0.01);
    expect(signalValue(s, "profitability", 74, "2010-03")).toBe(0.01);
    expect(signalValue(s, "profitability", 75, "2010-04")).toBe(9.99);
    s.funds.revenue!.push(["2009-12-31", "2010-03-01", 100]);
    expect(signalValue(s, "profitability", 75, "2010-04")).toBeNull();
  });
  it("uses monthly adjusted momentum 12–1 and the latest 12 monthly returns only", () => {
    const s = stock();
    s.prices = Array.from({ length: 16 }, (_, i) => 100 * 1.1 ** i);
    expect(signalValue(s, "momentum", 12, "2005-01")).toBeCloseTo(
      1.1 ** 11 - 1,
      12,
    );
    expect(signalValue(s, "lowVolatility", 12, "2005-01")).toBeCloseTo(0, 12);
    s.prices[13] = 1e20;
    expect(signalValue(s, "momentum", 12, "2005-01")).toBeCloseTo(
      1.1 ** 11 - 1,
      12,
    );
    expect(signalValue(s, "lowVolatility", 12, "2005-01")).toBeCloseTo(0, 12);
  });
  it("starts a fundamentals rule only after N+10 simultaneous signals, with identical benchmark months and no T-bill filler", () => {
    const d = fixture(),
      r = runExploration(d, rule);
    expect(r.start).toBe("2009-08");
    expect(r.end).toBe("2016-12");
    expect(r.minEligible).toBe(20);
    const csv = resultsCSV(r);
    for (const name of ["Kural net", "SPY net", "Eşit ağırlık net"])
      expect(csv).toContain(`"2009-08","2016-12","${name}"`);
    expect(
      r.months.every((m) => m.month >= "2009-08" && m.month <= "2016-12"),
    ).toBe(true);
    expect(
      r.months.every(
        (m) =>
          m.strategy !== monthlyRiskFree(4) &&
          m.equalWeight !== monthlyRiskFree(4),
      ),
    ).toBe(true);
    for (const s of d.stocks.slice(0, 6)) s.funds = {};
    expect(() => runExploration(d, rule)).toThrow("15 uygun hisse");
  });
  it("cannot read any future price or financial filing when computing exploration", () => {
    const d = fixture(),
      expected = runExploration(d, rule),
      end = d.months.indexOf("2016-12");
    for (const s of d.stocks) {
      s.prices = new Proxy(s.prices, {
        get(target, key, receiver) {
          if (typeof key === "string" && /^\d+$/.test(key) && Number(key) > end)
            throw new Error("Future price read");
          return Reflect.get(target, key, receiver);
        },
      });
      s.funds.net_income!.push(["2015-12-31", "2017-01-01", 1e12]);
    }
    expect(runExploration(d, rule)).toEqual(expected);
  });
  it("uses signal t for return t+1, not signal-month return", () => {
    const d = fixture(),
      signal = d.months.indexOf("2009-07");
    // S19 is highest profitability; its August return is +50%, unrelated to July.
    for (let i = signal + 1; i < d.months.length; i++)
      d.stocks[19].prices[i] = d.stocks[19].prices[signal]! * 1.5;
    const r = runExploration(d, { ...rule, costBps: 0 });
    expect(r.months[0].strategyGross).toBeCloseTo(
      (0.5 + 0.019 + 0.018 + 0.017 + 0.016) / 5,
      12,
    );
  });
  it("excludes nonpositive/missing revenue and equity and reports counts", () => {
    const d = fixture();
    d.stocks[0].funds.equity![0][2] = 0;
    delete d.stocks[1].funds.equity;
    d.stocks[2].funds.revenue![0][2] = -1;
    const r = eligibleAt(
      d,
      { ...rule, signals: ["profitability", "lowLeverage"] },
      70,
    );
    expect(r.excludedEquity).toBe(2);
    expect(r.excludedRevenue).toBe(1);
    expect(r.ranked).toHaveLength(17);
  });
  it("rank-averages two signals with average tied ranks", () => {
    const d = fixture();
    d.stocks = d.stocks.slice(0, 3);
    d.stocks[0].funds.net_income![0][2] = 30;
    d.stocks[1].funds.net_income![0][2] = 20;
    d.stocks[2].funds.net_income![0][2] = 10;
    d.stocks[0].funds.long_term_debt![0][2] = 30;
    d.stocks[1].funds.long_term_debt![0][2] = 10;
    d.stocks[2].funds.long_term_debt![0][2] = 20;
    expect(
      eligibleAt(d, { ...rule, signals: ["profitability", "lowLeverage"] }, 70)
        .ranked[0].ticker,
    ).toBe("S1");
  });
});
describe("Portfolio arithmetic", () => {
  it("exactly matches a hand-computed three-stock, two-month example with drift and both-side costs", () => {
    const first = stepPortfolio(
      {},
      { A: 0.5, B: 0.25, C: 0.25 },
      { A: 0.2, B: 0, C: -0.2 },
      10,
    );
    expect(first.gross).toBeCloseTo(1 / 20, 14);
    expect(first.turnover).toBe(1);
    expect(first.costRate).toBe(0.001);
    expect(first.net).toBeCloseTo(0.04895, 14);
    expect(first.weights.A).toBeCloseTo(4 / 7, 14);
    expect(first.weights.B).toBeCloseTo(5 / 21, 14);
    expect(first.weights.C).toBeCloseTo(4 / 21, 14);
    const second = stepPortfolio(
      first.weights,
      { A: 1 / 3, B: 1 / 3, C: 1 / 3 },
      { A: 0.1, B: -0.1, C: 0.2 },
      10,
    );
    expect(second.turnover).toBeCloseTo(10 / 21, 14);
    expect(second.costRate).toBeCloseTo((10 / 21) * 0.001, 14);
    expect(second.gross).toBeCloseTo(1 / 15, 14);
    expect(second.net).toBeCloseTo(((1 - 10 / 21000) * 16) / 15 - 1, 14);
    const m = calculateMetrics(
      [first.net, second.net],
      [first.gross, second.gross],
      [0.01, 0.02],
      [first.turnover, second.turnover],
    );
    const wealth = (((0.999 * 21) / 20) * (1 - 10 / 21000) * 16) / 15;
    expect(m.cagr).toBeCloseTo(wealth ** 6 - 1, 12);
    expect(m.annualTurnover).toBeCloseTo(62 / 7, 12);
    expect(m.costDrag).toBeCloseTo(1.12 - wealth, 12);
    expect(m.maxDrawdown).toBe(0);
    const a = first.net - 0.01,
      b = second.net - 0.02;
    expect(m.sharpe).toBeCloseTo(
      ((a + b) / 2 / (Math.abs(a - b) / Math.sqrt(2))) * Math.sqrt(12),
      12,
    );
  });
  it("converts annual T-bill rates and uses excess-return Sharpe rather than zero", () => {
    const rf = monthlyRiskFree(5);
    expect((1 + rf) ** 12).toBeCloseTo(1.05, 12);
    const real = calculateMetrics(
      [0.02, 0.04, 0.01],
      [0.02, 0.04, 0.01],
      [rf, rf, rf],
      [1, 0, 0],
    );
    const zero = calculateMetrics(
      [0.02, 0.04, 0.01],
      [0.02, 0.04, 0.01],
      [0, 0, 0],
      [1, 0, 0],
    );
    expect(real.sharpe).not.toBeCloseTo(zero.sharpe!);
    expect(real.sharpe!).toBeLessThan(zero.sharpe!);
  });
  it("does not secretly rebalance drifted weights between quarterly rebalances", () => {
    const first = stepPortfolio({}, { A: 0.5, B: 0.5 }, { A: 0.2, B: 0 }, 10);
    const next = stepPortfolio(first.weights, null, { A: 0.1, B: 0 }, 10);
    expect(next.turnover).toBe(0);
    expect(next.net).toBeCloseTo((6 / 11) * 0.1, 14);
  });
});
describe("Locked experiments and boundaries", () => {
  it("rejects out-of-sample before locking, and immutable rule changes", () => {
    const d = fixture();
    expect(() => runTest(d, undefined as unknown as LockedRule)).toThrow(
      "kilitle",
    );
    const locked = lockRule(rule, "test", "2026-01-01T00:00:00Z", "fixture");
    expect(() => {
      locked.rule.topN = 6;
    }).toThrow();
    expect(() => runTest(d, { ...locked, rule: { ...rule, topN: 6 } })).toThrow(
      "kilitle",
    );
    expect(runTest(d, locked).start).toBe("2017-01");
  });
  it("API rejects a missing/forged lock before touching OOS computation", async () => {
    const req = (body: unknown) =>
      POST(
        new Request("http://localhost/api/strategy-lab", {
          method: "POST",
          body: JSON.stringify(body),
        }),
      );
    expect(
      (await req({ dataMode: "history", phase: "test", rule })).status,
    ).toBe(400);
    expect(
      (await req({ dataMode: "history", phase: "test", receipt: "fake.fake" }))
        .status,
    ).toBe(400);
    expect(
      (await req({ dataMode: "fictional", phase: "explore", rule })).status,
    ).toBe(400);
    const sealed = sealRule(rule);
    expect(verifyReceipt(sealed.receipt)).toEqual(sealed.lock);
    const [payload, mac] = sealed.receipt.split(".");
    const changed = JSON.parse(Buffer.from(payload, "base64url").toString());
    changed.rule.topN = 50;
    expect(() =>
      verifyReceipt(
        Buffer.from(JSON.stringify(changed)).toString("base64url") + "." + mac,
      ),
    ).toThrow("değiştirilmiş");
  });
  it("counts distinct configurations, retains every locked result and appends notes without changing the rule", () => {
    let ledger = recordVariation(EMPTY_LEDGER, EXAMPLE);
    ledger = recordVariation(ledger, {
      ...EXAMPLE,
      signals: [...EXAMPLE.signals].reverse(),
    });
    expect(ledger.configurations).toHaveLength(1);
    ledger = recordVariation(ledger, { ...EXAMPLE, costBps: 20 });
    expect(ledger.configurations).toHaveLength(2);
    const d = fixture(),
      exploration = runExploration(d, rule),
      lock = lockRule(rule, "1", "2026-01-01", "fixture");
    ledger = addLocked(ledger, {
      lock,
      receipt: "receipt",
      exploration,
      variationCount: 2,
      notes: [],
    });
    ledger = addLocked(ledger, {
      lock: lockRule(rule, "2", "2026-01-02", "fixture"),
      receipt: "receipt2",
      exploration,
      variationCount: 2,
      notes: [],
    });
    ledger = attachResult(ledger, "1", runTest(d, lock));
    ledger = appendNote(ledger, "1", "Yeni not", "2026-02-01");
    expect(ledger.experiments).toHaveLength(2);
    expect(ledger.experiments[0].lock).toEqual(lock);
    expect(ledger.experiments[0].notes).toHaveLength(1);
    expect(ledger.experiments[1].notes).toHaveLength(0);
  });
  it("writes only the lab namespace, never either portfolio or balances", () => {
    const values = new Map([
      ["paper-invest-lab:v1:history", "HISTORY"],
      ["paper-invest-lab:v1:fictional:scenario-1", "FICTIONAL"],
    ]);
    writeLedger(
      {
        setItem: (key, value) => {
          values.set(key, value);
        },
      },
      recordVariation(EMPTY_LEDGER, rule),
    );
    expect(values.get("paper-invest-lab:v1:history")).toBe("HISTORY");
    expect(values.get("paper-invest-lab:v1:fictional:scenario-1")).toBe(
      "FICTIONAL",
    );
    expect(values.has(STORAGE_KEY)).toBe(true);
    expect(values.size).toBe(3);
  });
  it("never exposes any stock picks, including the last month, in results or CSV", () => {
    const d = fixture(),
      lock = lockRule(rule, "1", "2026-01-01", "fixture"),
      exploration = runExploration(d, rule),
      test = runTest(d, lock);
    const exported =
      JSON.stringify(test) +
      resultsCSV(exploration, {
        lock,
        receipt: "x",
        exploration,
        test,
        variationCount: 1,
        notes: [],
      });
    expect(test.months.at(-1)?.month).toBe("2026-11");
    expect(test.months.every((m) => m.month <= "2026-11")).toBe(true);
    for (const s of d.stocks) {
      expect(exported).not.toContain('"' + s.ticker + '"');
      expect(exported).not.toContain(s.name);
    }
    expect(resultsCSV(exploration)).not.toContain('"Test"');
  });
  it("runs the real dataset with adaptive shared periods, same-schedule benchmark costs and no early cash filler", () => {
    const d = JSON.parse(
      readFileSync("src/generated/strategy-lab/data.json", "utf8"),
    ) as BacktestData;
    expect(d.stocks).toHaveLength(503);
    const r = runExploration(d, EXAMPLE);
    expect(r.start >= "2009-11").toBe(true);
    expect(r.end).toBe("2016-12");
    expect(r.minEligible).toBeGreaterThanOrEqual(EXAMPLE.topN);
    for (const m of r.months) {
      expect(m.costRate).toBeCloseTo(m.turnover * 0.001, 14);
      expect(m.benchmarkCostRate).toBeCloseTo(m.benchmarkTurnover * 0.001, 14);
      if (m !== r.months[0] && Number(m.month.slice(5)) % 3 !== 1) {
        expect(m.turnover).toBe(0);
        expect(m.benchmarkTurnover).toBe(0);
      }
    }
    const tested = runTest(
      d,
      lockRule(EXAMPLE, "real-data", "2026-01-01", "fixture"),
    );
    expect(tested.start).toBe("2017-01");
    expect(tested.end).toBe("2026-11");
    expect(Number.isFinite(tested.strategy.cagr)).toBe(true);
    expect(tested.equalWeightGross.cagr).toBeGreaterThan(
      tested.equalWeight.cagr,
    );
    expect(tested.months).toHaveLength(119);
  });
});
