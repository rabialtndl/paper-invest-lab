/**
 * Benchmark-relative evaluation for the course report (reports/strategy-lab/evaluation.md).
 * Applies the success criteria in docs/strategy-spec.md. Pure functions on the same engine
 * as the app; only sector totals are reported, never stock picks.
 */
import {
  deviation,
  eligibleAt,
  isRebalanceMonth,
  monthlyRiskFree,
  runExploration,
  runTest,
} from "./engine";
import {
  EXAMPLE,
  SECTOR_NEUTRAL_EXAMPLE,
  SECTORS,
  lockRule,
  parseRule,
  type BacktestData,
  type PeriodResult,
  type Rule,
} from "./model";

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

/** Ordinary least squares y = alpha + beta·x, with the t-statistic of alpha (same units as y). */
export function ols(y: number[], x: number[]) {
  const n = y.length,
    mx = mean(x),
    my = mean(y);
  let sxx = 0,
    sxy = 0;
  for (let i = 0; i < n; i++) {
    sxx += (x[i] - mx) ** 2;
    sxy += (x[i] - mx) * (y[i] - my);
  }
  const beta = sxy / sxx,
    alpha = my - beta * mx;
  let sse = 0;
  for (let i = 0; i < n; i++) sse += (y[i] - alpha - beta * x[i]) ** 2;
  const seAlpha = Math.sqrt((sse / (n - 2)) * (1 / n + (mx * mx) / sxx));
  return { alpha, beta, alphaT: alpha / seAlpha };
}

/** Monthly active returns r − b, annualised; t uses the monthly differences. */
export function activeStats(r: number[], b: number[]) {
  const d = r.map((x, i) => x - b[i]),
    m = mean(d),
    s = deviation(d);
  return {
    annual: m * 12,
    trackingError: s * Math.sqrt(12),
    informationRatio: (m * 12) / (s * Math.sqrt(12)),
    t: m / (s / Math.sqrt(d.length)),
  };
}

export function relativeStats(data: BacktestData, period: PeriodResult) {
  const rf = period.months.map((m) =>
    monthlyRiskFree(data.riskFreeAnnualPct[data.months.indexOf(m.month)]),
  );
  const net = period.months.map((m) => m.strategy),
    spy = period.months.map((m) => m.spy),
    equal = period.months.map((m) => m.equalWeight);
  const capm = ols(
    net.map((r, i) => r - rf[i]),
    spy.map((r, i) => r - rf[i]),
  );
  return {
    months: period.months.length,
    alphaAnnual: capm.alpha * 12,
    alphaT: capm.alphaT,
    beta: capm.beta,
    vsSpy: activeStats(net, spy),
    vsEqual: activeStats(net, equal),
  };
}

export function calendarYears(period: PeriodResult) {
  const years = new Map<
    string,
    { strategy: number; spy: number; equalWeight: number; months: number }
  >();
  for (const m of period.months) {
    const y = years.get(m.month.slice(0, 4)) ?? {
      strategy: 1,
      spy: 1,
      equalWeight: 1,
      months: 0,
    };
    y.strategy *= 1 + m.strategy;
    y.spy *= 1 + m.spy;
    y.equalWeight *= 1 + m.equalWeight;
    y.months++;
    years.set(m.month.slice(0, 4), y);
  }
  return [...years].map(([year, y]) => ({
    year,
    months: y.months,
    strategy: y.strategy - 1,
    spy: y.spy - 1,
    equalWeight: y.equalWeight - 1,
  }));
}

/**
 * Share of stock-months held in each sector, rebuilt with the engine's own ranking and
 * rebalancing calendar. benchmark=true counts the equal-weight benchmark's stocks instead.
 */
export function sectorExposure(
  data: BacktestData,
  input: Rule,
  period: PeriodResult,
  benchmark = false,
): Record<string, number> {
  const rule = parseRule(input),
    start = data.months.indexOf(period.start),
    end = data.months.indexOf(period.end),
    counts: Record<string, number> = {};
  let held: string[] = [],
    total = 0;
  for (let i = start; i <= end; i++) {
    if (isRebalanceMonth(data, rule, i, start)) {
      const ranked = eligibleAt(data, rule, i - 1).ranked;
      held = (benchmark ? ranked : ranked.slice(0, rule.topN)).map(
        (s) => s.sector,
      );
    }
    for (const sector of held) {
      counts[sector] = (counts[sector] ?? 0) + 1;
      total++;
    }
  }
  return Object.fromEntries(
    Object.keys(SECTORS).map((s) => [s, (counts[s] ?? 0) / total]),
  );
}

/** docs/strategy-spec.md · go/no-go in discovery. */
export function passesGoNoGo(data: BacktestData, discovery: PeriodResult) {
  const s = discovery.strategy.sharpe ?? -Infinity,
    e = discovery.equalWeight.sharpe ?? Infinity;
  return s >= e && relativeStats(data, discovery).vsEqual.annual >= 0;
}
/** docs/strategy-spec.md · success in the test period. */
export function meetsSuccess(data: BacktestData, test: PeriodResult) {
  const s = test.strategy.sharpe ?? -Infinity,
    e = test.equalWeight.sharpe ?? Infinity,
    a = relativeStats(data, test).vsEqual;
  return s > e && a.annual > 0 && a.t >= 2;
}

export const DIAGNOSTICS: { label: string; rule: Rule }[] = [
  { label: "Top 10 instead of 20", rule: { ...EXAMPLE, topN: 10 } },
  { label: "Top 50 instead of 20", rule: { ...EXAMPLE, topN: 50 } },
  { label: "Monthly rebalancing", rule: { ...EXAMPLE, rebalance: "monthly" } },
  { label: "Costs 0 bp", rule: { ...EXAMPLE, costBps: 0 } },
  { label: "Costs 25 bp", rule: { ...EXAMPLE, costBps: 25 } },
  { label: "Costs 50 bp", rule: { ...EXAMPLE, costBps: 50 } },
  { label: "Momentum only", rule: { ...EXAMPLE, signals: ["momentum"] } },
  {
    label: "Profitability only",
    rule: { ...EXAMPLE, signals: ["profitability"] },
  },
];

export function evaluate(data: BacktestData, version: string) {
  const lock = (rule: Rule, id: string) =>
    lockRule(rule, id, "2026-12-21T12:00:00.000Z", version);
  const rule1 = {
    discovery: runExploration(data, EXAMPLE),
    test: runTest(data, lock(EXAMPLE, "report-group-example")),
  };
  const rule2Discovery = runExploration(data, SECTOR_NEUTRAL_EXAMPLE);
  const rule2Go = passesGoNoGo(data, rule2Discovery);
  // Pre-registered: Rule 2 reaches the test period only if it passes go/no-go.
  const rule2Test = rule2Go
    ? runTest(data, lock(SECTOR_NEUTRAL_EXAMPLE, "report-rule-2"))
    : null;
  const diagnostics = DIAGNOSTICS.map((d, i) => ({
    ...d,
    discovery: runExploration(data, d.rule),
    test: runTest(data, lock(d.rule, `report-diagnostic-${i + 1}`)),
  }));
  const universe = Object.fromEntries(
    Object.keys(SECTORS).map((s) => [
      s,
      data.stocks.filter((x) => x.sector === s).length / data.stocks.length,
    ]),
  );
  return {
    rule1,
    rule2: { discovery: rule2Discovery, go: rule2Go, test: rule2Test },
    diagnostics,
    exposure: {
      universe,
      rule1Discovery: sectorExposure(data, EXAMPLE, rule1.discovery),
      rule1Test: sectorExposure(data, EXAMPLE, rule1.test),
      rule2Discovery: sectorExposure(data, SECTOR_NEUTRAL_EXAMPLE, rule2Discovery),
      rule2Test: rule2Test
        ? sectorExposure(data, SECTOR_NEUTRAL_EXAMPLE, rule2Test)
        : null,
      benchmarkTest: sectorExposure(data, EXAMPLE, rule1.test, true),
    },
    rule1Retro: {
      go: passesGoNoGo(data, rule1.discovery),
      success: meetsSuccess(data, rule1.test),
    },
    rule2Success: rule2Test ? meetsSuccess(data, rule2Test) : null,
  };
}

// ---------- Markdown (English, for the course report) ----------
const minus = (s: string) => s.replace(/^-/, "−");
const pct = (x: number, digits = 2) =>
  minus(`${(x * 100).toFixed(digits)}%`);
const pts = (x: number) => minus(`${(x * 100).toFixed(2)} pts`);
const num = (x: number | null, digits = 2) =>
  x === null ? "n/a" : minus(x.toFixed(digits));
const yes = (b: boolean) => (b ? "yes" : "no");

function performanceTable(rows: [string, PeriodResult][]) {
  let t =
    "| Period | Series | CAGR | Volatility | Sharpe | Max drawdown | Turnover / yr |\n| --- | --- | ---: | ---: | ---: | ---: | ---: |\n";
  for (const [label, p] of rows)
    for (const [name, key] of [
      ["Rule", "strategy"],
      ["SPY", "spy"],
      ["Equal weight (same stocks)", "equalWeight"],
    ] as const) {
      const m = p[key];
      t += `| ${label} ${p.start} → ${p.end} | ${name} | ${pct(m.cagr)} | ${pct(m.volatility)} | ${num(m.sharpe)} | ${pct(m.maxDrawdown)} | ${key === "spy" ? "—" : pct(m.annualTurnover, 0)} |\n`;
    }
  return t;
}
function relativeTable(data: BacktestData, rows: [string, PeriodResult][]) {
  let t =
    "| Period | Active return vs equal weight / yr | t | Information ratio | Active return vs SPY / yr | t | CAPM alpha vs SPY / yr | alpha t | Beta |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |\n";
  for (const [label, p] of rows) {
    const r = relativeStats(data, p);
    t += `| ${label} | ${pct(r.vsEqual.annual)} | ${num(r.vsEqual.t)} | ${num(r.vsEqual.informationRatio)} | ${pct(r.vsSpy.annual)} | ${num(r.vsSpy.t)} | ${pct(r.alphaAnnual)} | ${num(r.alphaT)} | ${num(r.beta)} |\n`;
  }
  return t;
}
function criteriaTable(
  data: BacktestData,
  discovery: PeriodResult,
  test: PeriodResult | null,
) {
  const d = relativeStats(data, discovery).vsEqual;
  let t = `| Criterion (docs/strategy-spec.md) | Value | Met? |\n| --- | --- | :---: |\n| Discovery Sharpe ≥ equal-weight Sharpe | ${num(discovery.strategy.sharpe)} vs ${num(discovery.equalWeight.sharpe)} | ${yes((discovery.strategy.sharpe ?? -Infinity) >= (discovery.equalWeight.sharpe ?? Infinity))} |\n| Discovery active return vs equal weight ≥ 0 | ${pct(d.annual)} / yr | ${yes(d.annual >= 0)} |\n`;
  if (test) {
    const a = relativeStats(data, test).vsEqual;
    t += `| Test Sharpe > equal-weight Sharpe | ${num(test.strategy.sharpe)} vs ${num(test.equalWeight.sharpe)} | ${yes((test.strategy.sharpe ?? -Infinity) > (test.equalWeight.sharpe ?? Infinity))} |\n| Test active return vs equal weight > 0 with t ≥ 2 | ${pct(a.annual)} / yr, t = ${num(a.t)} | ${yes(a.annual > 0 && a.t >= 2)} |\n`;
  }
  return t;
}
function yearsTable(p: PeriodResult) {
  const ys = calendarYears(p);
  let t = "| Year | Months | Rule | SPY | Equal weight |\n| --- | ---: | ---: | ---: | ---: |\n";
  for (const y of ys)
    t += `| ${y.year} | ${y.months} | ${pct(y.strategy, 1)} | ${pct(y.spy, 1)} | ${pct(y.equalWeight, 1)} |\n`;
  const spy = ys.filter((y) => y.strategy > y.spy).length,
    eq = ys.filter((y) => y.strategy > y.equalWeight).length;
  return `${t}\nThe rule beat SPY in ${spy} of ${ys.length} calendar years and the equal-weight benchmark in ${eq} of ${ys.length} (first and last years can be partial).\n`;
}

export function evaluationMarkdown(
  data: BacktestData,
  e: ReturnType<typeof evaluate>,
  version: string,
) {
  const t1 = e.rule1.test,
    r1 = relativeStats(data, t1),
    cagrGap = t1.strategy.cagr - t1.spy.cagr,
    spySignificant = Math.abs(r1.vsSpy.t) >= 2;
  const rule1Verdict = e.rule1Retro.success
    ? `Rule 1 meets the success criteria against the fair benchmark (active return ${pct(r1.vsEqual.annual)} a year, t = ${num(r1.vsEqual.t)}).`
    : `**No evidence of an edge.** Against the fair benchmark (equal weight, same stocks) Rule 1's test-period active return is ${pct(r1.vsEqual.annual)} a year (t = ${num(r1.vsEqual.t)}) and its Sharpe is ${num(t1.strategy.sharpe)} vs ${num(t1.equalWeight.sharpe)}. Against SPY it earned ${pts(cagrGap)} a year more (CAGR), ${spySignificant ? "a statistically significant difference" : `but the difference is not statistically significant (t = ${num(r1.vsSpy.t)})`}${cagrGap < 0.07 ? " and smaller than the roughly 7 points a year that the survivorship-biased universe can add" : ""}. It would also have failed the discovery go/no-go check.`;
  const d2 = e.rule2.discovery,
    r2d = relativeStats(data, d2).vsEqual;
  const rule2Verdict = e.rule2.go
    ? `Rule 2 passed the discovery go/no-go check and was run once on the test period: ${e.rule2Success ? "it meets the success criteria" : "it does not meet the success criteria"} (details below).`
    : `**Rule 2 failed the discovery go/no-go check** (Sharpe ${num(d2.strategy.sharpe)} vs ${num(d2.equalWeight.sharpe)} for equal weight; active return ${pct(r2d.annual)} a year, t = ${num(r2d.t)}), so, as fixed in advance, it was **not** run on the test period.`;
  const testRuns = 1 + (e.rule2.test ? 1 : 0) + e.diagnostics.length;
  let text = `# Evaluation · is there an edge?

Data version: ${version}. Generated by \`npm run report:strategy\` with the same engine as the app; \`src/lib/backtest/evaluation.test.ts\` checks that this file matches. Returns are net of costs (10 bp per side) unless a row says otherwise. Success criteria: [docs/strategy-spec.md](../../docs/strategy-spec.md). Not investment advice.

## Verdict

- ${rule1Verdict}
- ${rule2Verdict}
- **Test-period runs in this file: ${testRuns}.** Rule 1, ${e.rule2.test ? "Rule 2, " : ""}and ${e.diagnostics.length} diagnostics of Rule 1. The diagnostics explain Rule 1's result and were never used to choose a rule. The more variants are run on the test period, the less any single good result means.

## Rule 1 · Momentum 12–1 + Profitability (group example)

${performanceTable([
  ["Discovery", e.rule1.discovery],
  ["Test", t1],
])}
### Against the benchmarks

${relativeTable(data, [
  ["Discovery", e.rule1.discovery],
  ["Test", t1],
])}
### Success criteria, applied after the fact

${criteriaTable(data, e.rule1.discovery, t1)}
### Calendar years, test period

${yearsTable(t1)}
## Rule 2 · Same rule, signals ranked within each sector

Each signal is turned into a percentile inside the stock's GICS sector, (rank + 0.5) ÷ sector size, and the two percentiles are averaged. Everything else is identical to Rule 1. The criteria were fixed in docs/strategy-spec.md before this rule was run.

${performanceTable(e.rule2.test ? [["Discovery", d2], ["Test", e.rule2.test]] : [["Discovery", d2]])}
${relativeTable(data, e.rule2.test ? [["Discovery", d2], ["Test", e.rule2.test]] : [["Discovery", d2]])}
${criteriaTable(data, d2, e.rule2.test)}
## Diagnostics of Rule 1 (not used to choose a rule)

| Variant | Discovery start | Discovery CAGR | Discovery Sharpe | Test CAGR | Test Sharpe | Equal-weight test Sharpe | Test active vs equal weight / yr (t) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
`;
  for (const d of e.diagnostics) {
    const a = relativeStats(data, d.test).vsEqual;
    text += `| ${d.label} | ${d.discovery.start} | ${pct(d.discovery.strategy.cagr)} | ${num(d.discovery.strategy.sharpe)} | ${pct(d.test.strategy.cagr)} | ${num(d.test.strategy.sharpe)} | ${num(d.test.equalWeight.sharpe)} | ${pct(a.annual)} (${num(a.t)}) |\n`;
  }
  text += `
Rule 1 itself in the test: CAGR ${pct(t1.strategy.cagr)}, Sharpe ${num(t1.strategy.sharpe)}; SPY Sharpe ${num(t1.spy.sharpe)}. The equal-weight column changes with the signal set because it holds every stock for which the signals can be computed.
`;
  for (const d of e.diagnostics) {
    const a = relativeStats(data, d.test).vsEqual;
    if (a.t >= 2)
      text += `\n- **${d.label}** beats equal weight with t = ${num(a.t)}. Read this as a warning sign, not a result. It is a diagnostic, not a candidate, and with ${testRuns} test-period runs one |t| ≥ 2 is weak evidence.${d.rule.signals.includes("momentum") ? " Momentum is also the signal most exposed to membership look-ahead: stocks that joined today's index after a strong rise get a large weight in a top-N momentum portfolio but a tiny weight in the equal-weight benchmark. So equal weight removes the universe's average bias, not the part a momentum signal concentrates." : ""}\n`;
    else if (a.t <= -2)
      text += `\n- **${d.label}** trails equal weight with t = ${num(a.t)}: in the test period this signal on its own was a significant drag.\n`;
  }
  text += `
## Sector exposure · share of stock-months held

| Sector | Universe (503 stocks) | Rule 1 discovery | Rule 1 test | Rule 2 discovery |${e.exposure.rule2Test ? " Rule 2 test |" : ""} Equal-weight benchmark, test |
| --- | ---: | ---: | ---: | ---: |${e.exposure.rule2Test ? " ---: |" : ""} ---: |
`;
  for (const s of Object.keys(SECTORS))
    text += `| ${s} | ${pct(e.exposure.universe[s], 1)} | ${pct(e.exposure.rule1Discovery[s], 1)} | ${pct(e.exposure.rule1Test[s], 1)} | ${pct(e.exposure.rule2Discovery[s], 1)} |${e.exposure.rule2Test ? ` ${pct(e.exposure.rule2Test[s], 1)} |` : ""} ${pct(e.exposure.benchmarkTest[s], 1)} |\n`;
  return (
    text +
    `
## How these numbers are computed

- **Active return** is the mean monthly difference (rule − benchmark) × 12. **t** = mean ÷ (standard deviation ÷ √months); |t| ≥ 2 is roughly 5% significance. Months are treated as independent, which flatters t slightly when returns are autocorrelated.
- **Information ratio** = annual active return ÷ annualised tracking error (standard deviation of the monthly differences × √12).
- **CAPM alpha and beta** come from regressing the rule's monthly excess returns on SPY's (both net, minus the 3-month T-bill). Alpha is monthly × 12.
- **Sector exposure** counts how many of the held stocks were in each sector in each month, rebuilt with the engine's own ranking and calendar. Only sector totals are shown, never stock picks.
- The universe is today's S&P 500 members, so every series here, including the equal-weight benchmark, carries survivorship bias. SPY does not, which is why the equal-weight portfolio is the fair benchmark.
`
  );
}
