# Gerçek geçmiş veri (ABD) — prototip alt kümesi

AD49F ders veri kopyasından (`class_snapshot_2026-11-29`) seçilmiş küçük bir alt küme. Prototipteki **"Gerçek geçmiş veriyle dene"** modu için.

> **Uyarılar**
> - Bu veri **anlık değildir**; 27 Kasım 2026'da duran bir kopyadır. Arayüzde "canlı" gibi gösterilmez.
> - **Yalnızca ders ve prototip içindir.** Fiyatlar Yahoo Finance kaynaklı; gerçek ürün için lisanslı bir kaynak gerekir.
> - **Hayatta kalan şirket yanılgısı:** yalnızca bugünkü S&P 500 üyeleri var.
> - Bu klasördeki veri, uygulamadaki **kurgusal** veriyle (ANDMK, BGZSW, KRDEN) aynı ekranda karıştırılmaz.

## Kapsam

- 40 tanınmış ABD hissesi, farklı sektörlerden (`companies.csv`)
- Günlük fiyatlar: 2015-01-02 → 2026-11-27

## Dosyalar

| Dosya | Sütunlar | Not |
|---|---|---|
| `companies.csv` | ticker, name, sector | GICS sektörü |
| `prices_daily.csv` | date, ticker, open, high, low, close, adj_close, volume | `close` bölünmeye göre düzeltilmiş; getiriler **`adj_close`** ile hesaplanır |
| `fundamentals_annual.csv` | ticker, concept, period_end, filed, value | SEC EDGAR, yıllık; `filed` = kamuya açıklandığı tarih (geleceği sızdırmamak için bu tarih kullanılmalı) |
| `fundamentals_quarterly.csv` | aynı | çeyreklik |
| `dividends.csv` | ticker, date, dividend | |
| `splits.csv` | ticker, date, split_ratio | Yahoo Finance bölünme kayıtları. Bazı oranlar spin-off düzeltmesidir (ör. GE 2023, 2024) |
| `news_headlines.csv` | ticker, published, title, publisher, url | 04.08.2026 → 27.09.2026 arası başlıklar |

`concept` değerleri: revenue, net_income, gross_profit, long_term_debt, liabilities, equity, assets, eps_diluted, shares, op_cash_flow, dividends_paid

## Bilinçli olarak dahil edilmeyenler

Analist hedef fiyatları ve tavsiyeleri, insider işlemleri, ünlü yatırımcı portföyleri ve Stocktwits duygu verisi alınmadı. Bunlar al/sat sinyali gibi algılanabilir ve ürünün kapsamı dışındadır.
