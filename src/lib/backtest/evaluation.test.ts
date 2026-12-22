import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { activeStats, evaluate, evaluationMarkdown, ols } from "./evaluation";
import { periodsCSV } from "./report";
import { backtestData, dataVersion } from "./repository";

describe("Statistics, hand-computed", () => {
  it("OLS alpha, beta and alpha t-statistic", () => {
    // x = 1..4, y = 3,4,6,8 → beta = 8.5 / 5 = 1.7, alpha = 5.25 − 1.7·2.5 = 1.
    // Residuals 0.3, −0.4, −0.1, 0.2 → s² = 0.30 / 2; se(alpha) = √(0.15·(1/4 + 6.25/5)) = √0.225.
    const r = ols([3, 4, 6, 8], [1, 2, 3, 4]);
    expect(r.beta).toBeCloseTo(1.7, 12);
    expect(r.alpha).toBeCloseTo(1, 12);
    expect(r.alphaT).toBeCloseTo(1 / Math.sqrt(0.225), 10);
  });
  it("active return, tracking error, information ratio and t", () => {
    // Differences 1%, 0%, 2%: mean 1%, sample sd 1%.
    const a = activeStats([0.02, 0.01, 0.03], [0.01, 0.01, 0.01]);
    expect(a.annual).toBeCloseTo(0.12, 12);
    expect(a.trackingError).toBeCloseTo(0.01 * Math.sqrt(12), 12);
    expect(a.informationRatio).toBeCloseTo(0.12 / (0.01 * Math.sqrt(12)), 10);
    expect(a.t).toBeCloseTo(Math.sqrt(3), 10);
  });
});

describe("Evaluation on the real dataset", () => {
  const data = backtestData();
  const e = evaluate(data, dataVersion());

  it("committed evaluation files match a fresh run exactly", () => {
    expect(readFileSync("reports/strategy-lab/evaluation.md", "utf8")).toBe(
      evaluationMarkdown(data, e, dataVersion()),
    );
    expect(readFileSync("reports/strategy-lab/monthly_returns_rule2.csv", "utf8")).toBe(
      periodsCSV([
        ["discovery", e.rule2.discovery],
        ...(e.rule2.test ? [["test", e.rule2.test] as [string, typeof e.rule2.test]] : []),
      ]),
    );
  });

  it("Rule 1 fails the spec's criteria; Rule 2 stops at go/no-go and never touches the test period", () => {
    expect(e.rule1Retro).toEqual({ go: false, success: false });
    expect(e.rule2.discovery.start).toBe("2010-04");
    expect(Math.round(e.rule2.discovery.strategy.cagr * 10000) / 100).toBe(14.85);
    expect(Math.round(e.rule2.discovery.strategy.sharpe! * 100) / 100).toBe(1.07);
    expect(e.rule2.go).toBe(false);
    expect(e.rule2.test).toBeNull();
    expect(e.rule2Success).toBeNull();
  });

  it("Rule 2 removes most of Rule 1's sector tilt", () => {
    const tilt = (x: Record<string, number>) =>
      Math.max(...Object.keys(x).map((s) => Math.abs(x[s] - e.exposure.universe[s])));
    expect(tilt(e.exposure.rule2Discovery)).toBeLessThan(0.06);
    expect(tilt(e.exposure.rule1Discovery)).toBeGreaterThan(0.08);
    expect(tilt(e.exposure.rule1Test)).toBeGreaterThan(0.15);
  });
});
