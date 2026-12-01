# Paper Invest Lab

Paper investing platform with real market data: practice with virtual money, log the reasoning behind each decision, and learn by reviewing it later. AD49F term project (prototype stage).

Gerçek piyasa verisi ve sanal parayla yatırım pratiği yapılan; her kararın gerekçesinin kaydedildiği ve sonradan değerlendirilerek öğrenildiği bir platform.

> **Durum:** Next.js ile çalışan, Türkçe ve mobil öncelikli P0 prototipi. Yalnız sanal para kullanılır; yatırım tavsiyesi değildir.

## Prototipi çalıştırma

Node.js 24, npm ve Python 3 gerekir. Harici API anahtarı veya veritabanı gerekmez.

```sh
npm install
npm run dev
```

`http://localhost:3000` adresini aç. `predev` ve `prebuild`, repodaki CSV'lerden hisse başına sıkıştırılmış JSON üretir; veri indirmez. Üretilen dosyalar `src/generated/history/` altında, `public` dışında ve git tarafından yok sayılır. `/api/history` ve `/api/fictional` salt okunurdur; yalnız istenen simülasyon tarihine kadar kesilmiş görünümü döndürür. Kurgusal senaryonun ham gelecek fiyatları ve haberleri istemci paketine girmez. Tarih istemcide olduğu için bu bir hile önleme güvenlik sınırı değildir.

```sh
npm run preprocess
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

`npm test` öncesinde bir kez `npm run preprocess` çalıştır. Üretim derlemesinden sonra `npm start` kullanılır. Başlangıç ekranında veya Profil ve Ayarlar'da iki ayrı çalışma alanı seçilebilir:

- **Kurgusal piyasa:** ANDMK, BGZSW, KRDEN; ₺100.000; önceden yazılmış 181 kapanış (0–180. işlem günü), 05.01.2026–14.09.2026. Kullanıcıya açık +1 gün / +1 hafta / +1 ay / sıradaki değerlendirme kontrolleri üretimde de çalışır; gerçek saat kullanılmaz. Hafta sonları sonraki senaryo gününe geçer; ay ilerleme ay sonuna kırpılır. Vade senaryo sonunu aşarsa son günde değerlendirme açılır.
- **Gerçek geçmiş veriyle dene:** 40 ABD hissesi; $10.000; başlangıç 2016-01-04–2025-11-28, varsayılan 2022-01-03. Tatiller bir sonraki ortak işlem gününe ilerler. İşlem `close`, getiri `adj_close` oranını kullanır; temettüler nakde eklenmez.

Her modun profili, hesabı, emir/gerekçe taslağı, kararları, dersleri ve aramaları ayrı localStorage anahtarlarında tutulur (`paper-invest-lab:v1:fictional:scenario-1`, `paper-invest-lab:v1:history`). Gerçek kimlik doğrulaması, eşitleme ve bildirim yoktur. Geçmiş veri modunda haber başlıklarının Türkçe çevirisi yoktur; uygun tarihli kayıtlar kaynak bağlantısı olarak gösterilir. Kurgusal modda ise beş tarihli Türkçe hikâye başlığı “Kurgusal haber” etiketiyle gösterilir; karşılaştırma aynı dönemin kurgusal endeks getirisidir. Bu sınırlar arayüzde de açıklanır.

Kayıtların eski bir sekme tarafından ezilmesini önlemek için aynı anda yalnız bir düzenleme sekmesi açılır (Web Locks; güncel tarayıcı, HTTPS veya localhost). İkinci sekme veri yazmadan açıklama gösterir; ilk sekme kapatıldıktan sonra yenilenebilir.

## Kurgusal senaryo ve prototip sınırları

- `src/lib/fictional-scenario.json`, gerçek veriye uydurulmamış, elle kurgulanmış sabit günlük seriler içerir. ANDMK yavaş yükselir, BGZSW dalgalanır, KRDEN 12 Ocak'taki kurgusal faiz artışında düşer; endeks ayrı bir hikâye serisidir. Tahmin veya yatırım önerisi değildir.
- İlk kapanışta ANDMK 123,10 / BGZSW 45,80 / KRDEN 40,20; bir haftalık değerlendirmede ANDMK 124,14 (+%0,84), KRDEN 37,76 (−%6,07) ve aynı dönem endeks +%0,242'dir. Alımda maliyet korunur, sonraki günlük ve toplam getiri tarihe göre hesaplanır.
- ANDMK tüm hikâyede +%20 (147,72), endeks +%10 (1.100,00) getirir; ikisinde de 180 değişimin 77'si (%42,78) düşüştür ve bütün günlük hareketleri ±%1,5 içindedir. 45–49 ve 115–119. günlerde beşer seanslık yaklaşık %4,90 geri çekilme vardır. Endeks faiz artışı gününde de düşer. Bunlar yalnız yazılı hikâyenin sayılarıdır; geleceğe yönelik tahmin değildir.
- KRDEN faiz artışı günü 40,60 → 37,76 (yaklaşık −%7), sonraki iki seansta 36,63 → 35,73 (üç seansta yaklaşık −%12) olur. Sonrasında yavaş ve inişli çıkışlı kısmi toparlanmayla 37,80'de biter; olay öncesi seviyesine dönmez. BGZSW'nin dalgalı serisi korunur. Dört serinin tamamında en az %30 düşüş günü ve mutlak değerce %10'dan küçük günlük hareket testi vardır.
- Kurgusal tarihlerin yanında “Senaryo günü X / 180” gösterilir (onboarding, zaman kontrolü, Piyasalar/Hisse Detay ve grafik, işlem, portföy, değerlendirme ve Ayarlar/Hakkında). Değerlendirme vadesi hafta sonuna gelirse sonraki senaryo seansına yuvarlanır; gerçek kayıt/not zaman damgaları senaryo saatiyle karıştırılmaz.
- Eski sabit fiyatlı `paper-invest-lab:v1:fictional` kayıtları silinmez veya yeniden fiyatlanmaz. Senaryo, ayrı anahtarda gün 0'dan başlayan yeni bir deneme alanıdır; onboarding bunu açıklar. Geçmiş veri alanına dokunulmaz.
- Kimlik doğrulaması, cihazlar arası eşitleme, bildirim ve otomatik haber çevirisi yoktur. Komisyon/vergi, alış-satış makası, gün içi fiyat ve gerçek borsa tatili modeli yoktur. Kurgusal temel veriler sabit öğretici örneklerdir.
- Ders eşlemesi kaynak/çıkış planı/pozisyon payı kontrol maddelerine dayanan sabit kuraldır; gerekçeyi yargılayan yapay zekâ yoktur. Satışın kendi değerlendirmesi P1'dir; yalnız bağlı alımları erken açar.
- Kurgusal fiyatların, haberlerin ve endeksin tarihi kesilmiş görünümü çalışır; bunlar artık sabit fiyat / %0 endeks / geliştirici saati yer tutucuları değildir.

## Kapsam

| Var                                       | Yok                                  |
| ----------------------------------------- | ------------------------------------ |
| Sanal parayla işlem, gerçek piyasa verisi | Gerçek para ile işlem                |
| Karar gerekçesi kaydı ve değerlendirme    | Kişiye özel al / sat / tut tavsiyesi |
| Kararlardan çıkan konularda öğrenme       | Yarışma, liderlik tablosu            |

## Öğrenme döngüsü

Piyasayı keşfet → Sanal işlem → Karar gerekçesi kaydı → Sonucu takip → Karar değerlendirmesi (finansal sonuç ve karar kalitesi ayrı) → İlgili konuda öğrenme → Yeni karar

## Klasörler

| Klasör                                 | İçerik                                                                                                               |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| [`docs/`](docs/)                       | V1–V6.2 ürün dokümanları (araştırma → strateji → deney planı → kuru prova)                                           |
| [`architecture/`](architecture/)       | Ürün Mimarisi v1: site haritası, sayfa hiyerarşisi, A–H akışları, P0/P1/P2 ([diyagramlar](architecture/diagrams.md)) |
| [`design/`](design/)                   | V7 arayüz tasarımları (Ana Sayfa v3, Hisse Detay) ve arşiv                                                           |
| [`simulation/`](simulation/)           | Kurgusal veriyle hesap ve kuru prova scriptleri                                                                      |
| [`data/us-history/`](data/us-history/) | Prototipin "Gerçek geçmiş veriyle dene" modu için 40 ABD hissesinin geçmiş verisi (ders verisinden alt küme)         |

## Dokümanlar

| #    | Doküman                                                         | Konu                                              |
| ---- | --------------------------------------------------------------- | ------------------------------------------------- |
| V1   | [Ürün keşfi ve iş araştırması](docs/01-v1-product-discovery.md) | Pazar, rakipler, ilk değerlendirme                |
| V2   | [Ürün stratejisi](docs/02-v2-product-strategy.md)               | Tarihsel piyasa tekrarı fikri                     |
| V3   | [Oyun tasarımı](docs/03-v3-gameplay-design.md)                  | Yarışma mekanikleri (sonra kapsam dışı bırakıldı) |
| V4   | [Yön değişikliği](docs/04-v4-direction-reset.md)                | Sanal borsa + öğrenme uygulamasına geçiş          |
| V5   | [Temel ürün deneyimi](docs/05-v5-core-experience.pdf)           | Kendi kararlarından öğrenme (PDF)                 |
| V6   | [Pilot deney planı](docs/06-v6-pilot-plan.md)                   | A/B deney tasarımı                                |
| V6.1 | [Lansman hazırlığı](docs/07-v6.1-launch-readiness.md)           | Türkiye uyarlaması                                |
| V6.2 | [Kuru prova raporu](docs/08-v6.2-dry-run.md)                    | Kurgusal verilerle prova                          |

## Bağlantılar

- FigJam mimari panosu: https://www.figma.com/board/cgUL91F4NiHFuhXZsWDBMj
- Tasarım tuvali: https://claude.ai/artifact/6GnMFL3ZkKMsS65A6vkeXZ

## Notlar

- Dokümanlardaki ve tasarımlardaki şirket, fiyat ve kişi örnekleri aksi belirtilmedikçe **kurgusaldır**.
- Veri lisansı ve KVKK ile ilgili konular hukuki olarak doğrulanmamıştır.
- Bu proje yatırım tavsiyesi vermez.
