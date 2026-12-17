"""Build only from the committed AD49F CSV snapshot; never uses the network."""
import csv
import json
import math
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data' / 'us-history'
TARGET = ROOT / 'src' / 'generated' / 'history'


def rows(name):
    with (SOURCE / name).open(encoding='utf-8-sig', newline='') as stream:
        yield from csv.DictReader(stream)


def main():
    TARGET.mkdir(parents=True, exist_ok=True)
    companies = list(rows('companies.csv'))
    data = {c['ticker']: {'ticker': c['ticker'], 'name': c['name'], 'sector': c['sector'], 'prices': [], 'annual': [], 'quarterly': [], 'news': [], 'splits': []} for c in companies}
    sessions = defaultdict(set)
    for r in rows('prices_daily.csv'):
        close, adjusted = float(r['close']), float(r['adj_close'])
        if r['ticker'] in data and close > 0 and adjusted > 0 and math.isfinite(close) and math.isfinite(adjusted):
            # Yahoo's OHLC and close share the split-adjusted basis; adj_close
            # additionally includes distributions and remains the return basis.
            ohl = [float(r[key]) for key in ('open', 'high', 'low')]
            if not all(math.isfinite(v) and v > 0 for v in ohl):
                raise ValueError('Invalid OHLC in committed snapshot')
            if not ohl[2] <= min(ohl[0], close) <= max(ohl[0], close) <= ohl[1]:
                raise ValueError('OHLC and close must share one price basis')
            data[r['ticker']]['prices'].append([r['date'], close, adjusted, *ohl])
            sessions[r['date']].add(r['ticker'])
    for filename, key in [('fundamentals_annual.csv', 'annual'), ('fundamentals_quarterly.csv', 'quarterly')]:
        for r in rows(filename):
            value = float(r['value'])
            if r['ticker'] in data and math.isfinite(value):
                data[r['ticker']][key].append([r['concept'], r['period_end'], r['filed'], value])
    for r in rows('splits.csv'):
        ratio = float(r['split_ratio'])
        if r['ticker'] in data and math.isfinite(ratio) and ratio > 0:
            # Yahoo's close is adjusted for these ratios. Some are spin-off
            # distributions, not share splits; access.ts tells them apart.
            data[r['ticker']]['splits'].append([r['date'], ratio])
    for r in rows('news_headlines.csv'):
        if r['ticker'] in data and r['url'].startswith(('https://', 'http://')):
            # Original editorial titles can contain recommendations or English copy.
            # The Turkish UI deliberately shows only publication date and source links.
            data[r['ticker']]['news'].append([r['published'], r['publisher'], r['url']])
    def save(filename, value):
        (TARGET / filename).write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':'), allow_nan=False), encoding='utf-8')
    for ticker, company in data.items():
        company['prices'].sort(key=lambda r: r[0])
        company['annual'].sort(key=lambda r: (r[1], r[2], r[0]))
        company['quarterly'].sort(key=lambda r: (r[1], r[2], r[0]))
        company['news'].sort(key=lambda r: r[0])
        company['splits'].sort(key=lambda r: r[0])
        save(ticker + '.json', company)
    save('manifest.json', {'tickers': sorted(data), 'sessions': sorted(d for d, tickers in sessions.items() if len(tickers) == len(data)), 'snapshotEnd': '2026-11-27'})
    print(f'{len(data)} hisse için yerel geçmiş veri hazırlandı.')


if __name__ == '__main__':
    main()
