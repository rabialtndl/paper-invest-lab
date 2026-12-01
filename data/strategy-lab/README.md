# Strateji Laboratuvarı verisi (aylık)

AD49F ders verisinden (`class_snapshot_2026-11-29`) türetilmiş, **kural tabanlı strateji testleri** için aylık veri. Uygulamadaki "Strateji Laboratuvarı" ve grubun kendi backtest'i için.

## Dosyalar

| Dosya | İçerik | Not |
|---|---|---|
| `monthly_adj_close.csv` | Ay sonu düzeltilmiş kapanış, 512 sütun (ticker), satırlar `YYYY-MM`, 2004-01 → 2026-11 | Temettü ve bölünme düzeltmeli. Hisse o tarihte işlem görmüyorsa boş. 2026-11 = 27 Kasım'a kadar |
| `spy_monthly.csv` | SPY ay sonu düzeltilmiş kapanış | **Benchmark** |
| `risk_free_monthly.csv` | 3 aylık ABD hazine faizi, yıllık %, ay sonu | Sharpe hesabında risksiz faiz (aylığa çevrilmeli: `(1 + r/100)^(1/12) − 1`) |
| `universe.csv` | ticker, name, sector (GICS) | |
| `fundamentals_annual.csv` | SEC EDGAR yıllık finansallar: ticker, concept, period_end, **filed**, value | Bir veri ancak `filed` tarihinden sonra kullanılabilir (gelecek veri sızıntısı yok) |

## Bilinmesi gereken yanlılıklar (strateji sonuçlarını şişirir)

| Yanlılık | Neden | Ders verisindeki ölçüm |
|---|---|---|
| **Survivorship / üyelik ileri bakışı** | Evren *bugünkü* S&P 500. Geçmişte endeksten çıkan veya batan şirketler yok; bugün endekste olanlar zaten "kazananlar" | Ders özetine göre şişme ~yılda 7 puan; çoğu üyelik ileri bakışından (~5,9 puan), daha azı batan şirketlerden (~1,1 puan) |
| **Aşırı uyum** | Çok parametre denemek, geçmişe en iyi uyanı seçmek | Ders demosu: eğitimde en iyi kombinasyon, test döneminde 32 içinde 29. oldu |
| **Maliyetler** | İşlem maliyeti ve devir hızı | Testlere eklenmeli |

Kaynak: Yahoo Finance (fiyatlar), SEC EDGAR (finansallar), ders veri paketi. Yalnızca ders ve prototip için; canlı veri değildir.
