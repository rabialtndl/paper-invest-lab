import { beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  asOfFilings,
  historySnapshot,
  snapForward,
  trailingEPS,
  validateStartDate,
  forwardTarget,
  type HistoryCompany,
  type FundamentalRow,
} from "./access";
import { addMonth } from "../engine";
let raw: HistoryCompany[], sessions: string[];
beforeAll(() => {
  const root = path.join(process.cwd(), "src/generated/history");
  const manifest = JSON.parse(
    readFileSync(path.join(root, "manifest.json"), "utf8"),
  ) as { tickers: string[]; sessions: string[] };
  raw = manifest.tickers.map((t) =>
    JSON.parse(readFileSync(path.join(root, `${t}.json`), "utf8")),
  );
  sessions = manifest.sessions;
});
describe("No accidental look-ahead in the committed US history snapshot", () => {
  it("passes through real split-adjusted OHLC and clips every candle at the same cutoff as closes", () => {
    for (const date of [
      "2016-01-04",
      "2020-08-28",
      "2020-08-31",
      "2026-11-27",
    ]) {
      const snapshot = historySnapshot(raw, date);
      for (const company of snapshot.companies) {
        const source = raw.find((c) => c.ticker === company.ticker)!;
        const visible = source.prices.filter((r) => r[0] <= date).slice(-252);
        expect(company.candles).toHaveLength(visible.length);
        expect(company.candles!.every((c) => c.date <= date)).toBe(true);
        expect(company.candles!.at(-1)!.date).toBe(date);
        expect(company.candles).toEqual(
          visible.map(([date, close, , open, high, low]) => ({
            date,
            open,
            high,
            low,
            close,
          })),
        );
        expect(company.quote.adjustedClose).toBe(visible.at(-1)![2]);
        for (const candle of company.candles!) {
          expect(candle.low).toBeLessThanOrEqual(
            Math.min(candle.open, candle.close),
          );
          expect(candle.high).toBeGreaterThanOrEqual(
            Math.max(candle.open, candle.close),
          );
        }
      }
    }
  });
  it("uses raw CSV open/high/low unchanged across AAPL's split, not dividend-adjusted values", () => {
    const rows = readFileSync("data/us-history/prices_daily.csv", "utf8")
      .trim()
      .split(/\r?\n/)
      .slice(1)
      .map((line) => line.split(","));
    for (const date of ["2020-08-28", "2020-08-31"]) {
      const row = rows.find((r) => r[0] === date && r[1] === "AAPL")!;
      const candle = historySnapshot(raw, date)
        .companies.find((c) => c.ticker === "AAPL")!
        .candles!.at(-1)!;
      expect(candle).toEqual({
        date,
        open: Number(row[2]),
        high: Number(row[3]),
        low: Number(row[4]),
        close: Number(row[5]),
      });
    }
  });
  it("uses the newest matched debt/equity period when the latest debt has no equity counterpart", () => {
    const unh = historySnapshot(raw, "2016-01-04").companies.find(
      (c) => c.ticker === "UNH",
    )!;
    expect(unh.metrics[2].value).toBeCloseTo(15378000000 / 33020000000);
    expect(unh.metrics[2].explanation).toContain("2015-06-30");
    expect(unh.metrics[2].explanation).not.toContain("2015-09-30");
  });
  it("cannot reach the 2022-01-04 AAPL price or FY2022 annual figures at 2022-01-03", () => {
    const aapl = raw.find((c) => c.ticker === "AAPL")!;
    expect(aapl.prices.some((p) => p[0] === "2022-01-04")).toBe(true);
    expect(aapl.annual.some((r) => r[1] === "2022-09-24")).toBe(true);
    const snapshot = historySnapshot(raw, "2022-01-03", [
      "2022-01-03",
      "2022-01-04",
    ]);
    const visible = snapshot.companies.find((c) => c.ticker === "AAPL")!;
    expect(visible.series.every((p) => p.date <= "2022-01-03")).toBe(true);
    expect(JSON.stringify(visible)).not.toContain("2022-09-24");
    expect(JSON.stringify(visible)).not.toContain("2022-01-04");
    expect(
      asOfFilings(aapl.annual, "2022-01-03").every(
        (r) => r[2] <= "2022-01-03" && r[1] <= "2022-01-03",
      ),
    ).toBe(true);
    expect(snapshot.comparisonByDate?.["2022-01-04"]).toBeUndefined();
  });
  it("uses the latest eligible restatement for each fiscal period, not the latest overall", () => {
    const rows: FundamentalRow[] = [
      ["revenue", "2020-12-31", "2021-02-01", 100],
      ["revenue", "2020-12-31", "2022-02-01", 120],
      ["revenue", "2020-12-31", "2021-08-01", 110],
    ];
    expect(asOfFilings(rows, "2021-01-01")).toEqual([]);
    expect(asOfFilings(rows, "2021-06-01")[0][3]).toBe(100);
    expect(asOfFilings(rows, "2022-01-03")[0][3]).toBe(110);
    expect(asOfFilings(rows, "2022-02-01")[0][3]).toBe(120);
  });
  it("filters a later news timestamp before generating any browser-visible company data", () => {
    const fixture: HistoryCompany = {
      ticker: "TEST",
      name: "Test",
      sector: "Energy",
      prices: [["2022-01-03", 100, 90]],
      annual: [],
      quarterly: [],
      news: [
        ["2022-01-03T13:00:00Z", "Kaynak", "https://example.com/once"],
        ["2022-01-04T01:00:00Z", "Kaynak", "https://example.com/sonra"],
      ],
    };
    const company = historySnapshot([fixture], "2022-01-03").companies[0];
    expect(company.news).toHaveLength(1);
    expect(company.news[0].url).toBe("https://example.com/once");
    expect(JSON.stringify(company)).not.toContain("sonra");
  });
  it("keeps the last chart point equal to the simulation date for all 40 stocks", () => {
    for (const date of [
      "2016-01-04",
      "2022-01-03",
      "2025-11-28",
      "2026-11-27",
    ]) {
      const snapshot = historySnapshot(raw, date);
      expect(snapshot.companies).toHaveLength(40);
      for (const company of snapshot.companies) {
        expect(company.series.at(-1)?.date).toBe(date);
        expect(company.quote.date).toBe(date);
        expect(company.series.every((q) => q.date <= date)).toBe(true);
        expect(
          company.news.every((n) => n.published.slice(0, 10) <= date),
        ).toBe(true);
      }
    }
  });
  it("cannot use future prices to compute the comparison or metrics", () => {
    const before = historySnapshot(raw, "2022-01-03", ["2021-01-04"]);
    const altered = structuredClone(raw);
    for (const c of altered) {
      for (const p of c.prices)
        if (p[0] > "2022-01-03") {
          p[1] *= 100;
          p[2] *= 100;
        }
      for (const f of [...c.annual, ...c.quarterly])
        if (f[2] > "2022-01-03") f[3] *= 100;
    }
    expect(historySnapshot(altered, "2022-01-03", ["2021-01-04"])).toEqual(
      before,
    );
    const expected =
      (raw.reduce(
        (sum, c) =>
          sum +
          (c.prices.find((p) => p[0] === "2022-01-03")![2] /
            c.prices.find((p) => p[0] === "2021-01-04")![2] -
            1),
        0,
      ) /
        40) *
      100;
    expect(before.comparisonByDate?.["2021-01-04"]).toBeCloseTo(expected, 10);
  });
  it("shows a loss label for non-positive EPS, and missing only when EPS is absent", () => {
    const base: HistoryCompany = {
      ticker: "TEST",
      name: "Test",
      sector: "Energy",
      prices: [["2022-01-03", 100, 90]],
      annual: [["eps_diluted", "2021-09-30", "2021-11-01", -2]],
      quarterly: [],
      news: [],
    };
    expect(
      historySnapshot([base], "2022-01-03").companies[0].metrics[3].display,
    ).toBe("Anlamlı değil (şirket zararda)");
    base.annual[0][3] = 0;
    expect(
      historySnapshot([base], "2022-01-03").companies[0].metrics[3].display,
    ).toBe("Anlamlı değil (şirket zararda)");
    base.annual = [];
    const missing = historySnapshot([base], "2022-01-03").companies[0]
      .metrics[3];
    expect(missing.value).toBeNull();
    expect(missing.display).toBeUndefined();
    expect(
      trailingEPS([["eps_diluted", "2021-12-31", "2022-02-01", 8]], []),
    ).toBe(8);
  });
});
describe("Forward-only session dates and start boundaries", () => {
  it("rejects backwards, unchanged and malformed targets, and stops at the snapshot end", () => {
    for (const target of ["2022-01-02", "2022-01-03", "2022-02-30"])
      expect(() => forwardTarget("2022-01-03", target)).toThrow();
    expect(forwardTarget("2022-01-03", "2022-01-04")).toBe("2022-01-04");
    expect(forwardTarget("2026-11-20", "2026-12-20", "2026-11-27")).toBe(
      "2026-11-27",
    );
    expect(() =>
      forwardTarget("2026-11-27", "2026-12-20", "2026-11-27"),
    ).toThrow();
  });
  it("accepts both inclusive start boundaries and rejects outside or impossible dates", () => {
    expect(() => validateStartDate("2016-01-04")).not.toThrow();
    expect(() => validateStartDate("2025-11-28")).not.toThrow();
    for (const date of [
      "2016-01-03",
      "2025-11-29",
      "2022-02-30",
      "2022-13-01",
      "",
    ])
      expect(() => validateStartDate(date)).toThrow();
  });
  it("snaps a holiday/weekend forward and clamps a month before snapping", () => {
    expect(snapForward("2022-01-01", sessions, true)).toBe("2022-01-03");
    expect(snapForward("2022-01-08", sessions)).toBe("2022-01-10");
    expect(snapForward("2022-01-17", sessions)).toBe("2022-01-18");
    expect(addMonth("2021-01-31")).toBe("2021-02-28");
    expect(snapForward(addMonth("2021-01-31"), sessions)).toBe("2021-03-01");
    expect(() => snapForward("2026-11-28", sessions)).toThrow();
  });
});
