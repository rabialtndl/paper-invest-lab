/**
 * 12 konu. Her biri beş adımlıdır: anlatım, örnek, mini egzersiz, kısa test,
 * uygulamaya dönüş. Gerçek veri örneklerindeki rakamlar topics.test.ts'te
 * ders veri kopyasından yeniden hesaplanır. Hiçbir içerik yatırım tavsiyesi
 * veya getiri vaadi değildir.
 */
import type { Topic } from "./types";

export const TOPICS: Topic[] = [
  // ---------------- Karar disiplini ----------------
  {
    id: "kaynak",
    track: "karar",
    title: "Bir iddiayı kaynağına kadar izle",
    minutes: 2,
    intro: "Bir haber, bir yorum ve bir şirket açıklaması aynı şey değildir.",
    explain: [
      {
        title: "Bilgi mi, yorum mu?",
        text: "Açıklanan bir rakam bilgidir. O rakamın ne anlama geldiği ise yorumdur. İkisini ayrı not et.",
      },
      {
        title: "İlk kaynağa kadar git",
        text: "Haberin dayandığı şirket açıklamasını ya da resmi dosyayı bul. Yayın tarihine ve kimin söylediğine bak.",
      },
      {
        title: "Kendi cümlenle yaz",
        text: "Kararın hangi iddiaya dayandığını tek cümleyle kaydet. Bağlantı, iddianın doğru olduğunu tek başına göstermez.",
      },
    ],
    example: {
      kind: "fictional",
      title: "Anadolu Market (kurgusal şirket) hakkında üç cümle",
      rows: [
        ["“12 yeni mağaza açtık.” · şirket açıklaması", "Doğrulanabilir bilgi"],
        ["“Satışlar patlayacak.” · bir yorumcu", "Yorum"],
        ["“Şirket satılıyormuş.” · kaynaksız paylaşım", "Söylenti"],
      ],
      text: "Aynı şirket hakkında üç cümle üç farklı güvenilirlikte. Kararını yalnızca ilk satıra dayandırırsan, sonra dönüp kontrol edebilirsin.",
    },
    exercise: {
      type: "classify",
      prompt: "Her cümleyi doğru gruba yerleştir.",
      buckets: ["Doğrulanabilir bilgi", "Yorum", "Söylenti"],
      items: [
        {
          text: "Şirketin yıllık raporunda gelir %8 arttı.",
          bucket: 0,
          why: "Yıllık rapor resmi kaynaktır; rakam kontrol edilebilir.",
        },
        {
          text: "Bu hisse kesin iki katına çıkar.",
          bucket: 1,
          why: "Geleceğe dair bir görüş; kontrol edilebilir bir bilgi değil.",
        },
        {
          text: "Bir forumda CEO'nun istifa edeceği yazıyor.",
          bucket: 2,
          why: "Kaynağı belirsiz; şirket açıklaması yok.",
        },
        {
          text: "Şirket 3 Mart'ta temettü dağıtacağını duyurdu.",
          bucket: 0,
          why: "Tarihli şirket duyurusu; kaynağı izlenebilir.",
        },
        {
          text: "Uzman, yönetimin çok başarılı olduğunu düşünüyor.",
          bucket: 1,
          why: "Bir kişinin değerlendirmesi; bilgi değil yorum.",
        },
      ],
    },
    quiz: [
      {
        q: "Bir habere bağlantı eklemek iddianın doğru olduğunu gösterir mi?",
        options: ["Evet, bağlantı yeterlidir", "Hayır, yalnızca kontrol etmeyi kolaylaştırır"],
        correct: 1,
        why: "Bağlantı, bilgiye sonra dönebilmeni sağlar; doğruluğunu ayrıca kontrol etmen gerekir.",
      },
      {
        q: "Hangisi ilk kaynağa en yakındır?",
        options: ["Bir yorumcunun özeti", "Şirketin resmi açıklaması", "Sosyal medya paylaşımı"],
        correct: 1,
        why: "Şirket açıklaması iddianın çıktığı yerdir; diğerleri ona dayanır.",
      },
      {
        q: "“Gelir arttı, bu yüzden hisse yükselecek.” cümlesinde yorum olan kısım hangisi?",
        options: ["Gelir arttı", "Hisse yükselecek"],
        correct: 1,
        why: "Gelir artışı kontrol edilebilir; fiyat beklentisi bir yorumdur.",
      },
    ],
    apply: {
      text: "Bir sonraki sanal işleminde kaynak bağlantısını ekle. Kontrol maddesi işlem formunda seni bekleyecek.",
      href: "/piyasalar?arama=1",
      cta: "Kontrol maddesini kaydet",
      checklist: {
        kind: "source",
        text: "Kararımın dayandığı bilginin kaynak bağlantısını ekleyeceğim.",
      },
    },
  },
  {
    id: "plan",
    track: "karar",
    title: "Bir kararın vadesini ve sınırını belirle",
    minutes: 3,
    intro: "Bir gözlem süresi ile fikrini değiştirecek koşul aynı şey değildir.",
    explain: [
      {
        title: "Vade",
        text: "Düşüncene ne zaman tekrar bakacağını söyler. Örneğin bir ay sonra ya da bir sonraki bilanço açıklamasında.",
      },
      {
        title: "Kontrol koşulu",
        text: "Hangi gözlemde kararını yeniden ele alacağını işlemden önce yazarsın. Ölçülebilir olmalı.",
      },
      {
        title: "Kilitli gerekçe",
        text: "Sonucu öğrendikten sonra eski düşünceni yeniden yazmak kolaydır. Bu yüzden ilk gerekçen kilitlenir, sonradan tarihli not eklenir.",
      },
    ],
    example: {
      kind: "fictional",
      title: "Kordon Enerji (kurgusal şirket) için iki not",
      rows: [
        ["Vade", "Bir ay sonra, çeyrek satış açıklamasında bakacağım"],
        ["Kontrol koşulu", "Açıklanan satış önceki çeyreğin altında kalırsa düşüncemi yeniden ele alacağım"],
      ],
      text: "İkisi birlikte, ne zaman ve neye bakacağını önceden sabitler. Bu bir işlem tavsiyesi değildir.",
    },
    exercise: {
      type: "choice",
      prompt: "Hangisi ölçülebilir bir kontrol koşuludur?",
      options: [
        {
          text: "Kötü giderse satarım.",
          correct: false,
          why: "“Kötü” tanımlı değil; sonradan istediğin gibi yorumlanabilir.",
        },
        {
          text: "Bir sonraki çeyrekte mağaza sayısı açıklanan hedefin altında kalırsa düşüncemi yeniden ele alırım.",
          correct: true,
          why: "Ne zaman ve neye bakacağın belli; sonradan kontrol edebilirsin.",
        },
        {
          text: "İçime sinmezse çıkarım.",
          correct: false,
          why: "His ölçülebilir değil; karar anındaki gerekçeyle karşılaştırılamaz.",
        },
      ],
    },
    quiz: [
      {
        q: "Değerlendirme vadesi neyi söyler?",
        options: ["Ne kadar kazanacağımı", "Düşünceme ne zaman tekrar bakacağımı"],
        correct: 1,
        why: "Vade bir gözlem tarihidir; sonuç hakkında bir şey söylemez.",
      },
      {
        q: "Gerekçe neden işlemden sonra değiştirilemez?",
        options: [
          "Sonucu öğrendikten sonra eski düşünceyi yeniden yazmamak için",
          "Uygulama yavaş çalışmasın diye",
        ],
        correct: 0,
        why: "Geriye dönük yeniden yazma, ne bildiğini olduğundan iyi gösterir. Kilit bunu önler.",
      },
      {
        q: "Kontrol koşulu ne zaman yazılmalı?",
        options: ["İşlemden önce", "Fiyat düşünce"],
        correct: 0,
        why: "Önceden yazılan koşul, sonradan verilecek kararı karar anındaki düşünceye bağlar.",
      },
    ],
    apply: {
      text: "Bir sonraki işleminde çıkış koşulunu yaz. Kontrol maddesi işlem formunda seni bekleyecek.",
      href: "/piyasalar?arama=1",
      cta: "Kontrol maddesini kaydet",
      checklist: {
        kind: "exit",
        text: "Fikrimi değiştirecek koşulu işlemden önce yazacağım.",
      },
    },
  },
  {
    id: "cikis",
    track: "karar",
    title: "Vade gelince çıkış koşulunu takip et",
    minutes: 3,
    intro: "Koşulu yazmak yetmez; vade geldiğinde ona bakıp karşılaştırmak gerekir.",
    explain: [
      {
        title: "Yan yana koy",
        text: "Vade gününde, işlemden önce yazdığın koşulla gerçekte olanı karşılaştır. Koşul gerçekleşti mi?",
      },
      {
        title: "Sonuç, karar kalitesi değildir",
        text: "Fiyatın yükselmesi kararın iyi olduğunu, düşmesi kötü olduğunu tek başına göstermez. Kaynak, vade ve çıkış koşulu yazılı mıydı, ona bak.",
      },
      {
        title: "Silme, not ekle",
        text: "Yeni bir bilgi öğrendiysen kilitli gerekçeyi değiştirme. Yanına tarihli bir not ekle.",
      },
    ],
    example: {
      kind: "fictional",
      title: "Sonuç ve süreç ayrı şeyler (uydurma kararlar)",
      rows: [
        ["Kaynak, vade, çıkış yazılı · fiyat düştü", "İyi süreç, kötü sonuç"],
        ["Söylentiyle alındı · fiyat yükseldi", "Zayıf süreç, iyi sonuç"],
        ["Kaynak, vade, çıkış yazılı · fiyat yükseldi", "İyi süreç, iyi sonuç"],
      ],
      text: "Uygulamadaki karar detayı da bu yüzden “Sonuç” ve “Karar” kutularını ayrı gösterir.",
    },
    exercise: {
      type: "classify",
      prompt: "Her durumu sonuca değil sürece göre değerlendir.",
      buckets: ["İyi süreç", "Zayıf süreç"],
      items: [
        {
          text: "Kaynak, vade ve çıkış koşulu yazılıydı; fiyat %15 düştü.",
          bucket: 0,
          why: "Kayıp kötü süreç anlamına gelmez; karar anındaki hazırlık tam.",
        },
        {
          text: "Bir söylentiyle aldı, fiyat %20 yükseldi.",
          bucket: 1,
          why: "Kazanç şanstan gelmiş olabilir; kaynak yok.",
        },
        {
          text: "Vade geldi ama koşulu kontrol etmedi, not da yazmadı.",
          bucket: 1,
          why: "Takip yapılmadı; kararın neyi öğrettiği kayboldu.",
        },
        {
          text: "Koşul gerçekleşti; tarihli not ekleyip kararı yeniden değerlendirdi.",
          bucket: 0,
          why: "Önceden yazılan koşul takip edildi.",
        },
      ],
    },
    quiz: [
      {
        q: "Fiyatı yükselen bir karar her zaman iyi karar mıdır?",
        options: ["Evet", "Hayır, süreç ayrıca değerlendirilir"],
        correct: 1,
        why: "Sonuç şanstan etkilenebilir; kararın hazırlığı ayrı ölçülür.",
      },
      {
        q: "Vade gününde yeni bir bilgi öğrendin. Ne yaparsın?",
        options: ["Gerekçeyi yeniden yazarım", "Gerekçeyi korur, tarihli not eklerim"],
        correct: 1,
        why: "Kilitli gerekçe karar anındaki düşünceyi saklar; yeni bilgi not olarak eklenir.",
      },
      {
        q: "Çıkış koşulu ne işe yarar?",
        options: [
          "Kararı yeniden ele alacağım gözlemi önceden sabitler",
          "Kârı garanti eder",
        ],
        correct: 0,
        why: "Koşul bir gözlem planıdır; sonucu garanti etmez.",
      },
    ],
    apply: {
      text: "Vadesi gelen bir kararını aç ve yazdığın koşulla karşılaştır. Değerlendirmede “Gerekçen tuttu mu?” sorusunu cevapla.",
      href: "/portfoy?sekme=kararlar",
      cta: "Kararlarıma git",
    },
  },
  // ---------------- Analiz ----------------
  {
    id: "oranlar",
    track: "analiz",
    title: "Temel oranlar: F/K, marj ve borç",
    minutes: 4,
    intro: "Bir oran, iki rakamı aynı ölçekte karşılaştırmanın kısa yoludur.",
    explain: [
      {
        title: "F/K",
        text: "Fiyat ÷ son dört çeyreğin hisse başına kârı. Bugünkü fiyatın kaç yıllık kâra denk geldiğini kabaca gösterir. Zararda olan şirkette anlamlı değildir.",
      },
      {
        title: "Net kâr marjı",
        text: "Net kâr ÷ gelir. Her 100 birim satışın ne kadarının kâr olarak kaldığını gösterir.",
      },
      {
        title: "Borç / özkaynak",
        text: "Uzun vadeli borç ÷ özkaynak. Şirketin ne ölçüde borçla finanse edildiğini gösterir.",
      },
      {
        title: "Aynı bazda hesapla",
        text: "Hisse bölünürse fiyat ve hisse başına kâr aynı bazda olmalı. Aksi hâlde F/K kat kat yanlış çıkar.",
      },
    ],
    example: {
      kind: "real",
      title: "Apple (AAPL) · 01.02.2023",
      rows: [
        ["Kapanış fiyatı", "$145,43"],
        ["F/K", "23,8 kat"],
        ["Net kâr marjı", "%25,3"],
        ["Uzun vadeli borç / özkaynak", "1,95 kat"],
        ["Yıllık satış büyümesi", "%7,8"],
      ],
      text: "Aynı hisse 4'e bölündükten bir gün sonra (01.09.2020) eski hesapta 10,2 kat görünüyordu; hisse başına kâr aynı baza getirilince 40,8 kat çıkar. Oranlar tek başına iyi ya da kötü değildir; geçmişiyle ve benzer şirketlerle birlikte okunur.",
      source: "Yahoo Finance fiyatı, SEC EDGAR finansalları · ders veri kopyası",
    },
    exercise: {
      type: "numeric",
      prompt: "Bu hissenin F/K oranı kaçtır?",
      given: [
        ["Fiyat (bölünmeden sonra)", "$150"],
        ["Bölünmeden önce açıklanan yıllık hisse başına kâr", "$24"],
        ["Bölünme oranı", "4'e 1"],
      ],
      answer: 25,
      tolerance: 0.5,
      unit: "kat",
      solution: "Önce kârı aynı baza getir: 24 ÷ 4 = 6. F/K = 150 ÷ 6 = 25. Bölmeden hesaplasaydın 6,25 çıkardı; uygulamadaki eski hata buydu.",
    },
    quiz: [
      {
        q: "Gelir 200, net kâr 30. Net kâr marjı kaçtır?",
        options: ["%15", "%30", "%6,7"],
        correct: 0,
        why: "30 ÷ 200 = 0,15 → %15.",
      },
      {
        q: "Şirket zarardaysa F/K nasıl okunur?",
        options: ["Çok düşük, yani ucuz", "Anlamlı değildir"],
        correct: 1,
        why: "Negatif kârla bölüm anlamlı bir ölçü vermez; uygulama da “Anlamlı değil” yazar.",
      },
      {
        q: "Borç/özkaynak 2 kat ne demektir?",
        options: [
          "Uzun vadeli borç, özkaynağın iki katı",
          "Şirket iki yılda borcunu öder",
        ],
        correct: 0,
        why: "Oran yalnızca iki büyüklüğü karşılaştırır; ödeme süresi söylemez.",
      },
    ],
    apply: {
      text: "Bir şirketin sayfasını aç ve dört oranı oku. Her oranın yanındaki soru işareti nasıl hesaplandığını gösterir.",
      href: "/piyasalar",
      cta: "Bir şirketin oranlarına bak",
    },
  },
  // ---------------- Risk ----------------
  {
    id: "pay",
    track: "risk",
    title: "Tek bir karar portföyünü ne kadar etkiler?",
    minutes: 2,
    intro: "Pozisyon payı, bir kararın toplam sanal hesabındaki ağırlığıdır.",
    explain: [
      {
        title: "Pay",
        text: "Pozisyon değeri ÷ toplam portföy değeri. Nakit de toplamın içindedir.",
      },
      {
        title: "Etki",
        text: "Pozisyon %10 değişirse toplam yaklaşık pay × %10 değişir. %20 payda bu %2 eder.",
      },
      {
        title: "Puan değil, farkındalık",
        text: "Bu hesap bir dağılım önerisi değildir. Karar anında ne kadar büyüklük taşıdığını görmeni sağlar.",
      },
    ],
    example: {
      kind: "fictional",
      title: "Hesaplama örneği (uydurma rakamlar)",
      rows: [
        ["Toplam portföy", "100 birim"],
        ["Tek pozisyon", "20 birim → pay %20"],
        ["Pozisyon %10 düşerse", "Toplam yaklaşık %2 düşer"],
      ],
      text: "Aynı %10'luk düşüş, %5'lik bir payda toplamı yalnızca %0,5 etkiler.",
    },
    exercise: {
      type: "numeric",
      prompt: "Bu pozisyon %20 düşerse toplam portföy yüzde kaç düşer?",
      given: [
        ["Toplam portföy", "50.000 birim"],
        ["Pozisyon değeri", "12.500 birim"],
      ],
      answer: 5,
      tolerance: 0.05,
      unit: "%",
      solution: "Pay = 12.500 ÷ 50.000 = %25. Etki = %25 × %20 = %5.",
    },
    quiz: [
      {
        q: "Toplam 200, pozisyon 50 birim. Pay kaçtır?",
        options: ["%20", "%25", "%50"],
        correct: 1,
        why: "50 ÷ 200 = 0,25 → %25.",
      },
      {
        q: "%10 payındaki bir pozisyon %30 düşerse toplam yaklaşık ne kadar düşer?",
        options: ["%3", "%10", "%30"],
        correct: 0,
        why: "%10 × %30 = %3.",
      },
      {
        q: "Toplam portföy değeri hesaplanırken nakit dahil edilir mi?",
        options: ["Evet", "Hayır"],
        correct: 0,
        why: "Nakit de hesabın parçasıdır; pay buna göre hesaplanır.",
      },
    ],
    apply: {
      text: "Portföyündeki her pozisyonun payını kontrol et. Kontrol maddesi bir sonraki işleminde hatırlatılacak.",
      href: "/portfoy",
      cta: "Kontrol maddesini kaydet",
      checklist: {
        kind: "size",
        text: "İşlemden sonra pozisyonumun portföydeki yüzde payını kontrol edeceğim.",
      },
    },
  },
  {
    id: "cesitlendirme",
    track: "risk",
    title: "Çeşitlendirme: tek hisse ile sepet arasındaki fark",
    minutes: 3,
    intro: "Farklı hareket eden varlıkları bir araya koymak toplam dalgalanmayı azaltabilir.",
    explain: [
      {
        title: "Tek hisse riski",
        text: "Bir şirkete özgü kötü bir haber o hisseyi çok etkiler. Sepette ise etkisi payı kadardır.",
      },
      {
        title: "Sayı değil, çeşit",
        text: "Aynı sektördeki beş hisse çoğu zaman birlikte hareket eder. Farklı sektörler birbirini daha çok dengeler.",
      },
      {
        title: "Azaltır, yok etmez",
        text: "Piyasanın genel düşüşü çeşitlendirmeyle ortadan kalkmaz. Sepet de düşebilir.",
      },
    ],
    example: {
      kind: "real",
      title: "Oynaklık · 01.2017–11.2026, aylık",
      rows: [
        ["Tek bir hisse (469 hissenin ortancası)", "yıllık %28,1"],
        ["469 hissenin eşit ağırlıklı sepeti", "yıllık %16,5"],
      ],
      text: "Aynı hisselerden oluşan sepetin dalgalanması, tipik bir tek hisseninkinin yaklaşık %60'ı kadar. Sepet de 2020 ve 2022'de değer kaybetti; risk azaldı, kaybolmadı.",
      source: "Yahoo Finance aylık düzeltilmiş fiyatlar · ders veri kopyası, verisi tam olan 469 hisse",
    },
    exercise: {
      type: "choice",
      prompt: "Hangi sanal portföy daha çeşitlidir?",
      options: [
        {
          text: "Beş teknoloji hissesi, eşit paylarla",
          correct: false,
          why: "Hisse sayısı beş ama hepsi aynı sektörden; birlikte hareket edebilirler.",
        },
        {
          text: "Beş farklı sektörden beş hisse, eşit paylarla",
          correct: true,
          why: "Farklı sektörler aynı habere farklı tepki verebilir.",
        },
        {
          text: "Tek bir hisse, %100 payla",
          correct: false,
          why: "Bütün sonuç tek şirkete bağlı.",
        },
      ],
    },
    quiz: [
      {
        q: "Çeşitlendirme piyasa genelindeki bir düşüşü ortadan kaldırır mı?",
        options: ["Evet", "Hayır, yalnızca şirkete özgü riski azaltır"],
        correct: 1,
        why: "Bütün hisseler birlikte düşerse sepet de düşer.",
      },
      {
        q: "Aynı sektörden on hisse almak neden sınırlı çeşitlendirme sağlar?",
        options: ["Hisse sayısı az olduğu için", "Birlikte hareket etme eğiliminde oldukları için"],
        correct: 1,
        why: "Çeşitlendirmenin etkisi hisselerin ne kadar farklı hareket ettiğine bağlıdır.",
      },
      {
        q: "Örnekte sepetin yıllık oynaklığı tek hisseninkine göre nasıldı?",
        options: ["Daha yüksek", "Daha düşük, yaklaşık %60'ı kadar", "Aynı"],
        correct: 1,
        why: "%16,5 ile %28,1: aynı dönem ve aynı 469 hisse.",
      },
    ],
    apply: {
      text: "Portföyündeki pozisyonların hangi sektörlerden olduğuna ve paylarına bak.",
      href: "/portfoy",
      cta: "Portföyümün dağılımına bak",
    },
  },
];

export const topicById = (id: string) => TOPICS.find((t) => t.id === id);
