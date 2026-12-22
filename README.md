# Paper Invest Lab

Paper investing platform with real market data: practice with virtual money, log the reasoning behind each decision, and learn by reviewing it later. AD49F term project (prototype stage).

Gerçek piyasa verisi ve sanal parayla yatırım pratiği yapılan; her kararın gerekçesinin kaydedildiği ve sonradan değerlendirilerek öğrenildiği bir platform.

> **Durum:** Next.js ile çalışan, Türkçe ve mobil öncelikli P0 prototipi. Yalnız sanal para kullanılır; yatırım tavsiyesi değildir.

> **Course deliverables (English):** [Final report](docs/final-report.md) · [Strategy spec](docs/strategy-spec.md) · [Evaluation: is there an edge?](reports/strategy-lab/evaluation.md)
>
> **Result in one line:** the group's example rule (momentum 12–1 + profitability) shows **no evidence of an edge**. It roughly ties the fair benchmark (an equal-weight portfolio of the same stocks) in the 2017–2026 test, and its lead over SPY is not statistically significant and is smaller than the universe's survivorship bias. A sector-neutral version (Rule 2) failed the go/no-go check that was set in advance, so it was not run on the test period.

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

## Strateji Laboratuvarı

Öğren → Strateji Laboratuvarı ve Karar Detayı → “Bu gerekçeyi bir kurala çevirip geçmişte dene”. Yalnız gerçek geçmiş veri modunda, “Gerçek geçmiş veri (ABD) · canlı değil” etiketiyle çalışır. Kurgusal modda kullanılamadığı açıklanır. Portföy simülasyon saatinden bağımsızdır; iki portföyün bakiyelerine, işlemlerine veya kararlarına yazmaz. Dört alt sekme korunur.

- `npm run preprocess`, `scripts/preprocess_strategy_lab.py` ile `data/strategy-lab` CSV'lerini `src/generated/strategy-lab` altında sunucuya özel, sıkıştırılmış JSON'a dönüştürür. Fiyatlarda 512 seri bulunur; Rabia'nın onayıyla `universe.csv` içindeki 503 üye kullanılır. Liste dışındaki dokuz serinin kesintileri doldurulmaz; bu seriler evrene alınmaz. Harici API/veritabanı yoktur.
- `src/lib/backtest` saf TypeScript hesap motorudur. Momentum 12–1 = P(t−1)/P(t−12)−1; düşük oynaklık, t'de biten son 12 aylık getirinin örnek standart sapmasının ters sıralamasıdır. Kârlılık = son kullanılabilir yıllık net kâr/gelir; borçluluk = uzun vadeli borç/özkaynak. Pay/payda aynı dönemden olmalıdır; gelir veya özkaynak eksik/sıfır/negatifse hisse dışlanır. Sonuç, bir sinyal ayında en fazla kaç hissenin bu nedenlerle dışlandığını gösterir.
- Finansallar `filed` ayı hariç, sonraki **sinyal** ayında kullanılabilir. Örneğin Mayıs'ta açıklanan veri Haziran sinyaline, Temmuz getirisine girer. Aynı dönemin yalnız o sırada açıklanmış son sürümü alınır; geçmişe doldurma yoktur. İki sinyalin eşit ağırlıklı sıra ortalaması kullanılır; eşit değerler ortalama sıra alır, son eşitlikler ticker ile deterministik çözülür. Arayüzde hisse/strateji başarı sıralaması gösterilmez.
- **Sektör içinde sırala** (`sectorNeutral`, yalnız tüm evrende): her sinyal, hissenin kendi GICS sektöründeki orta nokta yüzdeliğine çevrilir, (sıra + 0,5) ÷ sektördeki hisse sayısı, ve iki yüzdeliğin ortalaması alınır. Böylece sektörlerin yapısal olarak farklı kâr marjı veya trendi seçimi tek başına belirlemez. Seçilen hisseler sektörlere, eşit ağırlık karşılaştırmasına benzer oranda dağılır. Alan yalnız açıkken kural kimliğine yazılır; eski kuralların kilitleri ve sayaçları değişmez. Hazır kural: “Momentum + Kârlılık · sektör içinde” (raporlarda Kural 2).
- Keşif penceresi 2005-01–2016-12'dir; başlangıç, önceki ay sonu itibarıyla **tüm seçili sinyallerin en az N+10 hissede** hesaplanabildiği ilk getiri ayına ilerler. Momentum/oynaklık için de gerekli geçmiş aranır. Kural, SPY ve eşit ağırlık aynı başlangıç/bitiş aylarını paylaşır. Temel veriler 2009'da başlar; önceki aylar **T-bill ile doldurulmaz**. Başlangıçtan sonra bir dengelemede N hisse bulunamaz veya taşınan fiyat eksikse ay atlanmaz, sonuç yerine açık hata döner. Test dönemi sabit 2017-01–2026-11'dir.
- Her ayın başında önceki ay sonu sinyaliyle top-N eşit ağırlık kurulur. Üç aylık takvim Ocak/Nisan/Temmuz/Ekim'dir; her dönemin ilk ayında ayrıca başlangıç alımı yapılır. Arada ağırlıklar fiyatlarla sürüklenir. Devir = nakit hariç mutlak alış+satış ağırlık değişimleri toplamı; %100 başlangıç alımı %100 devir, tam değişim %200 devir sayılır. Maliyet oranı = devir × bps/10.000; net aylık getiri = (1−maliyet)×(1+brüt getiri)−1. Varsayılan her yönde 10, sınır 0–50 baz puandır. Dönem sonunda zorunlu tasfiye maliyeti yoktur.
- Eşit ağırlık karşılaştırması, aynı sinyalleri hesaplanabilen seçili evrenin **tüm** hisseleridir (yalnız top-N değil); aynı takvimde ve aynı maliyetle dengelenir. SPY al–tut karşılaştırmasında ilk alış maliyeti vardır. Üç seri hem maliyetli hem maliyetsiz gösterilir; karşılaştırmaların tüm ölçütleri de açılabilir.
- CAGR, örnek standart sapmayla yıllık oynaklık, Sharpe, zirveden maksimum düşüş, yıllık alış+satış devri ve toplam maliyet kaybı hesaplanır. T-bill yıllık oranı `(1+r/100)^(1/12)−1` ile aylığa çevrilir; Sharpe aylık fazla getirilerin ortalaması/örnek standart sapması × √12'dir. Sıfır sapmada “Veri yok”. Toplam maliyet kaybı, brüt/net son birikimin başlangıç birimi cinsinden farkıdır; yıllık maliyet farkı değildir. Temettüler düzeltilmiş fiyatlara dahildir. 2026-11 yalnız 27 Kasım'a kadardır; kısmi ayın yıllıklaştırması yaklaşık sonuçtur.
- `/api/strategy-lab`: GET yalnız sektör/sürüm metaverisi; POST `explore`, `lock`, `test` salt okunur hesap istekleridir. `lock` keşfi doğrular, değişmez kural kopyasına sunucu mührü döndürür; test yalnız bu mühürle çalışır. Henüz kilitlenmemiş taslakla test isteği reddedilir. Üretim imzası en az 32 baytlık `STRATEGY_LAB_SECRET` ortam değişkenini gerektirir; anahtar dosyası oluşturulmaz. Yalnız yerel geliştirme/test sürecinde geçici anahtar kullanılabilir. Mühür kuralın kazara değiştirilmesini önler, kimlik doğrulama/hile önleme değildir; kullanıcı bilerek yeni kilit isteyebilir. Ortam anahtarı değişirse eski sonuçlar yerelde kalır ancak eski mühürler yeniden hesaplanamaz. Dağıtım adımları ve Python geri dönüşü [DEPLOY.md](DEPLOY.md) içinde.
- Ayrı localStorage anahtarı: `paper-invest-lab:strategy-lab:v1`. Farklı kural yapılandırmaları sayılır (sayfa görüntülemeleri ve aynı parametrelerin tekrarları değil). Her kilit kendi kuralını, keşif/test sonucunu ve zaman damgalı ek notlarını korur. “Kilitlediğin kural sayısı” tüm kayıtlarda görünür; çok kilitli kural denemenin test dönemini de aramaya çevirdiği açıklanır. Kilitli kurallar yalnız kilitlenme sırasıyla listelenir.
- “Örnek strateji (grup)” tek değiştirilebilir `EXAMPLE` şablonudur: momentum 12–1 + kârlılık, 20 hisse, üç aylık, 10 baz puan; yatırım tavsiyesi değildir. Karar gerekçesi yalnız kaynak metin olarak taşınır; otomatik sinyal önerisi yapılmaz. Sonuç → kaynak kontrolü dersi bağlantısı döngüyü sürdürür.
- **Sonuç (açıkça):** grup örneği bir üstünlük göstermiyor. Adil karşılaştırma, aynı hisselerin eşit ağırlıklı portföyüdür, çünkü aynı evren yanlılığını taşır. Test döneminde kural bu portföyle yaklaşık berabere kalır (Sharpe 0,79'a karşı 0,94; yıllık aktif getiri −%0,13, t = −0,03). SPY'ye karşı yıllık yaklaşık 3 puanlık fark istatistiksel olarak anlamlı değildir (t = 0,92) ve evren yanlılığından (~7 puan/yıl) küçüktür. Kural keşif döneminde de eşit ağırlığın gerisinde kalmıştı. Ayrıntı ve tüm ölçütler: [evaluation.md](reports/strategy-lab/evaluation.md).
- Her sonuçta kalıcı yanlılık paneli: bugünkü üyelik ve hayatta kalma yanlılığı, ders ölçümüne göre yaklaşık 7 puan/yıl (5,9 üyelik + 1,1 batan şirketler), aşırı uyum ve maliyetler. Bu sayılar getiriden çıkarılan kesin düzeltmeler değildir. “Sonuçları CSV indir” tüm ölçütleri ve aylık net/brüt getirileri dışa aktarır. Hisse isimli seçim/taşıma dökümü **hiçbir ay için** UI/API/CSV'ye verilmez; özellikle son ay veya geleceğe dönük seçim yoktur.

### Laboratuvar sınırları / çıkarılanlar

- **Kazanç verimi: veri kalitesi nedeniyle çıkarıldı.** Yalnız düzeltilmiş fiyat ve açıklanmış pay adediyle güvenilir, karşılaştırılabilir geçmiş piyasa değeri kurulamadığından sinyal listesinde yoktur.
- Güncel evren yanlılığı düzeltilmez; gerçek tarihsel üyelik/delist getirileri eksiktir. Vergi, piyasa etkisi, gün içi fiyat/gerçekleşme ve cihazlar arası eşitleme yoktur. Aylık dönem modeli gerçek emir simülasyonu değildir.
- Hesap ve kilit akışı çalışır; sonuçlar örnek/stub sayılar değildir. Kimlik doğrulamalı deney kaydı, yeni test verisi veya bir kez görülmüş test dönemini yeniden görmeyi engelleyen bir güvenlik sistemi yoktur. Yeni kural denemelerinin sayısı saklanır ve açıkça gösterilir.

## Sunum ve rapor

- Profil ve Ayarlar'da her portföy için ayrı **Demo kaydını yükle** / **Bu çalışma alanını sıfırla** vardır; geçmiş modda Laboratuvarın da ayrı kontrolleri bulunur. İlk tıklama yalnız onayı açar. Onay mevcut alanın sıfırlanacağını açıklar; demo boş alandan, normal doğrulanmış işlem/ders/kilit adımlarıyla kurulur ve tek seferde eskisinin yerini alır. Bir hata veya mod değişiminde eski kayıtlar korunur. Diğer alanların anahtarlarına yazılmaz; kendiliğinden yükleme yoktur.
- Demo çalışma alanı ve kayıtları **Demo kaydı** etiketi taşır; bu alandaki sonraki alıştırmalar da demo kalır. Kişisel kayıtlara dönmek için alanı onaylayarak sıfırla. Kurgusal demo gün 30'da ANDMK kazancı/KRDEN kaybı ve zıt 1/3–3/3 kontrol puanları, sonraki kontrol maddesi uygulaması ve tek kazanılmış rozet içerir. Geçmiş demo hazır/bekleyen birer karar; Laboratuvar dört varyasyon ve tek kilitli/test edilmiş grup örneği içerir.
- 900px üzerinde uygulama 390px telefon çerçevesindedir; mobil genişlik değişmez. Arama motorları için `noindex, nofollow` vardır; erişim kontrolü değildir.
- `npm run report:strategy`, aynı TypeScript motorundan [rapor dosyalarını](reports/strategy-lab/results.md), tam hassasiyetli aylık CSV'yi ve iki PNG'yi üretir. `npm test`, sürümlenmiş raporları taze API sonuçlarıyla karşılaştırır; veri/motor değişikliğinde raporu da yeniden üret. Rapor tarayıcı portföyüne veya deney defterine yazmaz.
- Aynı komut [evaluation.md](reports/strategy-lab/evaluation.md) (İngilizce) dosyasını da üretir. İçeriği: SPY ve eşit ağırlığa karşı aktif getiri ve t-istatistiği, bilgi oranı, CAPM alfa/beta, takvim yılları, Kural 2, teşhis amaçlı varyantlar (N, dengeleme, maliyet, tek sinyal) ve sektör dağılımı. Kural 2'nin aylık serisi `monthly_returns_rule2.csv` dosyasındadır. Başarı ölçütleri [docs/strategy-spec.md](docs/strategy-spec.md) içindedir; Kural 2 test dönemine yalnız keşifteki ön kontrolü geçerse girer (geçmedi).
- `python3 analysis/replicate_backtest.py .` motoru Python'da bağımsız olarak yeniden kurar. Kural 1 ve Kural 2'nin her aylık getirisini sürümlenmiş CSV'lerle karşılaştırır (fark ≤ 1e-12) ve değerlendirme istatistiklerini yazdırır. Ayrıntı: [analysis/README.md](analysis/README.md).
- Final raporu (İngilizce, ders için): [docs/final-report.md](docs/final-report.md).

## P0 kapsamı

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
| [`analysis/`](analysis/)               | Strateji Laboratuvarı motorunun bağımsız Python doğrulaması                                                          |
| [`reports/strategy-lab/`](reports/strategy-lab/) | Üretilen sonuçlar, değerlendirme (evaluation.md), aylık CSV'ler ve grafikler                                |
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
| V9   | [Veri ve mimari](docs/09-v9-veri-ve-mimari.md)                  | Veri kaynakları, kod katmanları                   |
| Spec | [Strategy spec](docs/strategy-spec.md)                          | Hipotez, kurallar, ölçütler (İngilizce)           |
| Final | [Final report](docs/final-report.md)                           | AD49F final raporu (İngilizce)                    |

## Bağlantılar

- FigJam mimari panosu: https://www.figma.com/board/cgUL91F4NiHFuhXZsWDBMj
- Tasarım tuvali: https://claude.ai/artifact/6GnMFL3ZkKMsS65A6vkeXZ

## Notlar

- Dokümanlardaki ve tasarımlardaki şirket, fiyat ve kişi örnekleri aksi belirtilmedikçe **kurgusaldır**.
- Veri lisansı ve KVKK ile ilgili konular hukuki olarak doğrulanmamıştır.
- Bu proje yatırım tavsiyesi vermez.
