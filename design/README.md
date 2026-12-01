# Tasarım (V7 arayüz çalışması)

Canlı tuval: [V7 — Tasarım sistemi ve ana sayfa](https://claude.ai/artifact/6GnMFL3ZkKMsS65A6vkeXZ)

Bu klasördeki `.dc.html` dosyaları Claude tasarım tuvalinin kaynak dosyalarıdır (`canvas.json` yerleşim dizini). Düz bir tarayıcıda açıldığında tam görünmezler; görüntülemek için yukarıdaki tuvali kullanın.

## Aktif (onaylı) tasarımlar

| Dosya | İçerik | Durum |
|---|---|---|
| `AnaSayfa-v3.dc.html` | Ana sayfa, Midas referanslı görsel dil | Onaylandı |
| `HisseDetay.dc.html` | Hisse detay: pozisyon, ortalama maliyet, tarihli alım gerekçeleri, değerlendirme bağlantısı, Sanal al/sat | Son hâl |
| `HisseDetay-PozisyonYok.dc.html` | Aynı ekranın pozisyon olmayan durumu | Son hâl |

## Referans panoları

`Referans-Midas.dc.html` ve `Referans-Midas-Detay.dc.html`, tasarım sırasında incelenen Midas ekran görüntülerine bağlantı veren panolardır. **Ekran görüntülerinin kendisi bu repoda yok**; Midas'a aittirler ve yalnızca görsel dil referansı olarak kullanıldılar.

## Arşiv

| Dosya | Not |
|---|---|
| `Main.dc.html` | İlk deneme (v0.1) |
| `DesignSystem.dc.html` | İlk tasarım sistemi, sonra Midas referanslı dile geçildi |
| `AnaSayfa-v2.dc.html` | Ana sayfa v2 |

## Görsel dil özeti (v3)

- Saf beyaz arka plan, #EEEFF1 ince çizgili liste satırları, ana sayfada kart yok
- Vurgu rengi indigo #4B57E8 (yalnızca birincil buton, bağlantı ve aktif durum)
- Metin #111315 / #6B7178; yeşil #0F8C4F, kırmızı #D93036
- Inter, tabular rakamlar; 64px satırlar, 20px kenar boşluğu

Ekrandaki tüm şirket, fiyat ve portföy verileri **kurgusaldır** (ANDMK, BGZSW, KRDEN).
