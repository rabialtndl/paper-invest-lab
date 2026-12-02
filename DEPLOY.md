# Paper Invest Lab — Vercel Hobby dağıtımı

Bu adımları hesap sahibi uygular. Ücretsiz Hobby planı ve mevcut **özel, kişisel GitHub deposu** yeterlidir; uygulama öğrenci/eğitim prototipidir. Bu PR hesap açmaz veya dağıtım yapmaz.

## 1. Hazırlık

1. GitHub'da PR'yi inceleyip `main` ile birleştir.
2. [Vercel](https://vercel.com/signup)'de kendi GitHub hesabınla giriş yap; Hobby seç. [New Project](https://vercel.com/new) → GitHub bağlantısı → yalnız `rabialtndl/paper-invest-lab` deposuna erişim ver → Import.
3. Framework: **Next.js**; Root Directory: depo kökü; Node.js: **24.x**; Install Command: `npm ci`; Build Command: `npm run build`; Output Directory: Next.js varsayılanı (değiştirme).
4. Dağıtmadan önce aşağıdaki ortam değişkenini ekle.

Hobby, GitHub **organizasyonlarına ait özel depoları** desteklemez; bu depo kişisel hesap altında kalmalıdır. Otomatik dağıtımda commit yazarı/bağlı GitHub hesabı kuralları geçerlidir: sahibi olarak birleştirip dağıt. Bot commit'li bir preview engellenirse plan yükseltmek veya depoyu açmak gerekmez; kendi hesabından `main` dağıtımını başlat. [Vercel Git/Hobby kuralları](https://vercel.com/docs/deployments/git#using-hobby-teams).

## 2. STRATEGY_LAB_SECRET

Kendi terminalinde **bir kere** güçlü değer üret:

```sh
openssl rand -hex 32
```

Alternatif (Node.js):

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Üretilen 64 onaltılık karakteri Vercel → projen → **Settings → Environment Variables** altında `STRATEGY_LAB_SECRET` adıyla kaydet. **Production ve Preview** kapsamlarını seç, sonra Deploy/Redeploy yap. Değeri Git'e, ekran görüntülerine, rapora veya sohbete koyma; `NEXT_PUBLIC_` öneki kullanma. Anahtar yalnız sunucuda okunur. En az 32 bayt gerekir; eksik/kısa değer üretimde açık hata verir, üretilmiş dosya anahtarına düşmez.

Anahtarı dağıtımlar arasında sabit tut. Değiştirirsen eski kilitlerin imzaları artık doğrulanmaz; kayıtlı sonuçlar yerelde görünür, yeni demo için yalnız Laboratuvar çalışma alanını onaylayarak yeniden yükle. Laboratuvar imzası kullanıcı kimlik doğrulaması değildir.

Yerel üretim provası için aynı değişkeni `.env.local` dosyanda saklayabilir veya terminal ortamına aktarabilirsin; `.env*` dosyaları Git tarafından yok sayılır. Geliştirmede, yalnız `NODE_ENV=development` için süreç ömürlü bir anahtar kullanılabilir.

## 3. Derleme ve kontrol

`npm run build`, iki çevrimdışı Python ön işlemcisini çalıştırır. Bunlar yalnız standart kütüphaneyi ve depodaki CSV'leri kullanır; pip kurulumu, canlı veri veya dış API yoktur. [Vercel derleme ortamı Python içerir](https://vercel.com/docs/fundamentals/builds#the-build-environment); bu nedenle veri yollarını yeniden yazmak yerine mevcut, test edilmiş ön işlemciler korunmuştur.

Oluşan geçmiş veri ve Laboratuvar JSON'ları ilgili Node.js fonksiyon paketlerine `outputFileTracingIncludes` ile dahil edilir; istemciye ham gelecek veri gönderilmez. Anahtar bu dosyalara yazılmaz. `main` Production Branch olarak kalsın. Deploy tamamlanınca Vercel'in verdiği HTTPS adresini aç:

1. Ayarlar → Kurgusal çalışma alanı → Demo kaydını yükle → sıfırlama onayı.
2. Ana Sayfa'da ANDMK/KRDEN değerlendirmelerini ve Öğren'deki rozeti kontrol et.
3. Geçmiş moda geç; bu portföyü ve ayrı Laboratuvar demosunu ayrı ayrı yükle.
4. Laboratuvarda kayıtlı kilidi aç; test sonucunu ve CSV indirmeyi kontrol et.
5. 390px ve geniş pencerede telefon çerçevesini kontrol et.

Tüm kullanıcı kayıtları bu tarayıcı/origin'in localStorage alanındadır. Preview, Production, localhost ve başka tarayıcılar aynı kayıtları paylaşmaz. Demo kendiliğinden yüklenmez. Arama motorları için sayfalarda `noindex, nofollow` bulunur; bu bir erişim şifresi değildir.

## Sorun giderme

**Python bulunamadı / ön işleme başarısız:** Build logunda ilk Python hatasını oku. `python3 --version` ve yerelde `npm run preprocess` ile aynı commit'i kontrol et; bozuk/eksik CSV varsa onu düzelt, adımı sessizce atlama. Standart kütüphane dışında modül gerekmez. Vercel imajında Python gerçekten yoksa kullanacağım geri dönüş, JSON'ları yerelde üretip ayrı dağıtım dalında açıkça sürümlemektir:

```sh
npm ci
npm run preprocess
git switch -c deploy/preprocessed-data
git add -f src/generated/history/*.json src/generated/strategy-lab/data.json src/generated/strategy-lab/version.json
git commit -m "Include generated offline data for deployment"
git push -u origin deploy/preprocessed-data
```

Bu dalı Vercel'e seçip Build Command'ı **`npm exec next build`** yap: npm'nin Python `prebuild` adımını çalıştırmadan aynı Next.js çıktısı derlenir. Yalnız listelenen JSON'ları ekle; **lock-key, `.env*` veya anahtar ekleme**. Veri CSV'leri değişince JSON'ları da aynı ön işlemcilerle yeniden üret. Normal `npm run build` komutunu ana dalda değiştirme. Ön işleme çalışıyorsa bu geri dönüşe gerek yoktur.

**STRATEGY_LAB_SECRET hatası:** Yukarıdaki komutla yeni bir değer üret, değişken adını ve Production/Preview kapsamını kontrol et, kaydet ve **Redeploy** yap; önceki dağıtım ortamı kendiliğinden güncellenmez. Anahtarın kendisini build loguna yazdırma.

**Veri dosyası yok:** Logdaki yol `src/generated/history` veya `src/generated/strategy-lab` ise ön işlemci çıktısını ve `next.config.ts` dosya izleme kapsamını kontrol et; özel bir statik-export ayarı kullanma, API'ler Node.js ister.

**Demo yüklenmiyor:** Aynı origin'de ikinci düzenleyici sekmeyi kapat, localStorage iznini ve HTTPS'yi kontrol et. İşlem sırasında mod değiştirilirse eski kayıtlar korunur; doğru çalışma alanında yeniden onayla. Anahtar/veri sürümü değişmişse yalnız Laboratuvar demosunu yeniden yükle.

## Raporu yeniden üretme

```sh
npm ci
npm run report:strategy
```

`reports/strategy-lab/` altında Markdown, aylık CSV ve iki PNG oluşur. Komut uygulamanın aynı TypeScript motorunu kullanır; uygulama hesabı/portföyü veya kilit defterine yazmaz. Bias notundaki 4 keşif/1 kilit yalnız açıkça belirtilen demo senaryosudur, gerçek kullanıcı araştırmasının sayacı değildir.
