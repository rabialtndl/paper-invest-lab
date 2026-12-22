# Paper Invest Lab · Final report

**AD 49F: Data and Decisions, Fall 2026** · Building Your Own Investing Algorithms with AI · Instructor: Ahmet R. Çağın

**Team:** Rabia Altundal, Ahmet Berkant Aykurt · **Repository:** [github.com/rabialtndl/paper-invest-lab](https://github.com/rabialtndl/paper-invest-lab) · December 2026

---

## 1. Summary

We built **Paper Invest Lab**, a Turkish, mobile-first web app where beginners practise investing with virtual money, record the reason behind every trade, and later review the decision separately from its outcome. Its **Strategy Lab** turns an investing idea into a rule and tests it honestly. The rule is explored on 2005–2016 data, then locked with a server-signed receipt, and only then run on 2017–2026.

Our strategy (**Rule 1**) buys the 20 stocks with the best average rank on 12–1 month momentum and profit margin, equal-weighted and rebalanced quarterly, with 10 bp costs per trade side. In the 2017-01 → 2026-11 test it returned **17.3% a year vs 14.4% for SPY**. That looks like a win, but it isn't evidence of skill:

- Against the **fair benchmark**, an equal-weight portfolio of the same stocks that shares the same data biases, Rule 1 roughly tied in the test (active return −0.13% a year, t = −0.03; Sharpe 0.79 vs 0.94). In discovery it lost by about 5 points a year (t = −2.07).
- The lead over SPY is **not statistically significant** (t = 0.92). It is also smaller than the ~7 points a year by which a universe of today's S&P 500 members inflates returns.
- The result is **fragile**: holding 10 stocks instead of 20 drops the test Sharpe to 0.57, below SPY.

We then fixed a design flaw. Profit margins differ by industry, so Rule 1 was largely a bet on IT and Financials (59% of holdings vs 30% of the universe). **Rule 2** ranks each signal within its sector. Its success criteria were written down before it was run. Rule 2 removed the tilt and improved the discovery Sharpe from 0.85 to 1.07, but still trailed the equal-weight benchmark. It therefore failed the pre-set go/no-go check and was **not** run on the test period.

**Conclusion: we find no evidence of an edge.** The project's value is a lab that shows *why*, and makes it hard to fool yourself.

## 2. The product

Most beginners judge a decision by whether it made money. Paper Invest Lab separates the two:

1. **Practise.** Users trade with virtual money in one of two modes. One is a fictional three-company market (₺100,000, 181 scripted trading days). The other uses real data on 40 US stocks ($10,000, any start date from 2016-01-04 to 2025-11-28).
2. **Record the reason.** Every purchase carries a short thesis.
3. **Review.** The app brings the decision back for a scheduled review, and scores decision quality and financial outcome separately.
4. **Learn.** Lessons are tied to what the user's own decisions exposed.
5. **Test the idea.** In the Strategy Lab a reason ("profitable companies outperform") becomes a rule that is backtested with the safeguards this course teaches. These are point-in-time data, costs, two benchmarks, a locked out-of-sample period, a permanent bias panel and a counter of how many rules were tried.

The app never gives personal buy/sell advice and never shows a rule's stock picks.

## 3. Strategy and hypothesis

The full one-page spec, with references, is [strategy-spec.md](strategy-spec.md). In short:

- **Momentum 12–1** (price at t−1 ÷ price at t−12 − 1). Past winners tend to keep winning for some months (Jegadeesh & Titman, 1993; Asness, Moskowitz & Pedersen, 2013), plausibly because investors react slowly to gradual news. The last month is skipped because very short-term returns reverse.
- **Profitability** (latest annual net income ÷ revenue for the same period). More profitable firms have earned higher subsequent returns (Novy-Marx, 2013; Fama & French, 2015; Asness, Frazzini & Pedersen, 2019).
- **Combination.** The two signals measure different things. In our data their average monthly rank correlation is −0.02, essentially zero. Profitability should also filter out momentum stocks whose rise isn't backed by earnings.

| | Rule 1 · group example | Rule 2 · sector-neutral |
|---|---|---|
| Ranking | rank each signal across all eligible stocks; average the ranks | each signal → percentile within the stock's GICS sector, (rank + 0.5) ÷ sector size; average the percentiles |
| Everything else | today's 503 S&P 500 members; top 20, equal weight; quarterly rebalancing (Jan/Apr/Jul/Oct); 10 bp per side × turnover | same |

**Timing, stated honestly.** Rule 1 was built as the lab's worked example. It was locked and tested before this spec was written and without a go/no-go rule, even though it trailed both benchmarks in discovery. Under the criteria we now use it would have stopped at discovery. Rule 2's criteria were committed to the repository before Rule 2 was run.

## 4. Data

| Data | Coverage | Source |
|---|---|---|
| Monthly adjusted closes (dividends and splits) | 503 current S&P 500 members, 2004-01 → 2026-11 (data cut 27 Nov 2026) | Course data snapshot (`class_snapshot_2026-11-29`), Yahoo Finance |
| Annual net income and revenue, with filing dates | from the start of XBRL reporting (2009) | SEC EDGAR, via the course snapshot |
| SPY, 3-month T-bill, GICS sectors | same months | same snapshot |

Files and their notes are in [`data/strategy-lab/`](../data/strategy-lab/).

**Point-in-time rules.** A filing can be used only in the month after it was filed. Numerator and denominator must come from the same fiscal period. Each fiscal period has a single value with a filing date attached.

We checked those dates for revenue and net income. None falls before its period ended or within two weeks of it, and 86% fall 15–90 days after the period end, the normal annual-report window. Most of the rest fall more than a year later. These are typically 2007–2010 figures that first appeared in XBRL inside a later filing, and a later date only delays their use. We could not check the values themselves against the original filings.

**Coverage.** XBRL reporting started in 2009 and spread over several years. As a result, the number of stocks with both signals grows from 131 (April 2010) to 330 (December 2016), and stays between 330 and 427 in the test. The discovery period of a fundamentals rule therefore starts in April 2010, the first month with at least N + 10 eligible stocks. Earlier months are **not** filled with T-bill returns, which would have flattered the rule by sitting out the 2008 crash.

**Dropped signal.** Value (P/E, P/B) is not offered. With only adjusted prices, and no unadjusted prices or reliable historical share counts, past valuations can't be computed correctly, and dividend payers would look falsely cheap.

## 5. Method

- **Timing.** The signal at the end of month t uses only prices up to t and filings dated before t. It picks the portfolio held for month t+1.
- **Ranking.** For each signal, stocks are ranked with average ranks for ties, and the two ranks are averaged. Final ties are broken by ticker. Rule 2 does the same with within-sector percentiles, rounded to 12 decimals so that floating-point noise cannot reorder exact ties.
- **Portfolio.** The top 20 are bought in equal weights. Weights drift with prices between quarterly rebalances.
- **Costs.** Cost = turnover × 10 bp, where turnover counts buys plus sells; net return = (1 − cost) × (1 + gross) − 1. The same calendar and costs apply to the equal-weight benchmark. SPY pays one initial purchase.
- **Benchmarks.** *Equal weight:* every stock whose signals can be computed. It shares the universe's survivorship bias, so it is the fair comparison. *SPY:* buy and hold.
- **Periods.** Discovery runs from the adaptive start to 2016-12. The test runs 2017-01 → 2026-11, only for a locked rule, and the app enforces this with an HMAC-signed lock receipt.
- **Metrics.** CAGR; volatility; Sharpe on monthly excess returns over the 3-month T-bill, converted with (1 + r)^(1/12) − 1 and annualised with √12; maximum drawdown; turnover; cost drag.
- **Benchmark-relative statistics.** These are new in this report. Active return = mean monthly difference × 12, with t = mean ÷ (sd ÷ √months). We also report the information ratio, CAPM alpha and beta against SPY, the calendar-year hit rate and sector exposure. Everything is generated by `npm run report:strategy` into [evaluation.md](../reports/strategy-lab/evaluation.md).
- **Success criteria** (from the spec). *Go/no-go in discovery:* Sharpe ≥ the equal-weight Sharpe, and active return vs equal weight ≥ 0. *Success in the test:* Sharpe above equal weight, and active return > 0 with t ≥ 2.

## 6. How we checked the AI-written code

Most of the code was written by AI agents, so we did not trust it on its own:

- **261 automated tests** run on every push and pull request (GitHub Actions: typecheck, lint, tests, production build). They include:
  - a hand-computed three-stock, two-month portfolio with drift and costs on both trade sides;
  - the T-bill conversion and Sharpe formula;
  - tests that no future price or filing can be read;
  - tests that the lab refuses to run the test period without a valid lock;
  - hand-computed examples for the new sector-neutral ranking and for the statistics (OLS alpha and its t-statistic, information ratio);
  - checks that every committed report equals a fresh run of the engine.
- **An independent re-implementation.** [`analysis/replicate_backtest.py`](../analysis/replicate_backtest.py) rebuilds Rule 1 and Rule 2 in Python from the raw CSVs. It was written from the method description, not translated from the TypeScript. Every monthly return matches the committed reports, with a largest difference of 4.4 × 10⁻¹⁶, and every statistic in this report agrees.

## 7. Results

All figures are net of costs. The full tables are in [evaluation.md](../reports/strategy-lab/evaluation.md); the equity curves are [equity_discovery.png](../reports/strategy-lab/equity_discovery.png) and [equity_test.png](../reports/strategy-lab/equity_test.png).

### 7.1 Rule 1

| Period | Series | CAGR | Volatility | Sharpe | Max drawdown |
|---|---|---:|---:|---:|---:|
| Discovery 2010-04 → 2016-12 | Rule 1 | 11.90% | 14.28% | 0.85 | −24.42% |
| | SPY | 12.34% | 12.61% | 0.98 | −16.22% |
| | Equal weight | 17.69% | 13.44% | 1.28 | −18.47% |
| Test 2017-01 → 2026-11 | Rule 1 | 17.34% | 19.80% | 0.79 | −28.05% |
| | SPY | 14.38% | 15.44% | 0.79 | −23.93% |
| | Equal weight | 18.13% | 16.67% | 0.94 | −22.32% |

| Period | vs equal weight: active / yr (t) | vs SPY: active / yr (t) | CAPM alpha / yr (t) | Beta |
|---|---:|---:|---:|---:|
| Discovery | −4.98% (−2.07) | −0.17% (−0.06) | 0.03% (0.01) | 0.98 |
| Test | −0.13% (−0.03) | 3.34% (0.92) | 2.78% (0.74) | 1.05 |

**Rule 1 fails all four criteria.** It beat SPY in 7 of 10 test years but the equal-weight benchmark in only 5 of 10. Its swings were larger than both benchmarks'. In 2023, for example, it returned 9.9% while SPY and equal weight both gained about 26%. Costs are not the problem: at 50 bp per side the test CAGR is still 15.7%.

### 7.2 Where Rule 1's return came from

The diagnostics below were run only to explain Rule 1 and were never used to choose a rule:

| Variant (test period) | CAGR | Sharpe | Active vs equal weight / yr (t) |
|---|---:|---:|---:|
| Rule 1 | 17.34% | 0.79 | −0.13% (−0.03) |
| Top 10 instead of 20 | 13.10% | 0.57 | −3.40% (−0.65) |
| Top 50 instead of 20 | 16.20% | 0.83 | −1.61% (−0.63) |
| Monthly rebalancing | 16.34% | 0.75 | −0.78% (−0.18) |
| Momentum only | 34.09% | 1.02 | +17.08% (2.19) |
| Profitability only | 13.12% | 0.71 | −4.61% (−2.22) |

Two findings stand out.

1. **The two signals pulled in opposite directions.** On its own, profitability lagged the equal-weight benchmark significantly. Momentum alone returned an implausible 34% a year. Rule 1 roughly averages a lagging profitability leg and an inflated momentum leg (section 8 explains the inflation).
2. **Rule 1 was a sector bet.** In the test, 32.4% of its stock-months were in Information Technology and 26.4% in Financials, against 15.1% each in the universe. It held no Utilities and almost no Consumer Staples. Net margin is structurally higher in software and finance than in retail or utilities, so a cross-sector margin ranking mostly picks industries. That is not the stock-level profitability effect the hypothesis is about.

### 7.3 Rule 2 · sector-neutral

| Discovery 2010-04 → 2016-12 | CAGR | Volatility | Sharpe | Max drawdown | Active vs equal weight / yr (t) |
|---|---:|---:|---:|---:|---:|
| Rule 2 | 14.85% | 13.86% | 1.07 | −19.04% | −2.41% (−1.17) |
| Rule 1 | 11.90% | 14.28% | 0.85 | −24.42% | −4.98% (−2.07) |
| Equal weight | 17.69% | 13.44% | 1.28 | −18.47% | — |

Ranking within sectors did what it was meant to do. Rule 2's sector mix stays within 5.5 points of the universe in every sector; Rule 1's was 8 points off in discovery and 17 points off in the test. It also improved the discovery Sharpe from 0.85 to 1.07 and reduced the drawdown. **But it still trailed the equal-weight benchmark, so it failed go/no-go and, as decided in advance, was not run on 2017–2026.** We do not know its test result, and we deliberately did not look. Checking it "just to see" is the step that turns a test period into a search.

## 8. Why beating SPY is not evidence here

**The stock universe knows the future.** Our list is today's 503 S&P 500 members. A company enters the index mostly after it has grown, and companies that shrank, left or failed are missing. The course data notes measure this inflation at about **7 points a year**: roughly 5.9 from membership look-ahead and 1.1 from failed companies. In our backtest this is concrete. The [Python check](../analysis/README.md) (`--holdings`) shows:

| Stock | Held by | Held from | Joined the S&P 500 |
|---|---|---|---|
| Super Micro Computer | momentum-only diagnostic (its largest contributor) | Oct 2022 | 18 Mar 2024 [5] |
| AppLovin | momentum-only (second largest); Rule 1 from Apr 2025 | Oct 2023 | 22 Sep 2025 [6] |
| Robinhood | Rule 1 (sixth largest contributor) | Apr 2025 | 22 Sep 2025 [6] |
| KKR | Rule 1, 27 of its 36 months held before inclusion | Jan 2020 | 24 Jun 2024 [7] |

An investor in 2020 choosing from the 2020 S&P 500 could not have bought KKR from that list. Our backtest did. Stock names appear here only to show the bias in past data.

**Equal weight removes the average bias, not the bias a signal concentrates.** The equal-weight benchmark holds the same future joiners, but at a fraction of a percent each (one of 330–500 stocks). A top-20 momentum portfolio holds them at 1/20 each, exactly during the rallies that later brought them into the index. That is why "momentum only" beats even the fair benchmark (t = 2.19). It is a warning sign, not a discovery. A convincing result would need a membership-correct universe.

**Many looks at the same data.** Our evaluation file contains 9 test-period runs: Rule 1 and 8 diagnostics. The more variants are run, the more likely one looks good by chance (Bailey et al., 2014; Harvey, Liu & Zhu, 2016). In the course data's own demo, the best of 32 combinations in training ranked 29th of 32 in testing. This is why the spec allows one test run per candidate rule and labels everything else a diagnostic.

## 9. Limitations

- **Survivorship and membership look-ahead** are not corrected. The course data has no historical index membership and no returns for delisted firms.
- **Short, uneven discovery period.** Discovery for fundamentals rules is 2010–2016: a bull market with no 2008, built on a smaller, early-XBRL universe of 131–330 stocks.
- **Simple trading model.** A flat 10 bp per side, with no separate slippage or market impact, no taxes, long only, monthly prices.
- **Equal-weight position sizing only.** No volatility scaling or Kelly sizing was tested.
- **Crude profitability measure.** Net margin is crude. Gross profitability (Novy-Marx, 2013) is closer to the literature, but coverage in our data is thinner.
- **Simple statistics.** The t-statistics treat months as independent (no Newey–West correction), and there is no deflated Sharpe ratio.
- **Data use.** The data is used for coursework only; redistribution rights for the price data were not verified.

## 10. What we would do next

1. **Fix the universe first.** Use point-in-time S&P 500 membership, from a historical constituents list or the record of index changes, plus returns for delisted companies. Then re-run Rule 1 and Rule 2. Fixing membership alone would remove the larger, 5.9-point part of the bias.
2. **Get a new test period.** 2017–2026 has now been seen, so the only clean out-of-sample test left is the future. We would forward paper-trade the locked rules from December 2026, which suits an app built around paper trading.
3. **Improve the signals.** Use gross profitability with sector-neutral ranking, and try volatility-scaled position sizing in discovery.

## 11. Use of AI tools

The application was written mostly by AI coding agents working from the team's instructions. 37 commits carry a Devin co-author line, and 13 were authored by Claude (Claude Code). The December 2026 additions were drafted with Claude: the strategy spec, Rule 2, the evaluation, the Python check and this report. Commit trailers record this. AI output was checked as described in section 6: automated tests, hand-computed examples and an independent re-implementation. Team members are responsible for understanding and explaining every part of the submission.

## 12. How to reproduce

```bash
npm ci && npm run preprocess
npm test                                        # 261 tests, incl. committed reports = fresh run
npm run report:strategy                         # regenerates reports/strategy-lab/
python3 analysis/replicate_backtest.py . --holdings KKR HOOD SMCI APP
```

## References

1. Asness, C., Frazzini, A., & Pedersen, L. H. (2019). Quality minus junk. *Review of Accounting Studies*, 24(1), 34–112.
2. Asness, C., Moskowitz, T., & Pedersen, L. H. (2013). Value and momentum everywhere. *Journal of Finance*, 68(3), 929–985.
3. Bailey, D. H., Borwein, J. M., López de Prado, M., & Zhu, Q. J. (2014). Pseudo-mathematics and financial charlatanism: The effects of backtest overfitting on out-of-sample performance. *Notices of the AMS*, 61(5), 458–471.
4. Fama, E. F., & French, K. R. (2015). A five-factor asset pricing model. *Journal of Financial Economics*, 116(1), 1–22.
5. S&P Dow Jones Indices (2024, March 1). [Super Micro Computer and Deckers Outdoor set to join S&P 500](https://press.spglobal.com/2024-03-01-Super-Micro-Computer-and-Deckers-Outdoor-Set-to-Join-S-P-500-Others-to-Join-S-P-100,-S-P-MidCap-400-and-S-P-SmallCap-600).
6. Bloomberg (2025, September 5). [Robinhood, AppLovin, Emcor to join S&P 500 in rebalancing](https://www.bloomberg.com/news/articles/2025-09-05/robinhood-applovin-emcor-to-join-s-p-500-in-latest-rebalance).
7. S&P Dow Jones Indices (2024, June 7). [KKR, CrowdStrike Holdings and GoDaddy set to join S&P 500](https://press.spglobal.com/2024-06-07-KKR%2C-CrowdStrike-Holdings-and-GoDaddy-Set-to-Join-S-P-500-Others-to-Join-S-P-MidCap-400-and-S-P-SmallCap-600).
8. Harvey, C. R., Liu, Y., & Zhu, H. (2016). … and the cross-section of expected returns. *Review of Financial Studies*, 29(1), 5–68.
9. Jegadeesh, N., & Titman, S. (1993). Returns to buying winners and selling losers: Implications for stock market efficiency. *Journal of Finance*, 48(1), 65–91.
10. Novy-Marx, R. (2013). The other side of value: The gross profitability premium. *Journal of Financial Economics*, 108(1), 1–28.
