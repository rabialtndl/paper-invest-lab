import {
  configuration,
  parseRule,
  PERIODS,
  type BacktestData,
  type Concept,
  type Fact,
  type LockedRule,
  type Metrics,
  type MonthResult,
  type PeriodResult,
  type Rule,
  type Signal,
  type StockData,
} from "./model";

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
export function deviation(xs: number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
}
export function monthlyRiskFree(annualPct: number): number {
  return (1 + annualPct / 100) ** (1 / 12) - 1;
}
export function latestFact(
  stock: StockData,
  concept: Concept,
  month: string,
): Fact | undefined {
  let latest: Fact | undefined;
  for (const fact of stock.funds[concept] ?? []) {
    if (
      fact[0].slice(0, 7) > month ||
      fact[1].slice(0, 7) >= month ||
      !Number.isFinite(fact[2])
    )
      continue;
    if (
      !latest ||
      fact[0] > latest[0] ||
      (fact[0] === latest[0] && fact[1] > latest[1])
    )
      latest = fact;
  }
  return latest;
}
const validPrice = (x: number | null | undefined): x is number =>
  typeof x === "number" && Number.isFinite(x) && x > 0;
export function signalValue(
  stock: StockData,
  signal: Signal,
  index: number,
  month: string,
): number | null {
  if (!validPrice(stock.prices[index])) return null;
  if (signal === "momentum") {
    const a = stock.prices[index - 12],
      b = stock.prices[index - 1];
    return validPrice(a) && validPrice(b) ? b / a - 1 : null;
  }
  if (signal === "lowVolatility") {
    if (index < 12) return null;
    const prices = stock.prices.slice(index - 12, index + 1);
    if (!prices.every(validPrice)) return null;
    return -deviation(prices.slice(1).map((p, i) => p! / prices[i]! - 1));
  }
  // Pay ve payda aynı dönemden ve yalnızca sinyal ayından önce açıklanmış olmalı.
  const numerator = latestFact(
    stock,
    signal === "lowLeverage" ? "long_term_debt" : "net_income",
    month,
  );
  const denominator = latestFact(
    stock,
    signal === "profitability" ? "revenue" : "equity",
    month,
  );
  if (
    !numerator ||
    !denominator ||
    numerator[0] !== denominator[0] ||
    denominator[2] <= 0
  )
    return null;
  return ((signal === "lowLeverage" ? -1 : 1) * numerator[2]) / denominator[2];
}
export function eligibleAt(data: BacktestData, rule: Rule, index: number) {
  const month = data.months[index];
  if (!month || index < 0)
    return { ranked: [] as StockData[], excludedEquity: 0, excludedRevenue: 0 };
  let excludedEquity = 0,
    excludedRevenue = 0;
  const scored: { stock: StockData; scores: number[]; rank: number }[] = [];
  for (const stock of data.stocks) {
    if (
      (rule.sector !== "all" && stock.sector !== rule.sector) ||
      !validPrice(stock.prices[index])
    )
      continue;
    if (rule.signals.includes("lowLeverage") || rule.signals.includes("roe")) {
      const eq = latestFact(stock, "equity", month);
      if (!eq || eq[2] <= 0) excludedEquity++;
    }
    if (rule.signals.includes("profitability")) {
      const rev = latestFact(stock, "revenue", month);
      if (!rev || rev[2] <= 0) excludedRevenue++;
    }
    const values = rule.signals.map((s) => signalValue(stock, s, index, month));
    if (values.every((v): v is number => v !== null && Number.isFinite(v)))
      scored.push({ stock, scores: values, rank: 0 });
  }
  // Average tied ranks for each signal; ticker breaks only final equal average ranks.
  const addRanks = (
    group: typeof scored,
    s: number,
    score: (rank: number) => number,
  ) => {
    const sorted = [...group].sort((a, b) => b.scores[s] - a.scores[s]);
    for (let a = 0; a < sorted.length;) {
      let b = a + 1;
      while (b < sorted.length && sorted[b].scores[s] === sorted[a].scores[s])
        b++;
      const rank = (a + b - 1) / 2;
      for (let j = a; j < b; j++) sorted[j].rank += score(rank);
      a = b;
    }
  };
  if (rule.sectorNeutral) {
    // Sector-neutral: a signal counts only relative to the stock's own GICS
    // sector, as a midpoint percentile (rank + 0.5) / sector size. Picks then
    // spread across sectors roughly like the equal-weight benchmark.
    const sectors = new Map<string, typeof scored>();
    for (const x of scored) {
      const group = sectors.get(x.stock.sector);
      if (group) group.push(x);
      else sectors.set(x.stock.sector, [x]);
    }
    for (const group of sectors.values())
      for (let s = 0; s < rule.signals.length; s++)
        addRanks(
          group,
          s,
          (rank) => (rank + 0.5) / group.length / rule.signals.length,
        );
    // Percentiles are fractions; rounding makes mathematically equal averages
    // exactly equal, so the ticker (not float noise) breaks those ties.
    for (const x of scored) x.rank = Math.round(x.rank * 1e12) / 1e12;
  } else
    for (let s = 0; s < rule.signals.length; s++)
      addRanks(scored, s, (rank) => rank / rule.signals.length);
  return {
    ranked: scored
      .sort(
        (a, b) =>
          a.rank - b.rank ||
          (a.stock.ticker < b.stock.ticker
            ? -1
            : a.stock.ticker > b.stock.ticker
              ? 1
              : 0),
      )
      .map((x) => x.stock),
    excludedEquity,
    excludedRevenue,
  };
}
export type Weights = Record<string, number>;
export function stepPortfolio(
  previous: Weights,
  target: Weights | null,
  returns: Record<string, number>,
  costBps: number,
) {
  const weights = target ?? previous;
  const total = Object.values(weights).reduce((s, w) => s + w, 0);
  if (Math.abs(total - 1) > 1e-8)
    throw new Error(
      "Hisse verisi yetersiz; eksik ay risksiz getiriyle doldurulmadı.",
    );
  const turnover = target
    ? [...new Set([...Object.keys(previous), ...Object.keys(target)])].reduce(
        (s, t) => s + Math.abs((target[t] ?? 0) - (previous[t] ?? 0)),
        0,
      )
    : 0;
  const costRate = (turnover * costBps) / 10000;
  let gross = 0;
  for (const [ticker, weight] of Object.entries(weights)) {
    if (!Number.isFinite(returns[ticker]))
      throw new Error("Taşınan hissede aylık fiyat eksik; sonuç üretilmedi.");
    gross += weight * returns[ticker];
  }
  const drifted = Object.fromEntries(
    Object.entries(weights).map(([ticker, weight]) => [
      ticker,
      (weight * (1 + returns[ticker])) / (1 + gross),
    ]),
  );
  return {
    gross,
    net: (1 - costRate) * (1 + gross) - 1,
    turnover,
    costRate,
    weights: drifted,
  };
}
export function calculateMetrics(
  returns: number[],
  grossReturns: number[],
  rf: number[],
  turnovers: number[],
): Metrics {
  let wealth = 1,
    grossWealth = 1,
    peak = 1,
    maxDrawdown = 0;
  returns.forEach((r, i) => {
    wealth *= 1 + r;
    grossWealth *= 1 + grossReturns[i];
    peak = Math.max(peak, wealth);
    maxDrawdown = Math.min(maxDrawdown, wealth / peak - 1);
  });
  const excess = returns.map((r, i) => r - rf[i]);
  const sd = deviation(excess);
  return {
    cagr: wealth ** (12 / returns.length) - 1,
    volatility: deviation(returns) * Math.sqrt(12),
    sharpe: sd > 1e-12 ? (mean(excess) / sd) * Math.sqrt(12) : null,
    maxDrawdown,
    annualTurnover:
      (turnovers.reduce((s, t) => s + t, 0) * 12) / returns.length,
    costDrag: grossWealth - wealth,
  };
}
/** Rebalancing calendar shared by the simulation and the exposure report. */
export function isRebalanceMonth(
  data: BacktestData,
  rule: Rule,
  i: number,
  start: number,
): boolean {
  return (
    i === start ||
    rule.rebalance === "monthly" ||
    Number(data.months[i].slice(5)) % 3 === 1
  );
}
function simulate(
  data: BacktestData,
  rule: Rule,
  start: number,
  end: number,
): PeriodResult {
  let strategy: Weights = {},
    equalWeight: Weights = {};
  const months: MonthResult[] = [],
    rf: number[] = [];
  for (let i = start; i <= end; i++) {
    const candidates = eligibleAt(data, rule, i - 1);
    const rebalance = isRebalanceMonth(data, rule, i, start);
    const equal = (stocks: StockData[]) =>
      Object.fromEntries(stocks.map((s) => [s.ticker, 1 / stocks.length]));
    if (rebalance && candidates.ranked.length < rule.topN)
      throw new Error(
        `${data.months[i]}: ${rule.topN} hisse için yeterli sinyal verisi yok; ay atlanmadı veya T-bill ile doldurulmadı.`,
      );
    const target = rebalance
      ? equal(candidates.ranked.slice(0, rule.topN))
      : null;
    const benchTarget = rebalance ? equal(candidates.ranked) : null;
    const returns: Record<string, number> = {};
    for (const stock of data.stocks) {
      const a = stock.prices[i - 1],
        b = stock.prices[i];
      if (validPrice(a) && validPrice(b)) returns[stock.ticker] = b / a - 1;
    }
    const a = stepPortfolio(strategy, target, returns, rule.costBps),
      b = stepPortfolio(equalWeight, benchTarget, returns, rule.costBps);
    strategy = a.weights;
    equalWeight = b.weights;
    const spyGross = data.spy[i] / data.spy[i - 1] - 1,
      spy = (1 - (i === start ? rule.costBps / 10000 : 0)) * (1 + spyGross) - 1;
    rf.push(monthlyRiskFree(data.riskFreeAnnualPct[i]));
    months.push({
      month: data.months[i],
      strategy: a.net,
      strategyGross: a.gross,
      equalWeight: b.net,
      equalWeightGross: b.gross,
      spy,
      spyGross,
      turnover: a.turnover,
      benchmarkTurnover: b.turnover,
      costRate: a.costRate,
      benchmarkCostRate: b.costRate,
      eligible: candidates.ranked.length,
      excludedEquity: candidates.excludedEquity,
      excludedRevenue: candidates.excludedRevenue,
    });
  }
  const metric = (
    net:
      | "strategy"
      | "strategyGross"
      | "equalWeight"
      | "equalWeightGross"
      | "spy"
      | "spyGross",
    gross: "strategyGross" | "equalWeightGross" | "spyGross",
    turnover: "turnover" | "benchmarkTurnover" | null,
  ) =>
    calculateMetrics(
      months.map((m) => m[net]),
      months.map((m) => m[gross]),
      rf,
      months.map((m, i) => (turnover ? m[turnover] : i === 0 ? 1 : 0)),
    );
  return {
    start: data.months[start],
    end: data.months[end],
    months,
    strategy: metric("strategy", "strategyGross", "turnover"),
    strategyGross: metric("strategyGross", "strategyGross", "turnover"),
    equalWeight: metric("equalWeight", "equalWeightGross", "benchmarkTurnover"),
    equalWeightGross: metric(
      "equalWeightGross",
      "equalWeightGross",
      "benchmarkTurnover",
    ),
    spy: metric("spy", "spyGross", null),
    spyGross: metric("spyGross", "spyGross", null),
    minEligible: Math.min(...months.map((m) => m.eligible)),
    maxExcludedEquity: Math.max(...months.map((m) => m.excludedEquity)),
    maxExcludedRevenue: Math.max(...months.map((m) => m.excludedRevenue)),
  };
}
export function runExploration(data: BacktestData, input: Rule): PeriodResult {
  const rule = parseRule(input),
    end = data.months.indexOf(PERIODS.explore[1]);
  if (end < 0) throw new Error("Keşif dönemi verisi eksik.");
  for (let i = 1; i <= end; i++) {
    if (data.months[i] < PERIODS.explore[0]) continue;
    if (eligibleAt(data, rule, i - 1).ranked.length >= rule.topN + 10)
      return simulate(data, rule, i, end);
  }
  throw new Error(
    `2016 sonuna kadar ${rule.topN + 10} uygun hisse yok. Daha geniş bir evren veya daha az hisse seç.`,
  );
}
export function runTest(data: BacktestData, locked: LockedRule): PeriodResult {
  if (
    !locked ||
    locked.status !== "locked" ||
    !locked.lockedAt ||
    !locked.id ||
    configuration(parseRule(locked.rule)) !== locked.configuration
  )
    throw new Error("Test dönemi için önce kuralı kilitle.");
  const start = data.months.indexOf(PERIODS.test[0]),
    end = data.months.indexOf(PERIODS.test[1]);
  if (start < 1 || end < start) throw new Error("Test dönemi verisi eksik.");
  return simulate(data, parseRule(locked.rule), start, end);
}
