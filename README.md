# Paper Invest Lab

A mobile web app in Turkish for practising investing with virtual money and testing simple investing rules on past data. Term project for AD 49F: Data and Decisions, Fall 2026, by Rabia Altundal and Ahmet Berkant Aykurt.

*Türkçe: Sanal parayla yatırım pratiği yapılan ve basit yatırım kurallarının geçmiş veride test edildiği mobil web uygulaması. Yatırım tavsiyesi değildir.*

![Three screens of the app](docs/figures/app-screens.png)

## What it does

- **Practise:** buy and sell with virtual money, using either three fictional companies or past prices of 40 US stocks. Every purchase needs a written reason.
- **Review:** look at the result and the quality of the decision separately.
- **Learn:** 12 short topics, suggested by fixed rules based on the user's own records. There is no AI inside the app.
- **Test a rule:** in the Strategy Lab, build a rule, try it on 2005–2016 data, lock it, then see how it did on 2017–2026.

The app uses historical or fictional data only. It has no live prices, no broker connection and no real orders.

## Our strategy and result

Every quarter, Rule 1 ranks today's S&P 500 stocks on past-year price growth and profit margin, and buys the best 20 in equal weights.

| Test period, Jan 2017 – Nov 2026, after costs | Return per year | Sharpe ratio | Largest drop |
|---|---:|---:|---:|
| Rule 1 | 17.3% | 0.79 | −28.1% |
| SPY, buy and hold | 14.4% | 0.79 | −23.9% |
| Equal weight, same stock list | 18.1% | 0.94 | −22.3% |

**We did not find an edge.** Rule 1 returned more than SPY, but it did not beat an equal-weight portfolio of the stocks it could choose from. Our list contains only today's index members, which gives any portfolio picked from it an advantage over SPY. A second version, ranked within sectors, did not meet the condition we had set, so we did not run it on the test period.

- [Final report](docs/final-report.md)
- [Strategy specification](docs/strategy-spec.md)
- Full result tables: [benchmark comparison](reports/strategy-lab/evaluation.md), [slippage and position sizing](reports/strategy-lab/risk_cost_layer.md)

## Run the app

You need Node.js 24 and Python 3. No API key or database is needed.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. To fill the app with sample records, go to Profil → Veri modu ve ayarlar → "Demo kaydını yükle". Records are kept only in your browser. For online deployment, see [DEPLOY.md](DEPLOY.md).

## Reproduce the results

```bash
npm run preprocess          # prepare the data
npm test                    # 261 automated tests
npm run report:strategy     # rebuild the result tables

pip install pandas numpy matplotlib
python3 analysis/replicate_backtest.py .   # separate Python version of the backtest
python3 analysis/risk_cost_layer.py .      # slippage and position sizing
python3 analysis/lookahead_check.py .      # later data does not change the selection
python3 analysis/report_figures.py .       # chart in the report
```

## Folders

| Folder | Content |
|---|---|
| `src/` | The app; the backtest engine is in `src/lib/backtest/` |
| `data/` | Course data used by the app and the backtest |
| `analysis/` | Python checks and the risk and cost analysis |
| `reports/strategy-lab/` | Result tables and monthly returns |
| `docs/` | Final report, strategy specification, [technical notes](docs/technical-notes.md) (Turkish) and earlier product documents |
| `architecture/`, `design/`, `simulation/` | Earlier planning, screen designs and trial calculations |

## Notes

- Most of the code was written with AI tools (Devin and Claude), following our instructions. The report explains how we checked it.
- Prices come from Yahoo Finance and company filings from SEC EDGAR, both through the course dataset. The data is for coursework only; we have not verified redistribution rights.
- This project does not give investment advice.
