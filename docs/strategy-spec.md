# Strategy spec · Momentum + Profitability

AD49F term project · Paper Invest Lab · written 2026-12-21

> **Timing, stated honestly.** This spec was written after Rule 1's test-period results were already known. For Rule 1 it records the hypothesis and the success criteria after the fact. For Rule 2, the criteria below were fixed before Rule 2 was run on any period, and this file is an earlier commit than any Rule 2 result. The two commits carry the same timestamp, so the history shows the order but can't independently prove the gap.

## The idea in one sentence

Hold the 20 S&P 500 stocks that combine the strongest price trend over the past year with the highest profit margin, in equal weights, rebalanced every quarter.

## Why it should work

- **Momentum.** Stocks that outperformed over the past 2–12 months have tended to keep outperforming over the next few months (Jegadeesh & Titman, 1993), in many markets and asset classes (Asness, Moskowitz & Pedersen, 2013). The usual explanation is that investors react slowly to news that arrives gradually, and trend-following later extends the move. The most recent month is skipped because very short-term returns tend to reverse.
- **Profitability.** More profitable firms have earned higher subsequent returns than less profitable ones (Novy-Marx, 2013; Fama & French, 2015; Asness, Frazzini & Pedersen, 2019). Markets seem to underestimate how persistent high profitability is.
- **Combining them.** The two signals measure different things (price trend vs. business quality) and are only weakly related, so the combination should be steadier than either alone. The profitability screen should also keep out "winners" whose rise is not backed by earnings.

## What would prove us wrong

1. The rule fails to beat an equal-weight portfolio of the same stocks after costs. Then any gain over SPY comes from the stock universe, not from the signals.
2. The returns come from sector tilts rather than from picking stocks within sectors. Net margin differs structurally by industry (software vs. retail), so a cross-sector margin ranking is partly a sector bet. Rule 2 tests this.

## Data

| Need | Source in this repo |
|---|---|
| Monthly adjusted closes, 2004-01 → 2026-11, 503 current S&P 500 members | `data/strategy-lab/monthly_adj_close.csv` (class snapshot, Yahoo Finance) |
| Annual net income and revenue with filing dates | `data/strategy-lab/fundamentals_annual.csv` (SEC EDGAR XBRL) |
| GICS sector per stock (Rule 2) | `data/strategy-lab/universe.csv` |
| Benchmark and risk-free rate | `spy_monthly.csv`, `risk_free_monthly.csv` (3-month T-bill) |

## The two rules

| | Rule 1 · group example | Rule 2 · sector-neutral |
|---|---|---|
| Universe | today's 503 S&P 500 members | same |
| Signals | Momentum 12–1: price at t−1 ÷ price at t−12 − 1. Profitability: latest annual net income ÷ revenue for the same period, filed before the signal month | same |
| Ranking | rank each signal across all eligible stocks, then average the two ranks | rank each signal **within its GICS sector** as a percentile, then average the two percentiles |
| Portfolio | top 20, equal weight | same |
| Rebalancing | quarterly (Jan, Apr, Jul, Oct); weights drift in between | same |
| Costs | 10 bp per side × turnover | same |
| Timing | the signal at month-end t picks the stocks held for month t+1 | same |

## Periods

- **Discovery:** from the first month in which at least 30 stocks (N + 10) have both signals, through 2016-12. For these signals that is 2010-04.
- **Test:** 2017-01 → 2026-11. A rule is run here only after it has been locked.

## Benchmarks

- **Primary (fair):** an equal-weight portfolio of every eligible stock, using the same rebalancing calendar and costs. It shares the universe's survivorship bias, so beating it is evidence of stock selection.
- **Secondary:** SPY, bought and held. Beating SPY alone is not evidence: today's members are a biased universe (about +7 points a year, according to the class measurement).

## Success criteria

1. **Go/no-go (discovery).** Net Sharpe ≥ the equal-weight benchmark's net Sharpe, **and** annualised active return vs. equal weight ≥ 0. A rule that fails is not taken to the test period.
2. **Success (test).** Net Sharpe > the equal-weight net Sharpe, **and** active return vs. equal weight > 0 with a t-statistic ≥ 2 (monthly differences).
3. **Always reported:** CAGR, volatility, Sharpe, max drawdown, turnover, cost drag, CAPM alpha and beta vs. SPY, information ratio, the share of calendar years beating each benchmark, and sector exposure.
4. **One shot each.** Runs on the test period with a different N, rebalancing, cost or signal set are labelled *diagnostics* and are never used to choose a rule.

## References

- Asness, C., Frazzini, A., & Pedersen, L. H. (2019). Quality minus junk. *Review of Accounting Studies*, 24(1), 34–112.
- Asness, C., Moskowitz, T., & Pedersen, L. H. (2013). Value and momentum everywhere. *Journal of Finance*, 68(3), 929–985.
- Fama, E. F., & French, K. R. (2015). A five-factor asset pricing model. *Journal of Financial Economics*, 116(1), 1–22.
- Jegadeesh, N., & Titman, S. (1993). Returns to buying winners and selling losers. *Journal of Finance*, 48(1), 65–91.
- Novy-Marx, R. (2013). The other side of value: The gross profitability premium. *Journal of Financial Economics*, 108(1), 1–28.
