import { describe, expect, it } from "vitest";
import { eligibleAt } from "./engine";
import {
  configuration,
  EXAMPLE,
  parseRule,
  SECTOR_NEUTRAL_EXAMPLE,
  type BacktestData,
  type StockData,
} from "./model";
import { sealRule, verifyReceipt } from "./repository";

const months = Array.from(
  { length: 80 },
  (_, i) => `${2004 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`,
);
/** One annual filing (FY2008, filed 2009-06) so fundamentals are usable from 2009-07. */
const company = (
  ticker: string,
  sector: string,
  netIncome: number,
  longTermDebt = 10,
): StockData => ({
  ticker,
  name: ticker,
  sector,
  prices: months.map(() => 100),
  funds: {
    net_income: [["2008-12-31", "2009-06-15", netIncome]],
    revenue: [["2008-12-31", "2009-06-15", 100]],
    long_term_debt: [["2008-12-31", "2009-06-15", longTermDebt]],
    equity: [["2008-12-31", "2009-06-15", 100]],
  },
});
const dataset = (stocks: StockData[]): BacktestData => ({
  months,
  stocks,
  spy: months.map(() => 100),
  riskFreeAnnualPct: months.map(() => 4),
});
const AT = 70; // 2009-11 month-end
const tickers = (d: BacktestData, sectorNeutral: boolean, signals = EXAMPLE.signals) =>
  eligibleAt(
    d,
    parseRule({ ...EXAMPLE, signals, topN: 5, rebalance: "monthly", sectorNeutral }),
    AT,
  ).ranked.map((s) => s.ticker);

describe("Sector-neutral ranking (Rule 2)", () => {
  it("matches a hand-computed example: within-sector midpoint percentiles, not raw margins", () => {
    // Net margins: Energy 40/30/20/10 %, IT 90/80 %.
    const d = dataset([
      company("E1", "Energy", 40),
      company("E2", "Energy", 30),
      company("E3", "Energy", 20),
      company("E4", "Energy", 10),
      company("T1", "Information Technology", 90),
      company("T2", "Information Technology", 80),
    ]);
    // Across all stocks the two IT names lead purely because IT margins are higher.
    expect(tickers(d, false, ["profitability"])).toEqual(["T1", "T2", "E1", "E2", "E3", "E4"]);
    // Within sectors: Energy (n=4) → 0.125, 0.375, 0.625, 0.875; IT (n=2) → 0.25, 0.75.
    expect(tickers(d, true, ["profitability"])).toEqual(["E1", "T1", "E2", "E3", "T2", "E4"]);
  });

  it("averages two signals' percentiles and lets the ticker, not float noise, break exact ties", () => {
    // One 5-stock sector. Profitability ranks: Z1 0, A1 1, B1 2, C1 3, D1 4.
    // Low-leverage ranks:                     B1 0, C1 1, A1 2, Z1 3, D1 4.
    // Average percentiles: B1 0.3, A1 0.4, Z1 0.4, C1 0.5, D1 0.9. In floating point Z1's sum
    // is 0.39999999999999997, so without rounding Z1 would jump ahead of A1.
    const d = dataset([
      company("Z1", "Industrials", 50, 40),
      company("A1", "Industrials", 40, 30),
      company("B1", "Industrials", 30, 10),
      company("C1", "Industrials", 20, 20),
      company("D1", "Industrials", 10, 50),
    ]);
    expect(tickers(d, true, ["profitability", "lowLeverage"])).toEqual(["B1", "A1", "Z1", "C1", "D1"]);
  });

  it("keeps every existing rule's identity and lock unchanged", () => {
    expect(configuration(parseRule(EXAMPLE))).toBe(
      '{"sector":"all","signals":["momentum","profitability"],"topN":20,"rebalance":"quarterly","costBps":10}',
    );
    expect(parseRule({ ...EXAMPLE, sectorNeutral: false })).not.toHaveProperty("sectorNeutral");
    // Inside a single sector, ranking within the sector is the same rule.
    expect(parseRule({ ...EXAMPLE, sector: "Energy", sectorNeutral: true })).not.toHaveProperty(
      "sectorNeutral",
    );
    expect(configuration(parseRule(SECTOR_NEUTRAL_EXAMPLE))).toBe(
      '{"sector":"all","signals":["momentum","profitability"],"topN":20,"rebalance":"quarterly","costBps":10,"sectorNeutral":true}',
    );
    expect(() => parseRule({ ...EXAMPLE, sectorNeutral: "yes" })).toThrow();
  });

  it("survives the signed lock round trip", () => {
    const { receipt } = sealRule(SECTOR_NEUTRAL_EXAMPLE);
    expect(verifyReceipt(receipt).rule.sectorNeutral).toBe(true);
  });
});
