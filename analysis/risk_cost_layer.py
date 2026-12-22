"""Risk and cost layer (Milestone 3): slippage and position sizing, DISCOVERY PERIOD ONLY.

Built on the independent engine in replicate_backtest.py. The choices below are single
round values set in this file, not the result of a search:

  slippage     5, 10 or 20 bp per side, added to the 10 bp commission
  sizing EW    equal weight (the rules as specified)
  sizing IV    inverse volatility: weight proportional to 1 / (12-month volatility), max 10% a stock
  sizing VT    equal weight scaled to a 12% a year volatility target, never above 100%
               (no leverage); the rest earns the 3-month T-bill

Volatility uses the 12 monthly returns that end at the signal month. Sizes change only at the
quarterly rebalance. No configuration here is run on 2017-2026: that period has already been seen
for Rule 1, and Rule 2 did not pass the go/no-go check.

Usage, from the repository root:  python3 analysis/risk_cost_layer.py .
Writes reports/strategy-lab/risk_cost_layer.md
"""
import numpy as np
import pandas as pd

from replicate_backtest import (
    MONTHS, P, RF, ROOT, SPY, TICKERS, discovery_start, metrics, ranked, relative, simulate,
)

COL = {t: j for j, t in enumerate(TICKERS)}
END = MONTHS.index("2016-12")
CASH, CAP, TARGET, N = "_CASH", 0.10, 0.12, 20


def history(tickers, k):
    """12 monthly returns ending at month index k (rows) for the given stocks (columns)."""
    cols = [COL[t] for t in tickers]
    return P[k - 11 : k + 1][:, cols] / P[k - 12 : k][:, cols] - 1


def capped(weights, cap=CAP):
    """Scale to 100% and move anything above the cap to the uncapped names."""
    w = weights / weights.sum()
    fixed = np.zeros(len(w), dtype=bool)
    while (w > cap + 1e-12).any():
        fixed |= w > cap
        w[fixed] = cap
        free = ~fixed
        w[free] = weights[free] / weights[free].sum() * (1 - cap * fixed.sum())
    return w


def target_weights(basket, k, sizing):
    if sizing == "EW":
        return {t: 1 / len(basket) for t in basket}
    past = history(basket, k)
    if not np.isfinite(past).all():
        raise RuntimeError(f"missing price history at {MONTHS[k]}")
    if sizing == "IV":
        return dict(zip(basket, capped(1 / past.std(axis=0, ddof=1))))
    vol = past.mean(axis=1).std(ddof=1) * np.sqrt(12)
    exposure = min(1.0, TARGET / vol)
    return {**{t: exposure / len(basket) for t in basket}, CASH: 1 - exposure}


def run(sector_neutral, sizing="EW", bps=10):
    """Same calendar, timing, cost formula and benchmarks as simulate(); only sizes differ."""
    start = discovery_start(sector_neutral)
    base = simulate(start, END, sector_neutral, bps=bps)
    held, net, turn, cash = {}, [], [], []
    for i in range(start, END + 1):
        turnover = 0.0
        if i == start or int(MONTHS[i][5:]) % 3 == 1:
            target = target_weights(ranked(i - 1, sector_neutral)[:N], i - 1, sizing)
            names = (set(held) | set(target)) - {CASH}  # moving to or from T-bills is free
            turnover = sum(abs(target.get(t, 0) - held.get(t, 0)) for t in names)
            held = target
        r = {t: RF[i] if t == CASH else P[i, COL[t]] / P[i - 1, COL[t]] - 1 for t in held}
        gross = sum(w * r[t] for t, w in held.items())
        net.append((1 - turnover * bps / 10000) * (1 + gross) - 1)
        turn.append(turnover)
        cash.append(held.get(CASH, 0.0))
        held = {t: w * (1 + r[t]) / (1 + gross) for t, w in held.items()}
    if sizing == "EW":
        assert np.abs(base["strategy"] - net).max() < 1e-12, "must equal the verified engine"
    out = base.assign(strategy=net, turnover=turn)
    return out, float(np.mean(cash))


def pct(x, d=2):
    return f"{x:.{d}%}".replace("-", "−")


def num(x):
    return f"{x:.2f}".replace("-", "−")


def row(label, df, cash=0.0):
    m, e, rel = metrics(df, "strategy"), metrics(df, "equalWeight"), relative(df)
    vol = df["strategy"].std(ddof=1) * np.sqrt(12)
    go = m["sharpe"] >= e["sharpe"] and rel["active_vs_equalWeight"] >= 0
    return (
        f"| {label} | {pct(m['cagr'])} | {pct(vol)} | {num(m['sharpe'])} | {pct(m['max_drawdown'])} | "
        f"{pct(df['turnover'].mean() * 12, 0)} | {pct(cash, 0)} | {num(e['sharpe'])} | "
        f"{pct(rel['active_vs_equalWeight'])} ({num(rel['t_vs_equalWeight'])}) | {'yes' if go else 'no'} |"
    )


HEAD = (
    "| Variant | CAGR | Volatility | Sharpe | Max drawdown | Turnover / yr | Avg. in T-bills | "
    "Benchmark Sharpe | Active vs equal weight / yr (t) | Passes go/no-go? |\n"
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |"
)

if __name__ == "__main__":
    assert np.allclose(capped(np.array([10.0] + [1.0] * 19)).max(), CAP)
    rules = [("Rule 1", False), ("Rule 2", True)]
    names = {"EW": "equal weight (as specified)", "IV": "inverse volatility", "VT": "12% volatility target"}
    sizing = [row(f"{r} · {names[s]}", *run(sn, s)) for r, sn in rules for s in names]
    slip = [
        row(f"{r} · 10 bp commission + {s} bp slippage", *run(sn, "EW", 10 + s))
        for r, sn in rules for s in (0, 5, 10, 20)
    ]
    text = "\n".join([
        "# Risk and cost layer · slippage and position sizing", "",
        "Discovery period only (2010-04 → 2016-12). Generated by `python3 analysis/risk_cost_layer.py .` "
        "on the independent Python engine. Not investment advice.", "",
        "**None of these variants was run on 2017–2026.** The parameters are single round values, not the result of a search.", "",
        "## Position sizing (10 bp per side)", "", HEAD, *sizing, "",
        "- **Inverse volatility:** weight ∝ 1 ÷ 12-month volatility, at most 10% in one stock.",
        "- **12% volatility target:** the equal-weight basket is scaled by min(1, 12% ÷ its own 12-month volatility); "
        "the rest earns the 3-month T-bill. No leverage.",
        "- Sizes change only at the quarterly rebalance. The benchmark stays the fully invested equal-weight portfolio.", "",
        "## Slippage (equal weight)", "", HEAD, *slip, "",
        "Slippage is a flat extra cost on every buy and sell, on top of the 10 bp commission, and it is charged to the "
        "equal-weight benchmark too. It does not grow with order size, so it is not a market-impact model.", "",
    ])
    (ROOT / "reports" / "strategy-lab" / "risk_cost_layer.md").write_text(text, encoding="utf-8")
    print(text)
