# Paper Invest Lab

**Build Your Own Investing Algorithm: final report**

Rabia Altundal, Ahmet Berkant Aykurt · AD 49F: Data and Decisions, Fall 2026

## 1. Introduction and strategy idea

We built Paper Invest Lab, a mobile web app in Turkish for practising investing with virtual money. Users write down why they buy a stock and review that decision later. The app also has a Strategy Lab, where an investing idea becomes a rule that runs automatically on past data. This report is about the rule our group tested there.

Our rule buys companies that are profitable and whose share prices have been rising. Every quarter the algorithm ranks the stocks in our data, picks 20 and rebalances the portfolio. It works on historical data only. It is not connected to a broker and places no real orders.

The short answer is that the rule did not work well enough. It returned more than the S&P 500 in our test, but it did not beat a simple portfolio of all the stocks it could choose from.

![Three screens of the app](figures/app-screens.png)

*Figure 1. The app with demo data: writing the reason for a trade, reviewing it later, and locking a rule before it is tested.*

## 2. Why this strategy?

We combined two signals that are well known in finance research.

**Momentum.** Stocks that did well over the past year have tended to keep doing well for some months (Jegadeesh and Titman, 1993). A common explanation is that investors react slowly to news. We skip the most recent month because very short-term moves often reverse.

**Profitability.** More profitable companies have tended to earn higher returns later (Novy-Marx, 2013). That paper uses gross profit divided by assets. We use net profit margin, which is simpler and available for more companies in our data.

We expected profitability to filter out stocks that were rising without earnings behind them. The two signals are almost unrelated in our data (average rank correlation −0.02), so each one adds different information.

## 3. Data and methodology

All data comes from the course dataset. We use monthly prices of the 503 stocks that are in the S&P 500 today, adjusted for dividends and splits (originally from Yahoo Finance), yearly net income and revenue with their filing dates (SEC EDGAR), the SPY fund, and the 3-month Treasury bill rate. Prices run from January 2004 to 27 November 2026.

Each quarter the algorithm does the following:

1. It calculates momentum (price one month ago ÷ price twelve months ago − 1) and profit margin (net income ÷ revenue).
2. It ranks all stocks on each signal and averages the two ranks. A stock with missing data is left out.
3. It buys the 20 stocks with the best average rank, 5% each, and holds them until the next quarter.

We call this **Rule 1**. We later tried a second version, **Rule 2**, which ranks each stock only against companies in its own sector. Section 6 explains why.

The main thing to avoid is using information that was not available at the time. The portfolio for a month is chosen with data up to the end of the previous month, and a company's results are used only from the month after they were filed. To check this, we replaced all later prices and filings with false numbers at one test date. The 20 selected stocks stayed the same.

The app and its backtest engine are written in TypeScript. We also rebuilt the backtest separately in Python from the raw data. The monthly returns of both rules match, apart from rounding at the 15th decimal. The project has 261 automated tests, including small portfolios calculated by hand.

## 4. Backtesting and benchmark

We split the data in two. The **discovery period** (April 2010 to December 2016) is for trying ideas. It starts in 2010 because too few companies had usable filings before that. The **test period** (January 2017 to November 2026) is for checking a finished rule. The app shows the test result only after the rule is locked.

We compare the rule with two benchmarks:

- **SPY, buy and hold.** This is what an investor would get from simply buying the S&P 500.
- **Equal weight.** This holds every stock for which both signals can be calculated (330 to 427 stocks in the test), with the same quarterly rebalancing and cost rate.

The second benchmark matters more. Our stock list contains only companies that are in the index today, so any portfolio picked from it starts with an advantage over SPY. The equal-weight portfolio has the same advantage, so it shows whether the *selection* adds anything.

| | Return per year | Volatility | Sharpe ratio | Largest drop |
|---|---:|---:|---:|---:|
| **Discovery, 2010–2016** | | | | |
| Rule 1 | 11.9% | 14.3% | 0.85 | −24.4% |
| SPY | 12.3% | 12.6% | 0.98 | −16.2% |
| Equal weight | 17.7% | 13.4% | 1.28 | −18.5% |
| **Test, 2017–2026** | | | | |
| Rule 1 | 17.3% | 19.8% | 0.79 | −28.1% |
| SPY | 14.4% | 15.4% | 0.79 | −23.9% |
| Equal weight | 18.1% | 16.7% | 0.94 | −22.3% |

*Table 1. Results after costs of 0.10% per trade. The Sharpe ratio is the return above Treasury bills divided by volatility, so higher is better. The largest drop is measured on month-end values; the drop within a month could be larger.*

![Growth of 1 dollar for Rule 1, SPY and equal weight](figures/equity.png)

*Figure 2. Growth of $1 after costs.*

## 5. Risk and transaction costs

Rule 1 trades a lot. Its purchases and sales add up to about 3.5 times the portfolio value per year, so costs matter. Our base case charges 0.10% on every purchase and every sale. Table 2 raises this total to include slippage, the difference between the expected price and the price actually paid. An extra 0.15% per trade, for example, gives a total of 0.25%.

| Total cost per trade (commission + slippage) | Return per year | Sharpe ratio |
|---|---:|---:|
| 0% | 17.8% | 0.80 |
| 0.10% (base case) | 17.3% | 0.79 |
| 0.25% | 16.7% | 0.76 |
| 0.50% | 15.7% | 0.72 |

*Table 2. Rule 1 in the test period with different costs.*

Costs lower the return but do not explain the weak result. Even with no costs, Rule 1 stays below the equal-weight portfolio's Sharpe ratio of 0.94.

For position sizing we tried two alternatives to equal weights, using only the discovery period. The first gives less volatile stocks more weight. It changed very little. The second is a volatility target: when the volatility of the 20 stocks over the past 12 months is above 12% a year, part of the money moves into Treasury bills until the next rebalance.

| Discovery, 2010–2016 | Return per year | Sharpe ratio | Largest drop |
|---|---:|---:|---:|
| Rule 1, equal weights | 11.9% | 0.85 | −24.4% |
| Rule 1, volatility target | 11.4% | 1.02 | −15.7% |
| Rule 2, equal weights | 14.9% | 1.07 | −19.0% |
| Rule 2, volatility target | 13.3% | 1.20 | −13.1% |
| Equal-weight benchmark | 17.7% | 1.28 | −18.5% |

*Table 3. Effect of the volatility target, with costs of 0.10% per trade.*

The volatility target made the largest drop about a third smaller for both rules. It is useful for controlling risk, but both rules still had a lower return and Sharpe ratio than the benchmark. We added this analysis after seeing Rule 1's test result, so we did not run it on the test period. It is also not part of the app, which uses equal weights.

## 6. Results and discussion

**Rule 1 beat SPY, but this does not show that the strategy works.** It returned about 3 percentage points more per year in the test, with higher volatility and the same Sharpe ratio. The monthly differences are too noisy to rule out luck (t = 0.92; about 2 is the usual minimum). Against the equal-weight portfolio the lead disappears.

**Our stock list could explain the whole gap to SPY.** Companies usually join the S&P 500 after they have grown, and companies that failed are missing from our data. The course notes estimate that this adds about 7 points per year, more than twice our lead. We can see it in our own backtest: it bought KKR in January 2020, but KKR joined the index only in June 2024 [3]. Someone choosing from the S&P 500 in 2020 could not have picked it.

**Rule 1 was largely a bet on two sectors.** Technology and finance made up 59% of its holdings in the test, compared with 30% of the stock list. Profit margins are naturally higher in these sectors, so ranking all companies together favours them.

**Rule 2 fixed this but was still not good enough.** Ranking within sectors improved the discovery Sharpe ratio from 0.85 to 1.07 and the return from 11.9% to 14.9%. Before running it, we had decided to continue only if it at least matched the equal-weight portfolio in discovery. It did not (1.07 against 1.28), so we stopped and did not look at its test result.

**The result also depends on our choices.** With 10 stocks instead of 20, Rule 1's test Sharpe ratio falls to 0.57. When we ran the signals separately to understand the result, profitability alone did worse than the equal-weight portfolio. Momentum alone returned 34% per year, but we do not trust this number. Momentum tends to pick exactly the companies that were rising before they joined the index, so it benefits most from the problem in our stock list.

## 7. Limitations and conclusion

- **Stock list.** We have no historical index membership and no data on companies that were removed or failed. This is the biggest weakness, and we could not correct it.
- **Order of our work.** We tested Rule 1 before writing down our success criteria. With the criteria we use now, it would have stopped after discovery. The criteria for Rule 2 were written before it was run, but both were added to the repository at the same time, so the history alone cannot prove this.
- **Short discovery period.** It covers 2010 to 2016, does not include the 2008 crisis, and starts with only 131 usable stocks.
- **Simple trading model.** Costs are a fixed percentage. Taxes and the effect of large orders on prices are not included.
- **Data checks.** We checked the filing dates, but we could not compare the financial figures with the original company reports.

We did not find evidence that our strategy has an edge. The main lesson for us was how easy it is to get a good-looking backtest. If we had compared Rule 1 only with SPY, we would have called it a success.

The first thing we would improve is the stock list, using the companies that were actually in the index each month. After that we would run the locked rules on new data from December 2026 onwards, because we have already seen the results for 2017 to 2026.

## Team, AI use and code

**Rabia Altundal:** product idea, app design, directing the AI coding tools, reviewing and merging the work. **Ahmet Berkant Aykurt:** strategy specification, Rule 2, comparison with the benchmarks, Python check.

Most of the code was written by AI tools, Devin and Claude, following our instructions. Claude also helped with the analysis and with drafting this report. We checked the results with the automated tests and the separate Python version described in section 3.

Code, data and full result tables: [github.com/rabialtndl/paper-invest-lab](https://github.com/rabialtndl/paper-invest-lab). The README explains how to reproduce the results. The data is for coursework only.

## References

1. Jegadeesh, N., & Titman, S. (1993). Returns to buying winners and selling losers: Implications for stock market efficiency. *Journal of Finance*, 48(1), 65–91.
2. Novy-Marx, R. (2013). The other side of value: The gross profitability premium. *Journal of Financial Economics*, 108(1), 1–28.
3. S&P Dow Jones Indices (2024, June 7). [KKR, CrowdStrike Holdings and GoDaddy set to join S&P 500](https://press.spglobal.com/2024-06-07-KKR%2C-CrowdStrike-Holdings-and-GoDaddy-Set-to-Join-S-P-500-Others-to-Join-S-P-MidCap-400-and-S-P-SmallCap-600).
