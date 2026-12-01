# Simülasyon scriptleri

Tüm veriler **kurgusaldır**; gerçek piyasa verisi kullanılmaz.

| Klasör | Ne için |
|---|---|
| `v3-replay/` | V3 oyun tasarımı için kurgusal fiyat serileri (5 kurgusal hisse, 10 gün) |
| `v6.2-dry-run/` | V6.2 pilot kuru provası: 4 kurgusal katılımcı, 3 kurgusal hisse (FK… kodlu), 5 gün; portföy ve maliyet hesaplarının cevap anahtarı |

Çalıştırma: `python3 sim2.py` (v6.2 için `rows.py`, `sim2.py` ile aynı klasörde çalışır). `v3-replay` scriptleri `numpy` gerektirir.

Bunlar ürün kodu değildir; doküman ve cevap anahtarı üretmek için yazılmış tek seferlik hesap scriptleridir.
