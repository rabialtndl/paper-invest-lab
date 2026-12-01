"""Offline, deterministic Strategy Lab data; never fabricate missing observations."""
import csv
import hashlib
import json
import math
import secrets
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data' / 'strategy-lab'
TARGET = ROOT / 'src' / 'generated' / 'strategy-lab'
CONCEPTS = {'net_income', 'revenue', 'long_term_debt', 'equity'}


def rows(name):
    with (SOURCE / name).open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def main():
    TARGET.mkdir(parents=True, exist_ok=True)
    universe = rows('universe.csv')
    price_rows = rows('monthly_adj_close.csv')
    months = [r['date'] for r in price_rows]
    assert months == sorted(set(months))
    stocks = {}
    for u in universe:
        ticker = u['ticker']
        prices = [float(r[ticker]) if r[ticker] else None for r in price_rows]
        first = next(i for i, p in enumerate(prices) if p is not None)
        assert all(p is not None and p > 0 and math.isfinite(p) for p in prices[first:]), ticker
        assert ticker not in stocks
        stocks[ticker] = {**u, 'prices': prices, 'funds': {}}
    for r in rows('fundamentals_annual.csv'):
        if r['ticker'] in stocks and r['concept'] in CONCEPTS:
            value = float(r['value'])
            if math.isfinite(value):
                stocks[r['ticker']]['funds'].setdefault(r['concept'], []).append([r['period_end'], r['filed'], value])
    for stock in stocks.values():
        for records in stock['funds'].values():
            records.sort(key=lambda r: (r[0], r[1]))
    spy_rows, rf_rows = rows('spy_monthly.csv'), rows('risk_free_monthly.csv')
    assert [r['date'] for r in spy_rows] == months == [r['date'] for r in rf_rows]
    data = {'months': months, 'stocks': list(stocks.values()),
            'spy': [float(r['SPY']) for r in spy_rows],
            'riskFreeAnnualPct': [float(r['rf_3m_annual_pct']) for r in rf_rows]}
    for key in ('spy', 'riskFreeAnnualPct'):
        assert all(math.isfinite(v) for v in data[key])
    encoded = json.dumps(data, ensure_ascii=False, separators=(',', ':'), allow_nan=False)
    version = hashlib.sha256(encoded.encode()).hexdigest()[:16]
    (TARGET / 'data.json').write_text(encoded, encoding='utf-8')
    (TARGET / 'version.json').write_text(json.dumps(version), encoding='utf-8')
    # A local server-only seal, not authentication. Reuse across builds on this installation.
    # Never emitted to the browser, returned by the API, printed, or committed.
    key_file = TARGET / 'lock-key'
    if not key_file.exists():
        key_file.write_text(secrets.token_hex(32), encoding='utf-8')
        key_file.chmod(0o600)
    print(f'Strateji Laboratuvarı: {len(stocks)} hisse, {len(months)} ay, sürüm {version}.')


if __name__ == '__main__':
    main()
