"""English figures for docs/final-report.md, drawn from the committed monthly returns.
Usage, from the repository root:  python3 analysis/report_figures.py .   (needs pandas, matplotlib)"""
import sys
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
OUT = ROOT / "docs" / "figures"
d = pd.read_csv(ROOT / "reports/strategy-lab/monthly_returns.csv")
S = [("equalWeight", "Equal weight", "#141B4D"), ("strategy", "Rule 1", "#4F35D2"), ("spy", "SPY", "#8A8FA3")]
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 11})
fig, axes = plt.subplots(1, 2, figsize=(9.6, 4.2), gridspec_kw={"width_ratios": [1, 1.35]})
for ax, (p, title) in zip(axes, [("discovery", "Discovery, 2010–2016"), ("test", "Test, 2017–2026")]):
    x = d[d["period"] == p]
    t = pd.to_datetime(x["month"]) + pd.offsets.MonthEnd(0)
    t = pd.concat([pd.Series([t.iloc[0] - pd.offsets.MonthEnd(1)]), t])
    ends = []
    for col, name, c in S:
        y = np.concatenate([[1], np.cumprod(1 + x[col])])
        ax.plot(t, y, color=c, lw=2.4 if col == "strategy" else 1.8)
        ends.append([y[-1], name, c])
    ends.sort()
    lo = ax.get_ylim()[1] * 0.055
    pos = ends[0][0]
    for i, (v, name, c) in enumerate(ends):
        pos = v if i == 0 else max(v, pos + lo)
        ax.annotate(f"{name} ${v:.1f}", (t.iloc[-1], pos), xytext=(6, 0), textcoords="offset points", color=c, va="center", fontsize=10, fontweight="bold", annotation_clip=False)
    ax.set_title(title, loc="left", fontweight="bold", fontsize=12)
    ax.set_ylim(0); ax.grid(axis="y", color="#E6E7EE"); ax.set_axisbelow(True)
    ax.yaxis.set_major_formatter(lambda v, _: f"${v:g}")
    for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
    ax.tick_params(length=0)
    ax.xaxis.set_major_locator(mdates.YearLocator(2)); ax.xaxis.set_major_formatter(mdates.DateFormatter("%Y"))
fig.tight_layout(rect=(0, 0, 0.99, 1), w_pad=2)
fig.savefig(OUT / "equity.png", dpi=170)
