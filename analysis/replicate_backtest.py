"""Independent re-implementation of the Strategy Lab backtest, written from the
method description in docs/technical-notes.md rather than by translating the TypeScript engine.

It rebuilds Rule 1 (momentum 12-1 + profitability, top 20, quarterly, 10 bp) and Rule 2
(the same rule ranked within GICS sectors) from the raw CSVs in data/strategy-lab/,
compares every monthly return with the committed reports, and prints the statistics
used in reports/strategy-lab/evaluation.md.

Usage, from the repository root:
    python3 analysis/replicate_backtest.py .
    python3 analysis/replicate_backtest.py . --holdings KKR HOOD   # also print past holdings
Needs: pandas, numpy. Exit code 1 if any monthly value differs by more than 1e-12.
"""
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
D = ROOT / "data" / "strategy-lab"
TOLERANCE = 1e-12

prices = pd.read_csv(D / "monthly_adj_close.csv", index_col="date")
universe = pd.read_csv(D / "universe.csv").set_index("ticker")
TICKERS = sorted(universe.index)
SECTOR = universe["sector"].to_dict()
prices = prices[TICKERS]
MONTHS = prices.index.tolist()
P = prices.to_numpy(dtype=float)  # months x tickers, NaN when not trading
SPY = pd.read_csv(D / "spy_monthly.csv", index_col="date")["SPY"].reindex(MONTHS).to_numpy()
RF_ANNUAL = pd.read_csv(D / "risk_free_monthly.csv", index_col="date")["rf_3m_annual_pct"].reindex(MONTHS)
RF = ((1 + RF_ANNUAL / 100) ** (1 / 12) - 1).to_numpy()

funds = pd.read_csv(D / "fundamentals_annual.csv")
funds = funds[funds["ticker"].isin(TICKERS) & funds["concept"].isin(["net_income", "revenue"])]
FACTS = {
    key: g[["period_end", "filed", "value"]].to_numpy()
    for key, g in funds.groupby(["ticker", "concept"])
}


def latest(ticker, concept, month):
    """Most recent annual fact that ended by `month` and was filed in an earlier month."""
    best = None
    for period, filed, value in FACTS.get((ticker, concept), []):
        if period[:7] > month or filed[:7] >= month or not np.isfinite(value):
            continue
        if best is None or period > best[0] or (period == best[0] and filed > best[1]):
            best = (period, filed, value)
    return best


_signals = {}


def signals_at(k):
    """Momentum 12-1 and profitability at month-end index k (NaN where not computable)."""
    if k not in _signals:
        month, rows = MONTHS[k], {}
        for j, t in enumerate(TICKERS):
            if not P[k, j] > 0:
                continue
            mom = P[k - 1, j] / P[k - 12, j] - 1 if k >= 12 and P[k - 1, j] > 0 and P[k - 12, j] > 0 else np.nan
            ni, rev = latest(t, "net_income", month), latest(t, "revenue", month)
            prof = ni[2] / rev[2] if ni is not None and rev is not None and ni[0] == rev[0] and rev[2] > 0 else np.nan
            rows[t] = (mom, prof)
        _signals[k] = pd.DataFrame.from_dict(rows, orient="index", columns=["momentum", "profitability"])
    return _signals[k]


_cache = {}


def ranked(k, sector_neutral, signals=("momentum", "profitability")):
    key = (k, sector_neutral, signals)
    if key not in _cache:
        tab = signals_at(k)[list(signals)].dropna()
        if tab.empty:
            _cache[key] = []
            return []
        if sector_neutral:
            groups = tab.groupby(tab.index.map(SECTOR))
            pct = pd.concat(
                [(g.rank(ascending=False, method="average") - 1 + 0.5) / len(g) for _, g in groups]
            )
            score = pct.mean(axis=1).round(12)
        else:
            score = tab.rank(ascending=False, method="average").mean(axis=1)
        order = pd.DataFrame({"score": score, "ticker": score.index}).sort_values(["score", "ticker"])
        _cache[key] = order["ticker"].tolist()
    return _cache[key]


def step(previous, target, returns, bps):
    weights = target if target is not None else previous
    turnover = (
        sum(abs(target.get(t, 0) - previous.get(t, 0)) for t in set(previous) | set(target))
        if target is not None
        else 0.0
    )
    gross = sum(w * returns[t] for t, w in weights.items())
    drifted = {t: w * (1 + returns[t]) / (1 + gross) for t, w in weights.items()}
    return gross, (1 - turnover * bps / 10000) * (1 + gross) - 1, turnover, drifted


def simulate(start, end, sector_neutral, top_n=20, bps=10, signals=("momentum", "profitability"), log=None):
    rule, bench, rows = {}, {}, []
    for i in range(start, end + 1):
        candidates = ranked(i - 1, sector_neutral, signals)
        rebalance = i == start or int(MONTHS[i][5:]) % 3 == 1
        target = {t: 1 / top_n for t in candidates[:top_n]} if rebalance else None
        bench_target = {t: 1 / len(candidates) for t in candidates} if rebalance else None
        r = P[i] / P[i - 1] - 1
        returns = {t: r[j] for j, t in enumerate(TICKERS) if P[i - 1, j] > 0 and P[i, j] > 0}
        if log is not None:  # weight × return per held stock, for the --holdings view
            for t, w in (target if target is not None else rule).items():
                log.append((MONTHS[i], t, w * returns[t]))
        gross, net, turnover, rule = step(rule, target, returns, bps)
        bgross, bnet, _, bench = step(bench, bench_target, returns, bps)
        spy_gross = SPY[i] / SPY[i - 1] - 1
        rows.append(
            dict(
                month=MONTHS[i],
                strategy=net,
                strategyGross=gross,
                equalWeight=bnet,
                equalWeightGross=bgross,
                spy=(1 - (bps / 10000 if i == start else 0)) * (1 + spy_gross) - 1,
                spyGross=spy_gross,
                turnover=turnover,
                eligible=len(candidates),
                rf=RF[i],
            )
        )
    return pd.DataFrame(rows)


def discovery_start(sector_neutral, top_n=20, signals=("momentum", "profitability")):
    for i in range(1, MONTHS.index("2016-12") + 1):
        if MONTHS[i] >= "2005-01" and len(ranked(i - 1, sector_neutral, signals)) >= top_n + 10:
            return i
    raise RuntimeError("no discovery start")


def metrics(df, col):
    r, ex = df[col].to_numpy(), df[col].to_numpy() - df["rf"].to_numpy()
    wealth = np.cumprod(1 + r)
    peak = np.maximum.accumulate(np.concatenate([[1.0], wealth]))[1:]
    return dict(
        cagr=wealth[-1] ** (12 / len(r)) - 1,
        sharpe=ex.mean() / ex.std(ddof=1) * np.sqrt(12),
        max_drawdown=(wealth / peak - 1).min(),
    )


def relative(df):
    rf = df["rf"].to_numpy()
    y, x = df["strategy"].to_numpy() - rf, df["spy"].to_numpy() - rf
    X = np.column_stack([np.ones_like(x), x])
    (alpha, beta), *_ = np.linalg.lstsq(X, y, rcond=None)
    resid = y - X @ np.array([alpha, beta])
    se = np.sqrt(resid @ resid / (len(y) - 2) * np.linalg.inv(X.T @ X)[0, 0])
    out = dict(alpha_annual=alpha * 12, alpha_t=alpha / se, beta=beta)
    for name in ["equalWeight", "spy"]:
        d = df["strategy"].to_numpy() - df[name].to_numpy()
        out[f"active_vs_{name}"] = d.mean() * 12
        out[f"t_vs_{name}"] = d.mean() / (d.std(ddof=1) / np.sqrt(len(d)))
    return out


def compare(mine, committed_csv):
    theirs = pd.read_csv(committed_csv)
    ok = mine["month"].tolist() == theirs["month"].tolist()
    worst = 0.0
    for col in ["strategy", "strategyGross", "equalWeight", "equalWeightGross", "spy", "spyGross", "turnover", "eligible"]:
        worst = max(worst, float(np.max(np.abs(mine[col].to_numpy() - theirs[col].to_numpy()))))
    print(f"  {committed_csv.name}: months identical = {ok}, largest difference = {worst:.2e}")
    return ok and worst <= TOLERANCE


def report(name, df):
    m = {k: metrics(df, k) for k in ["strategy", "spy", "equalWeight"]}
    rel = relative(df)
    print(
        f"  {name}: {df['month'].iloc[0]} -> {df['month'].iloc[-1]} | "
        f"CAGR rule {m['strategy']['cagr']:.4%}, SPY {m['spy']['cagr']:.4%}, EW {m['equalWeight']['cagr']:.4%} | "
        f"Sharpe {m['strategy']['sharpe']:.3f} / {m['spy']['sharpe']:.3f} / {m['equalWeight']['sharpe']:.3f}"
    )
    print(
        f"    vs EW {rel['active_vs_equalWeight']:+.2%}/yr (t {rel['t_vs_equalWeight']:.2f}); "
        f"vs SPY {rel['active_vs_spy']:+.2%}/yr (t {rel['t_vs_spy']:.2f}); "
        f"CAPM alpha {rel['alpha_annual']:+.2%}/yr (t {rel['alpha_t']:.2f}), beta {rel['beta']:.2f}"
    )


if __name__ == "__main__":
    reports = ROOT / "reports" / "strategy-lab"
    test = (MONTHS.index("2017-01"), MONTHS.index("2026-11"))
    rule1 = pd.concat(
        [
            simulate(discovery_start(False), MONTHS.index("2016-12"), False).assign(period="discovery"),
            simulate(*test, False).assign(period="test"),
        ],
        ignore_index=True,
    )
    rule2 = simulate(discovery_start(True), MONTHS.index("2016-12"), True).assign(period="discovery")

    print("Monthly returns vs committed reports:")
    passed = compare(rule1, reports / "monthly_returns.csv")
    rule2_csv = pd.read_csv(reports / "monthly_returns_rule2.csv")
    if (rule2_csv["period"] == "test").any():
        rule2 = pd.concat([rule2, simulate(*test, True).assign(period="test")], ignore_index=True)
    passed = compare(rule2, reports / "monthly_returns_rule2.csv") and passed

    print("Statistics (compare with reports/strategy-lab/evaluation.md):")
    report("Rule 1 discovery", rule1[rule1["period"] == "discovery"])
    report("Rule 1 test", rule1[rule1["period"] == "test"])
    report("Rule 2 discovery", rule2[rule2["period"] == "discovery"])
    if (rule2["period"] == "test").any():
        report("Rule 2 test", rule2[rule2["period"] == "test"])
    cors = [
        tab["momentum"].rank().corr(tab["profitability"].rank())
        for k in range(MONTHS.index("2010-03"), MONTHS.index("2026-10") + 1)
        if len(tab := signals_at(k).dropna()) > 30
    ]
    print(f"Momentum vs profitability, mean monthly rank correlation 2010-2026: {np.mean(cors):.3f}")

    if "--holdings" in sys.argv:
        # Past holdings, only to study the survivorship bias (the app never shows picks).
        for label, signals in [("Rule 1", ("momentum", "profitability")), ("Momentum only (diagnostic)", ("momentum",))]:
            log = []
            df = simulate(*test, False, signals=signals, log=log)
            held = pd.DataFrame(log, columns=["month", "ticker", "contribution"])
            top = held.groupby("ticker").agg(
                contribution=("contribution", "sum"),
                months=("month", "count"),
                first=("month", "min"),
                last=("month", "max"),
            )
            print(f"{label}, test period: CAGR {metrics(df, 'strategy')['cagr']:.2%}; top contributors (sum of weight × monthly return):")
            print(top.sort_values("contribution", ascending=False).head(15).round(3).to_string())
            for t in sys.argv[sys.argv.index("--holdings") + 1:]:
                if t in top.index:
                    print(f"  {t} held in: {' '.join(held.loc[held['ticker'] == t, 'month'])}")

    print("PASS" if passed else "FAIL")
    sys.exit(0 if passed else 1)
