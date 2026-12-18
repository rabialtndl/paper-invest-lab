# v9 · Veri kaynakları ve mimari

Durum: **geliştirmede** (`feature/v9-learning-platform` dalı). Bu belge v9 öğrenme platformunun hangi veriyi nereden aldığını, hangi tarihleri kapsadığını ve kodun nasıl katmanlandığını anlatır.

> Belgedeki tarih ve sayılar `src/lib/data-coverage.ts` dosyasından gelir. `src/lib/data-coverage.test.ts` bunları CSV dosyalarından yeniden hesaplar ve bu belgede geçtiklerini kontrol eder. Bir sayı değişirse test kırılır.

---

## 1. Üç veri modu

| Mod | Ne gösterir | Tarih aralığı | Son veri | Canlı mı |
|---|---|---|---|---|
| **Kurgusal senaryo** | 3 uydurma şirket (ANDMK, BGZSW, KRDEN) | 05.01.2026 → 14.09.2026 (senaryo takvimi) | Senaryonun son günü | Hayır, tamamen kurgu |
| **Gerçek geçmiş veri** | 40 ABD hissesi, günlük | 02.01.2015 → 27.11.2026 | **27.11.2026** | Hayır, sabit kopya |
| **Strateji laboratuvarı** | Bugünkü 503 S&P 500 hissesi, aylık | 01.2004 → 11.2026 (275 ay) | **27.11.2026** (11.2026 kısmi ay) | Hayır, sabit kopya |

Veri kopyası: `class_snapshot_2026-11-29` (AD49F ders veri paketi). Uygulama internetten fiyat çekmez. Gerçek veri kullanılan her ekranda "son veri 27.11.2026 · canlı değil" etiketi görünür.

---

## 2. Dosya dosya veri kaynakları

### Gerçek geçmiş veri (`data/us-history/`)

| Dosya | Kaynak | Kapsam | Uygulamada nerede |
|---|---|---|---|
| `prices_daily.csv` | Yahoo Finance | 40 hisse, 02.01.2015 → 27.11.2026, 119.634 satır | Fiyat, grafik, portföy değeri |
| `fundamentals_annual.csv`, `fundamentals_quarterly.csv` | SEC EDGAR | Açıklanma (`filed`) 24.01.2013 → 25.11.2026 | Satış büyümesi, marj, borç/özkaynak, F/K |
| `splits.csv` | Yahoo Finance | 202 satır (ticker, date, split_ratio). Bazı oranlar spin-off düzeltmesidir | F/K oranında hisse başına kârı fiyatla aynı bölünme bazına çevirmek |
| `dividends.csv` | Yahoo Finance | 5.568 satır | Doğrudan kullanılmıyor (temettü `adj_close` içinde) |
| `news_headlines.csv` | Haber kaynakları (104 yayıncı) | 04.08.2026 → 27.09.2026, 2.375 başlık | Yalnızca tarih, yayıncı ve bağlantı. Başlık metni gösterilmez |
| `companies.csv` | Ders paketi | 40 şirket, GICS sektörü | Şirket adı ve sektör |

Fiyat sütunları üzerine iki not:

| Sütun | Neye göre düzeltilmiş | Ne için kullanılır |
|---|---|---|
| `close` | Bölünmeye göre (temettüye göre değil) | Ekranda görünen fiyat, işlem fiyatı, F/K |
| `adj_close` | Bölünme ve temettüye göre | Getiri ve karşılaştırma hesapları |

Ortak işlem günleri 06.07.2015'te başlar (PYPL o ay işlem görmeye başladı). Simülasyon başlangıcı 04.01.2016 ile 28.11.2025 arasında seçilebilir, böylece her başlangıçta en az bir yıllık geçmiş grafik ve bir yıllık ileri tarih vardır.

### Strateji laboratuvarı (`data/strategy-lab/`)

| Dosya | Kaynak | Kapsam | Uygulamada nerede |
|---|---|---|---|
| `monthly_adj_close.csv` | Yahoo Finance | 503 hisse, 01.2004 → 11.2026, ay sonu düzeltilmiş kapanış | Momentum, oynaklık, portföy getirisi |
| `spy_monthly.csv` | Yahoo Finance | SPY, aynı 275 ay | Karşılaştırma ölçütü (S&P 500 fonu) |
| `risk_free_monthly.csv` | Ders paketi (3 aylık ABD hazine faizi, yıllık %) | Aynı 275 ay | Sharpe oranındaki risksiz getiri. Ders paketi faizin hangi kurumdan alındığını yazmıyor |
| `fundamentals_annual.csv` | SEC EDGAR | Açıklanma 15.04.2009 → 25.11.2026 | Kârlılık, düşük borçluluk, ROE |
| `universe.csv` | Ders paketi | 503 hisse, GICS sektörü | Evren ve sektör filtresi |

---

## 3. Karşılaştırma ölçütleri (karıştırılmaması gerekenler)

| Nerede | Ölçüt | Tam adı ekranda | Ne değildir |
|---|---|---|---|
| Strateji laboratuvarı | **SPY** | "SPY (S&P 500 fonu)" | Bizim evrenimiz değil, piyasanın kendisi |
| Strateji laboratuvarı | **Eşit ağırlık · 503 hisse** | "Eşit ağırlık · bugünkü 503 S&P 500 hissesi" | SPY değil. Aynı yanlı evrenden hesaplandığı için kuralın gerçekten bir şey seçip seçmediğini gösterir |
| Gerçek veri portföyü | **40 hisse eşit ağırlık** | "40 hisselik eşit ağırlıklı karşılaştırma · SPY değil" | SPY değil, S&P 500 değil |
| Kurgusal mod | 3 kurgusal şirket | "Kurgusal karşılaştırma" | Gerçek bir endeks değil |

**Hayatta kalanlar yanlılığı:** Laboratuvar evreni de 40 hisselik liste de *bugün* endekste olan şirketlerden oluşur. Geçmişte batan veya endeksten çıkan şirketler yoktur. Ders özetine göre bu, yıllık getiriyi yaklaşık 7 puan şişirir. Bu uyarı test sonucunun, kurallı yorumun ve karar değerlendirmesinin yanında görünür.

---

## 4. Geleceğe bakmama önlemleri

| Yer | Kural |
|---|---|
| Gerçek veri finansalları | Bir değer yalnızca `filed` (açıklanma) tarihi simülasyon tarihinden önce veya o gündeyse kullanılır |
| Haberler | Yayın zamanı simülasyon gününün sonundan önce olmalı |
| Laboratuvar finansalları | Açıklanma ayı, sinyalin hesaplandığı aydan önce olmalı |
| Laboratuvar sıralaması | t ayının portföyü t−1 ayının verisiyle seçilir |
| Laboratuvar testi | Test dönemi (01.2017 → 11.2026) yalnızca kilitli ve mühürlü kuralla çalışır |

---

## 5. Bilinen sınırlar ve kararlar

| Konu | Durum | Neden |
|---|---|---|
| **Value (ucuzluk) stratejisi** | Kapsam dışı. Ekranda seçilemeyen "veri gerekiyor" satırı olarak görünür (`PLANNED_SIGNALS`) | Yalnızca düzeltilmiş fiyat var. Düzeltilmemiş fiyat ve tarihsel hisse sayısı olmadan F/K veya PD/DD geçmişte doğru hesaplanamaz; temettü ödeyen ve bölünen hisseler sahte biçimde ucuz görünür. Sinyal yapısı, veri gelince yeni bir sinyal eklenebilecek şekilde açık bırakıldı |
| **F/K ve bölünmeler** | Düzeltildi (aşama 4) | Ekrandaki fiyat bugünkü bölünme bazında. Hisse başına kâr, açıklandığı günden bu yana yapılan gerçek bölünmelere (oran ≥ 1,5 ya da ≤ 0,67) bölünerek aynı baza getirilir. Spin-off düzeltmeleri (GE 2019, 2023, 2024; MRK 2021; PFE 2020; T 2022) bölünme sayılmaz. Açıklama ile simülasyon günü arasında spin-off varsa oran "Hesaplanamadı (spin-off)" görünür. Bu, 2016 sonrası hisse-günlerin yaklaşık %1,4'ü. Kod: `src/lib/history/split-basis.ts` |
| **Hayatta kalanlar yanlılığı** | Düzeltilemiyor, gösteriliyor | Ders verisinde geçmiş endeks üyeliği yok |
| **Haber başlıkları** | Metin gösterilmiyor | Başlıklar İngilizce ve bazıları tavsiye içeriyor. Tarih, yayıncı ve bağlantı yeterli |
| **Canlı veri ve gerçek işlem** | Yok | Ders prototipi. Gerçek ürün için lisanslı veri kaynağı gerekir |

---

## 5b. Stratejiler ekranı (aşama 5)

| Konu | Karar |
|---|---|
| Hangi modda açılır | İki modda da. Laboratuvar her zaman gerçek aylık veriyi (503 hisse) kullanır; kurgusal şirketler test edilmez. Kayıtlar tek defterde |
| Portföy etkisi | Yok. Strateji testi portföy kaydını ve simülasyon gününü değiştirmez (tarayıcı testinde kayıt karşılaştırıldı) |
| Sinyaller | Momentum 12–1, Düşük oynaklık, Kârlılık, **ROE (yeni)**, Düşük borçluluk. Value: veri gerekiyor |
| Hazır kurallar | Momentum · Quality (Kârlılık + Düşük borçluluk) · Momentum + Kârlılık (grubun örneği, test dönemi yıllık %17,34; SPY %14,38) |
| Fikirden kurala | `src/lib/explain/idea-to-rule.ts`: sabit sözlükle anahtar kelime eşleştirmesi. "Kurallı açıklama · AI değil" etiketi. Öneri ancak "Bu kuralı kullan" ile uygulanır |
| Karşılaştırma adları | "SPY (S&P 500 fonu)" ve "Eşit ağırlık · bugünkü 503 S&P 500 hissesi" (sektör seçilirse sektör adıyla) |
| Hayatta kalanlar uyarısı | Sonuç tablosunun hemen altında ve Ana Sayfa'daki test özetinde |

Value eklemek için: `Signal` türüne id, `SIGNALS` listesine tanım, `engine.ts` `signalValue` içine hesap, ön işleme betiğine düzeltilmemiş fiyat ve hisse sayısı verisi.

## 5c. Öğren (aşama 6)

12 konu, 5 başlık. Her konu beş adımlıdır ve adımlar sırayla açılır.

| Adım | Kullanıcı ne yapar | Kayıt |
|---|---|---|
| Anlatım | 2–4 kısa kartı okur, onaylar | tarih |
| Örnek | Türü etiketli örneği inceler: **gerçek** (ders veri kopyası, kaynağıyla), **kurgusal** (uydurma rakamlar) | tarih |
| Mini egzersiz | Seçer, sınıflandırır, sayı yazar ya da sıralar; doğru/yanlış ve çözüm görür | doğru mu, deneme sayısı |
| Kısa test | 3 soru; her cevabın açıklaması; geçmek için en az 2 doğru | en iyi sonuç, deneme sayısı |
| Uygulamaya dön | Kontrol maddesi kaydeder ya da ilgili ekrana gider | tarih |

| Başlık | Konular | Örnek türü |
|---|---|---|
| Karar disiplini | Kaynak · Vade ve sınır · Çıkış koşulunu takip | kurgusal |
| Analiz | Temel oranlar (F/K, marj, borç) | gerçek (AAPL 01.02.2023) |
| Strateji | Momentum · Quality (Value neden yok) · Fikirden kurala | gerçek (laboratuvar motoru) |
| Test ve performans | Sharpe ve düşüş · Maliyet ve devir · Yanlılıklar | gerçek (laboratuvar motoru) |
| Risk | Pozisyon payı · Çeşitlendirme | kurgusal · gerçek (469 hisse) |

- İlerleme `paper-invest-lab:learning:v1` anahtarında, iki modda ortak. Yüzde = tamamlanan konu ÷ 12.
- v9 öncesinde tamamlanan 3 ders (iki modun kaydından okunur) "v9 öncesi tamamlandı" olarak korunur ve sayılır.
- Gerçek örneklerdeki her rakam `src/lib/learning/topics-real.test.ts` içinde veriden ya da motordan yeniden hesaplanır.
- `topics.test.ts` içerikte kazanç vaadi ve "al" tavsiyesi dili olmadığını denetler.

## 6. Kod katmanları

```mermaid
flowchart TD
  CSV[data/*.csv<br/>ders veri kopyası] --> PRE[scripts/preprocess_*.py<br/>derleme anında]
  PRE --> GEN[src/generated<br/>git'e girmez]
  GEN --> API[src/app/api/*<br/>sunucu: geçmiş, kurgu, laboratuvar]
  API --> STORE[src/lib/store.tsx<br/>tarayıcı durumu]
  STORE --> UI[src/features/*<br/>ekranlar]
  RULES[src/lib/explain<br/>kurallı açıklamalar] --> UI
  LEARN[src/lib/learning<br/>12 konu ve ilerleme] --> UI
  COV[src/lib/data-coverage.ts<br/>tarih etiketleri] --> UI
```

| Katman | Görev | Not |
|---|---|---|
| Ön işleme | CSV → JSON | İnternet kullanmaz |
| Sunucu API | Tarihe kadar görünür veriyi verir; laboratuvar kuralını mühürler | `STRATEGY_LAB_SECRET` yalnızca sunucuda |
| Tarayıcı durumu | Portföy, kararlar, ilerleme | Veritabanı yok; tarayıcının yerel kaydı |
| Kurallı açıklama | Hesaplanan rakamlardan hazır cümleler | Ücretli API, anahtar veya ağ çağrısı yok |

### Kayıtlar (tarayıcıda)

| Anahtar | İçerik |
|---|---|
| `paper-invest-lab:v1:fictional:scenario-1` | Kurgusal mod portföyü ve kararlar |
| `paper-invest-lab:v1:history` | Gerçek veri modu portföyü ve kararlar |
| `paper-invest-lab:strategy-lab:v1` | Laboratuvar kuralları ve test sonuçları |
| `paper-invest-lab:learning:v1` | Konu ilerlemesi ve test cevapları (iki modda ortak) |

"Kullanıcı bazında" kayıt bu tarayıcıdaki yerel profil anlamına gelir. Hesap sistemi yoktur.

---

## 7. Kurallı açıklama ve gerçek AI sınırı

| | Kurallı açıklama (şimdi) | Gerçek AI (ileride, isteğe bağlı) |
|---|---|---|
| Nasıl çalışır | Hesaplanan rakam → eşik → hazır cümle | Dil modeli metin üretir |
| Maliyet | Yok | Ücretli API gerekir |
| Ekrandaki etiket | "Kurallı açıklama · AI değil" | Ayrı bir etiket |
| Rakamlar | Testle hesapla birebir eşleşir | Aynı hesaplanan rakamlar girdi olarak verilir |

### Kurallı öğrenme önerileri (aşama 7) · `src/lib/explain/recommendations.ts`

| Davranış (kayıttan) | Eşik | Konu |
|---|---|---|
| Kararda kaynak bağlantısı yok ya da gerekçe türü "Duyum" | — | Kaynak |
| Kararda çıkış koşulu yok | — | Vade ve sınır |
| Karar anında pozisyon payı yüksek | > %20 | Pozisyon payı |
| Vadesi gelen karar değerlendirilmedi | — | Çıkış koşulunu takip |
| Tek pozisyonun portföydeki payı yüksek | > %20 | Pozisyon payı |
| Hisse yatırımları tek sektörde (en az 2 pozisyon) | ≥ %60 | Çeşitlendirme |
| Testte Sharpe SPY'dan düşük | kural < SPY | Sharpe ve düşüş |
| Testte en büyük düşüş yüksek | ≤ −%35 ya da SPY'dan 10 puan derin | Sharpe ve düşüş |
| Testte devir ya da maliyet kaybı yüksek | devir ≥ 4 kat ya da yıllık ≥ 0,5 puan | Maliyet ve devir |
| Kural aynı evrenin eşit ağırlığının gerisinde, keşif/test farkı ≥ 5 puan ya da ≥ 10 varyasyon | — | Yanlılıklar |
| Kilitli kural bir sinyali kullanıyor (bağlam) | — | Momentum / Quality |

- Son 5 alım kararı, güncel portföy ve en son kilitlenen kural incelenir. Rakamlar uygulamanın kendi hesaplarından gelir.
- Her önerinin cümlesi "… olduğu için bu konuyu öneriyoruz." biçimindedir; "Neden bu öneri?" kanıt satırlarını, kaydı ve kural adını gösterir; etiketi "Kurallı öneri · AI değil".
- Tamamlanan konu önerilmez. Yalnızca aynı davranış konu tamamlandıktan **sonra** yeniden olursa, bu neden yazılarak bir kez daha önerilir. Tarihi bilinmeyen v9 öncesi tamamlamalar tekrar önerilmez.
- "Şimdilik gizle" öneriyi gizler; aynı kural yeni bir kayıtta oluşursa yeni öneri olarak döner.
- Ana Sayfa'da her alandan (karar, portföy, strateji) en öncelikli öneri öne alınır; "Sıradaki adımın" vadesi gelen değerlendirmeden sonra en öncelikli öneriyi gösterir.
- Öneriler hiçbir işlemi veya testi engellemez; yalnızca konuya bağlantı verir. Yatırım tavsiyesi değildir.

Her açıklama kaynağını `ExplanationSource` türüyle taşır (`src/lib/explain/types.ts`: "rule-based" ya da "ai") ve ekranda bu türün etiketiyle gösterilir. Şu an yalnızca kurallı kaynak kullanılır; gerçek bir AI sağlayıcısı için ayrı bir arayüz henüz yazılmadı. Uygulama hiçbir API anahtarı olmadan tam çalışır.

Planlanan beş özelliğin durumu (aşama 8 kontrolü):

| Özellik | Durum |
|---|---|
| Fikirden kurala | Var (Stratejiler, "Fikrini kurala çevir") |
| Kişisel öğrenme | Var (kurallı öneriler; Ana Sayfa, karar, portföy, test sonucu) |
| Test yorumu | Kısmen: test sonucunda ölçülere dayalı öneriler var; ayrı bir özet paragrafı yok |
| Karar değerlendirmesi | Kısmen: karar detayında eksiklere dayalı öneriler ve 3 maddelik karar kalitesi var |
| Gerekçe koçu | Yok: işlem formunda yazarken ipucu verilmiyor; eksikler işlemden sonra öneri olarak görünür |

Öğren'deki "Yakında" konu başlıkları (Yatırımın temelleri, Hisse senedi analizi, Teknik analiz) eklenmedi.
