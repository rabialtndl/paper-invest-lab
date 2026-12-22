# Independent check of the backtest engine

`replicate_backtest.py` rebuilds the Strategy Lab results in Python from the raw CSVs in `data/strategy-lab/`. It was written from the method described in the project notes ([docs/technical-notes.md](../docs/technical-notes.md)) rather than by translating `src/lib/backtest/engine.ts`, so it is a second, independent implementation.

```bash
pip install pandas numpy
python3 analysis/replicate_backtest.py .      # run from the repository root
```

What it checks:

1. **Rule 1** (momentum 12–1 + profitability, top 20, quarterly, 10 bp): every monthly net and gross return, turnover and eligible-stock count for discovery and test, compared with `reports/strategy-lab/monthly_returns.csv`.
2. **Rule 2** (the same rule ranked within GICS sectors): discovery months compared with `reports/strategy-lab/monthly_returns_rule2.csv`. The test period is rebuilt only if that file contains test rows, so the script follows the same go/no-go rule as the report.
3. It prints CAGR, Sharpe, active return and t-statistic against equal weight and SPY, and CAPM alpha and beta, for comparison with `reports/strategy-lab/evaluation.md`.

The script exits with code 1 if any monthly value differs by more than 1e-12.

```bash
python3 analysis/replicate_backtest.py . --holdings KKR HOOD SMCI APP PLTR
```

`--holdings` also prints the test-period top contributors (weight × monthly return, summed) of Rule 1 and of the momentum-only diagnostic, plus the months in which each listed ticker was held. This exists only to study survivorship bias in past data. The final report uses it to show stocks that were held before they joined the S&P 500. The app itself never shows stock picks.

Result on data version `7553dba59e39e71f`: both rules match, with a largest difference of 4.4e-16 (floating-point rounding), and every statistic agrees with `evaluation.md`.

## Risk and cost layer

`risk_cost_layer.py` adds slippage and position sizing (inverse volatility, 12% volatility target) on top of this engine, for the discovery period only, and writes `reports/strategy-lab/risk_cost_layer.md`. It first asserts that the equal-weight case equals the verified engine. `report_figures.py` draws the English equity figure for the final report (needs matplotlib).

`lookahead_check.py` replaces all prices and filings after December 2019 with false numbers and confirms that the selected stocks do not change.
