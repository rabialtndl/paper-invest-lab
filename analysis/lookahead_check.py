"""Look-ahead check: replace everything after a signal month with false numbers and confirm that
the 20 selected stocks stay the same. Selection only; no returns are calculated.
Usage, from the repository root:  python3 analysis/lookahead_check.py ."""
import numpy as np

import replicate_backtest as engine

MONTH, N = "2019-12", 20
k = engine.MONTHS.index(MONTH)
before = {rule: engine.ranked(k, rule)[:N] for rule in (False, True)}

engine._signals.clear()
engine._cache.clear()
engine.P[k + 1 :] = np.random.default_rng(0).random(engine.P[k + 1 :].shape) * 1000
engine.FACTS = {
    key: np.array([r if r[1][:7] < MONTH else [r[0], r[1], r[2] * -50] for r in rows], dtype=object)
    for key, rows in engine.FACTS.items()
}
for rule, name in ((False, "Rule 1"), (True, "Rule 2")):
    assert engine.ranked(k, rule)[:N] == before[rule], f"{name} used later data"
    print(f"{name}: selection at {MONTH} unchanged")
