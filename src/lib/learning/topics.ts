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
  // ---------------- Strateji ----------------
  {
    id: "momentum",
    track: "strateji",
    title: "Momentum: yükselenler yükselmeye devam eder mi?",
    minutes: 4,
    intro: "Momentum, yakın geçmişte en çok yükselen hisseleri seçen ölçülebilir bir kuraldır.",
    explain: [
      {
        title: "Ne ölçer",
        text: "Her hissenin son 12 aylık fiyat değişimini, son ayı dışarıda bırakarak hesaplar. En yüksek değerli N hisse seçilir.",
      },
      {
        title: "Neden son ay hariç",
        text: "Çok kısa vadede fiyatlar tersine dönme eğiliminde olabilir. Akademik tanım bu yüzden 12–1 aylıktır.",
      },
      {
        title: "Bedeli",
        text: "Liste sık değişir; bu, işlem maliyeti demektir. Sert piyasa dönüşlerinde momentum portföyleri büyük düşüşler yaşayabilir.",
      },
    ],
    example: {
      kind: "real",
      title: "Momentum hazır kuralı · 20 hisse, üç aylık, 10 baz puan",
      rows: [
        ["Test dönemi (01.2017–11.2026) yıllık", "%34,1"],
        ["Eşit ağırlık · aynı evren", "%17,4"],
        ["SPY (S&P 500 fonu)", "%14,4"],
        ["En büyük düşüş · momentum", "−%45,0"],
        ["En büyük düşüş · SPY", "−%23,9"],
        ["Keşif dönemi (2005–2016) en büyük düşüş", "−%58,6"],
      ],
      text: "Yüksek getiri, çok daha büyük düşüşlerle birlikte geldi. Evren bugünkü S&P 500 üyeleri olduğu için getiri olduğundan yüksek görünebilir. Geçmişteki bir sonuç gelecek için söz değildir.",
      source: "Strateji Laboratuvarı motoru · ders veri kopyası",
    },
    exercise: {
      type: "order",
      prompt: "Momentum sıralamasının adımlarını doğru sıraya koy.",
      steps: [
        "Her hisse için 12 ay önceki fiyatı bul",
        "Son ayı dışarıda bırakıp 1 ay önceki fiyatı al",
        "Değişimi hesapla: 1 ay önceki ÷ 12 ay önceki − 1",
        "Hisseleri bu değere göre büyükten küçüğe sırala",
        "En üstteki 20 hisseyi eşit ağırlıkla tut",
      ],
      why: "Sıralama yalnızca o güne kadar bilinen fiyatlarla yapılır; sonraki ayın getirisi seçimden sonra gelir.",
    },
    quiz: [
      {
        q: "Momentum 12–1'de son ay neden dışarıda bırakılır?",
        options: [
          "Çok kısa vadede fiyatlar tersine dönme eğiliminde olabildiği için",
          "Son ayın verisi olmadığı için",
        ],
        correct: 0,
        why: "Tanım, kısa vadeli tersine dönme etkisini ayırmak için son ayı dışarıda bırakır.",
      },
      {
        q: "Örnekte momentumun yüksek getirisine ne eşlik etti?",
        options: ["Daha küçük düşüşler", "Daha büyük düşüşler"],
        correct: 1,
        why: "Test döneminde en büyük düşüş −%45,0; SPY'da −%23,9.",
      },
      {
        q: "Geçmişte iyi sonuç veren bir kural gelecekte de aynı sonucu verir mi?",
        options: ["Evet", "Bunun garantisi yoktur"],
        correct: 1,
        why: "Geçmiş test bir gözlemdir; piyasa koşulları değişir.",
      },
    ],
    apply: {
      text: "Momentum hazır kuralını Stratejiler'de keşif döneminde çalıştır. Sonucu, altındaki hayatta kalanlar uyarısıyla birlikte oku.",
      href: "/stratejiler",
      cta: "Stratejiler'de dene",
    },
  },
  {
    id: "quality",
    track: "strateji",
    title: "Quality: kârlı ve borcu az şirketler (ve Value neden yok)",
    minutes: 4,
    intro: "Kalite kuralları şirketleri finansal tablolarındaki ölçülere göre seçer.",
    explain: [
      {
        title: "Kaliteyi nasıl ölçeriz",
        text: "Kârlılık (net kâr ÷ gelir), ROE (net kâr ÷ özkaynak) ve düşük borçluluk (uzun vadeli borç ÷ özkaynak).",
      },
      {
        title: "Açıklanma tarihine dikkat",
        text: "Bir finansal veri ancak açıklandıktan sonraki ayda kurala girer. Böylece test geleceği bilmez.",
      },
      {
        title: "Value neden yok",
        text: "Ucuzluk (F/K, PD/DD) için düzeltilmemiş fiyat ve geçmiş hisse sayısı gerekir. Bu veri setinde yok; tahminle hesaplamak temettü ödeyen hisseleri sahte biçimde ucuz gösterir.",
      },
    ],
    example: {
      kind: "real",
      title: "Quality hazır kuralı · Kârlılık + Düşük borçluluk, 20 hisse",
      rows: [
        ["Test dönemi (01.2017–11.2026) yıllık", "%14,3"],
        ["Eşit ağırlık · aynı evren", "%17,4"],
        ["SPY (S&P 500 fonu)", "%14,4"],
        ["Keşif dönemi (04.2010–12.2016) yıllık", "%10,5"],
        ["Keşif dönemi eşit ağırlık · aynı evren", "%17,5"],
      ],
      text: "Bu dönemlerde bu kalite kuralı kendi evreninin eşit ağırlıklı ortalamasının gerisinde kaldı. Mantıklı görünen bir kuralın testte öne geçeceğinin garantisi yoktur.",
      source: "Strateji Laboratuvarı motoru · ders veri kopyası",
    },
    exercise: {
      type: "classify",
      prompt: "Bu ölçüler bu veri setiyle geçmiş için doğru hesaplanabilir mi?",
      buckets: ["Hesaplanabilir", "Veri gerekiyor"],
      items: [
        { text: "Net kâr ÷ gelir", bucket: 0, why: "İkisi de SEC finansallarında var." },
        { text: "Net kâr ÷ özkaynak (ROE)", bucket: 0, why: "Aynı dönemin net kârı ve özkaynağı var." },
        { text: "Uzun vadeli borç ÷ özkaynak", bucket: 0, why: "İkisi de bilançoda var." },
        {
          text: "503 hissenin geçmişteki F/K oranı",
          bucket: 1,
          why: "Laboratuvarda yalnızca temettüye göre düzeltilmiş fiyat var; geçmişteki gerçek fiyat yok.",
        },
        {
          text: "Piyasa değeri ÷ defter değeri (PD/DD)",
          bucket: 1,
          why: "Geçmiş piyasa değeri için o günkü hisse sayısı ve fiyat gerekir.",
        },
      ],
    },
    quiz: [
      {
        q: "Bir şirketin yıllık finansalları kurala ne zaman girebilir?",
        options: ["Dönem bitince", "Açıklandıktan sonraki ayda"],
        correct: 1,
        why: "Dönem sonunda rakamlar henüz bilinmez; açıklanmadan kullanmak geleceğe bakmak olur.",
      },
      {
        q: "Value bu laboratuvarda neden yok?",
        options: [
          "Value bir işe yaramadığı için",
          "Düzeltilmemiş fiyat ve geçmiş hisse sayısı olmadığı için",
        ],
        correct: 1,
        why: "Sorun yöntemde değil veride; uygun veri gelirse eklenebilir.",
      },
      {
        q: "ROE nasıl hesaplanır?",
        options: ["Net kâr ÷ özkaynak", "Net kâr ÷ gelir", "Borç ÷ özkaynak"],
        correct: 0,
        why: "ROE, özkaynağın ne kadar kâr ürettiğini gösterir.",
      },
    ],
    apply: {
      text: "Quality hazır kuralını dene, sonra Kârlılık yerine ROE seçip iki sonucu karşılaştır.",
      href: "/stratejiler",
      cta: "Stratejiler'de dene",
    },
  },
  {
    id: "fikirden-kurala",
    track: "strateji",
    title: "Algoritmik yatırım: bir fikri test edilebilir kurala çevir",
    minutes: 4,
    intro: "Algoritma, her ay aynı şekilde uygulanabilen yazılı bir kuraldır.",
    explain: [
      {
        title: "Ölçülebilir olmalı",
        text: "“İyi şirketler” ölçülemez. “Net kâr marjı en yüksek 20 şirket” ölçülebilir ve her ay aynı biçimde uygulanır.",
      },
      {
        title: "Önce keşif, sonra kilit",
        text: "Kuralı 2005–2016 verisinde dene ve değiştir. Hazır olunca kilitle.",
      },
      {
        title: "Test bir kez",
        text: "Kilitli kural 2017–2026'da bir kez sınanır. Sonuca bakıp kuralı değiştirmek testi anlamsız kılar.",
      },
      {
        title: "Otomatik işlem değil",
        text: "Laboratuvar geçmiş veride simülasyon yapar; portföyüne ya da gerçek bir hesaba işlem göndermez.",
      },
    ],
    example: {
      kind: "real",
      title: "“Son bir yılda yükselen ve kârlı 20 şirket, üç ayda bir”",
      rows: [
        ["“son bir yıl”", "Momentum 12–1"],
        ["“kârlı”", "Kârlılık"],
        ["“20 şirket”", "20 hisse"],
        ["“üç ay”", "Üç aylık dengeleme"],
        ["Test dönemi yıllık", "%17,3"],
        ["SPY (S&P 500 fonu)", "%14,4"],
        ["Eşit ağırlık · aynı evren", "%18,1"],
      ],
      text: "Kurallı eşleştirici (AI değil) bu cümleyi grubun örnek kuralına çeviriyor. Kural SPY'ın önünde, ama kendi evreninin eşit ağırlıklı ortalamasının gerisinde kaldı: sinyalin katkısı sanıldığından küçük olabilir.",
      source: "Kurallı eşleştirici ve Strateji Laboratuvarı motoru · ders veri kopyası",
    },
    exercise: {
      type: "order",
      prompt: "Bir fikri sınamanın adımlarını sıraya koy.",
      steps: [
        "Fikri tek cümleyle yaz",
        "Ölçülebilir bir sinyale çevir",
        "Keşif döneminde dene",
        "Kuralı kilitle",
        "Test döneminde bir kez sına",
        "Sonucu yanlılıklarla birlikte yorumla",
      ],
      why: "Kilitlemeden önce test sonucuna bakmak, kuralı geleceği bilerek seçmek olur.",
    },
    quiz: [
      {
        q: "Hangisi ölçülebilir bir kuraldır?",
        options: ["Geleceği parlak şirketler", "Son 12 ayda en çok yükselen 20 hisse"],
        correct: 1,
        why: "İkincisi her ay aynı biçimde, yalnızca bilinen veriyle uygulanabilir.",
      },
      {
        q: "Test sonucunu gördükten sonra kuralı değiştirip yeniden test etmek neden sorunludur?",
        options: ["Test dönemi de bir arama alanına dönüşür", "Uygulama yavaşlar"],
        correct: 0,
        why: "Çok deneme, şans eseri iyi görünen bir kuralı seçme olasılığını artırır.",
      },
      {
        q: "Laboratuvarda kilitlenen kural ne yapar?",
        options: ["Hesabımda otomatik işlem yapar", "Yalnızca geçmiş veride simülasyon yapar"],
        correct: 1,
        why: "Laboratuvar portföyü ve simülasyon gününü değiştirmez.",
      },
    ],
    apply: {
      text: "Kendi fikrini Stratejiler'deki “Fikrini kurala çevir” kutusuna yaz, önerilen kuralı incele ve keşif döneminde dene.",
      href: "/stratejiler",
      cta: "Fikrimi kurala çevir",
    },
  },
  // ---------------- Test ve performans ----------------
  {
    id: "sharpe",
    track: "test",
    title: "Sharpe oranı ve en büyük düşüş",
    minutes: 4,
    intro: "Aynı getiriyi daha az dalgalanmayla elde etmek, aynı şey değildir.",
    explain: [
      {
        title: "Getiri tek başına yetmez",
        text: "İki kural aynı getiriyi verebilir; biri yol boyunca çok daha sert iniş çıkış yaşar.",
      },
      {
        title: "Sharpe",
        text: "(Yıllık getiri − risksiz faiz) ÷ yıllık oynaklık. Alınan her birim risk için ne kadar ek getiri geldiğini gösterir. Laboratuvar risksiz faiz olarak 3 aylık ABD hazine faizini kullanır.",
      },
      {
        title: "En büyük düşüş",
        text: "Bir zirveden sonraki en derin kayıp. Kağıt üstünde iyi görünen bir kuralın yaşanması en zor kısmıdır.",
      },
    ],
    example: {
      kind: "real",
      title: "Grubun kuralı ve SPY · test dönemi 01.2017–11.2026",
      rows: [
        ["Yıllık getiri · kural / SPY", "%17,3 / %14,4"],
        ["Yıllık oynaklık · kural / SPY", "%19,8 / %15,4"],
        ["Sharpe · kural / SPY", "0,79 / 0,79"],
        ["En büyük düşüş · kural / SPY", "−%28,0 / −%23,9"],
      ],
      text: "Kural SPY'dan daha çok getirdi ama daha çok dalgalandı ve daha derin düştü. Risk başına getiri neredeyse aynı çıktı.",
      source: "Strateji Laboratuvarı motoru · ders veri kopyası",
    },
    exercise: {
      type: "numeric",
      prompt: "Bu kuralın Sharpe oranı kaçtır?",
      given: [
        ["Yıllık getiri", "%12"],
        ["Risksiz faiz", "%2"],
        ["Yıllık oynaklık", "%20"],
      ],
      answer: 0.5,
      tolerance: 0.01,
      unit: "",
      solution: "(12 − 2) ÷ 20 = 0,5.",
    },
    quiz: [
      {
        q: "Risksiz faiz %0. A: getiri %10, oynaklık %10. B: getiri %14, oynaklık %28. Hangisinin Sharpe'ı yüksek?",
        options: ["A (1,0)", "B (0,5)"],
        correct: 0,
        why: "A: 10 ÷ 10 = 1,0. B: 14 ÷ 28 = 0,5. B daha çok getiriyor ama risk başına daha az.",
      },
      {
        q: "En büyük düşüş neyi ölçer?",
        options: ["Bir zirveden sonraki en derin kaybı", "Ortalama aylık kaybı"],
        correct: 0,
        why: "Zirveden dibe en büyük yüzde kayıptır.",
      },
      {
        q: "Örnekte kural SPY'dan fazla getirdi. Risk başına getirisi nasıldı?",
        options: ["Çok daha iyi", "Neredeyse aynı"],
        correct: 1,
        why: "İkisinin Sharpe'ı da 0,79.",
      },
    ],
    apply: {
      text: "Stratejiler'de bir test sonucunun Sharpe ve en büyük düşüş satırlarını SPY ile karşılaştır.",
      href: "/stratejiler",
      cta: "Bir sonucu oku",
    },
  },
  {
    id: "maliyet",
    track: "test",
    title: "İşlem maliyeti ve devir",
    minutes: 3,
    intro: "Her alım satım küçük bir bedel öder; sık işlem yapan kurallarda bu bedel birikir.",
    explain: [
      {
        title: "Baz puan",
        text: "1 baz puan = %0,01. 10 baz puan = %0,10. Alış ve satış ayrı ayrı sayılır.",
      },
      {
        title: "Devir",
        text: "Portföyün yılda ne kadarının el değiştirdiği. Yıllık maliyet yaklaşık devir × baz puandır.",
      },
      {
        title: "Sık dengeleme",
        text: "Aylık dengeleme sinyali daha taze tutar ama daha çok işlem demektir. Fazladan işlem getiriden düşer.",
      },
    ],
    example: {
      kind: "real",
      title: "Grubun kuralı · test dönemi 01.2017–11.2026",
      rows: [
        ["Maliyetsiz yıllık getiri", "%17,7"],
        ["10 baz puan maliyetle", "%17,3"],
        ["Yıllık devir · üç aylık dengeleme", "3,5 kat"],
        ["Yıllık devir · aylık dengeleme", "6,4 kat"],
        ["Aylık dengelemede maliyetli getiri", "%16,3"],
      ],
      text: "10 baz puan bu kuralda yılda yaklaşık 0,4 puan götürdü. Aylık dengelemede devir neredeyse ikiye katlandı ve maliyetli getiri düştü.",
      source: "Strateji Laboratuvarı motoru · ders veri kopyası",
    },
    exercise: {
      type: "numeric",
      prompt: "Yılda yaklaşık kaç yüzde puan maliyet oluşur?",
      given: [
        ["Yıllık devir", "4 kat"],
        ["Her yön için maliyet", "10 baz puan"],
      ],
      answer: 0.4,
      tolerance: 0.02,
      unit: "puan",
      solution: "4 × 10 baz puan = 40 baz puan = yılda yaklaşık 0,4 yüzde puan.",
    },
    quiz: [
      {
        q: "10 baz puan yüzde kaçtır?",
        options: ["%0,10", "%1", "%10"],
        correct: 0,
        why: "1 baz puan %0,01'dir.",
      },
      {
        q: "Örnekte aylık dengelemeye geçmek ne yaptı?",
        options: ["Devri artırdı, maliyetli getiriyi düşürdü", "Maliyeti sıfırladı"],
        correct: 0,
        why: "Devir 3,5 kattan 6,4 kata çıktı; maliyetli getiri %17,3'ten %16,3'e indi.",
      },
      {
        q: "Laboratuvar maliyetsiz sonucu neden ayrıca gösterir?",
        options: ["Maliyetin etkisini görebilmek için", "Daha iyi göründüğü için"],
        correct: 0,
        why: "İki sonuç arasındaki fark, maliyetin ne kadar götürdüğünü gösterir.",
      },
    ],
    apply: {
      text: "Bir kuralı 0 ve 20 baz puanla ayrı ayrı keşfet. Maliyetli ve maliyetsiz görünüm düğmesiyle farkı gör.",
      href: "/stratejiler",
      cta: "Maliyeti değiştirerek dene",
    },
  },
  {
    id: "yanlilik",
    track: "test",
    title: "Yanlılıklar: geçmiş test neyi söylemez?",
    minutes: 4,
    intro: "Bir geçmiş test, kurulduğu veri ve yöntem kadar güvenilirdir.",
    explain: [
      {
        title: "Hayatta kalanlar",
        text: "Evren bugünkü S&P 500 üyeleri. Batan ya da endeksten çıkan şirketler yok; bu yüzden geçmiş getiriler olduğundan yüksek görünür.",
      },
      {
        title: "Geleceğe bakma",
        text: "O gün bilinmeyen bir veriyi kullanmak. Laboratuvar finansalları ancak açıklandıktan sonraki aydan itibaren kullanır.",
      },
      {
        title: "Çok deneme",
        text: "Yüz kural denersen biri şans eseri iyi görünür. Laboratuvar bu yüzden denediğin varyasyon sayısını gösterir ve testi kilitli kurala bağlar.",
      },
    ],
    example: {
      kind: "real",
      title: "Grubun kuralı · aynı kural, farklı dönem",
      rows: [
        ["Keşif dönemi (04.2010–12.2016) yıllık", "%11,9"],
        ["Test dönemi (01.2017–11.2026) yıllık", "%17,3"],
        ["Test dönemi · aynı evrenin eşit ağırlığı", "%18,1"],
        ["Hayatta kalanlar etkisi (ders verisi ölçümü)", "yılda ≈7 puan"],
      ],
      text: "Dönem değişince sonuç da değişti. Üstelik aynı yanlı evrenin eşit ağırlıklı ortalaması kuralın önünde: bu evrende iyi görünmek kolay.",
      source: "Strateji Laboratuvarı motoru; hayatta kalanlar ölçümü AD49F ders veri paketinden",
    },
    exercise: {
      type: "classify",
      prompt: "Her durumu hangi yanlılık açıklar?",
      buckets: ["Hayatta kalanlar", "Geleceğe bakma", "Çok deneme"],
      items: [
        {
          text: "Test yalnızca bugün hâlâ endekste olan şirketlerle yapıldı.",
          bucket: 0,
          why: "Geçmişte çıkan şirketler dışarıda kaldı.",
        },
        {
          text: "Mart'ta açıklanan bilanço Ocak ayındaki seçimde kullanıldı.",
          bucket: 1,
          why: "Ocak'ta bu bilgi henüz bilinmiyordu.",
        },
        {
          text: "50 farklı kural denendi, yalnızca en iyisi rapor edildi.",
          bucket: 2,
          why: "En iyi sonuç şanstan gelmiş olabilir.",
        },
        {
          text: "Batan şirketler veri setinde yer almıyor.",
          bucket: 0,
          why: "Kaybedenler eksik olunca ortalama yükselir.",
        },
        {
          text: "Kural, test sonucuna bakılarak üç kez değiştirildi.",
          bucket: 2,
          why: "Test dönemi bir arama alanına dönüştü.",
        },
      ],
    },
    quiz: [
      {
        q: "Laboratuvar geleceğe bakmayı nasıl önler?",
        options: [
          "Finansalları açıklandıktan sonraki aydan itibaren kullanarak",
          "Veriyi rastgele karıştırarak",
        ],
        correct: 0,
        why: "Seçim yalnızca o ay bilinen bilgiyle yapılır.",
      },
      {
        q: "Hayatta kalanlar yanlılığı getiriyi nasıl etkiler?",
        options: ["Olduğundan yüksek gösterir", "Olduğundan düşük gösterir"],
        correct: 0,
        why: "Kaybeden şirketler eksik olduğu için.",
      },
      {
        q: "Varyasyon sayacı neden gösterilir?",
        options: ["Ne kadar çok deneme yapıldığını görmek için", "Puan toplamak için"],
        correct: 0,
        why: "Deneme sayısı arttıkça iyi bir sonucun şans olma olasılığı artar.",
      },
    ],
    apply: {
      text: "Stratejiler'de bir sonucun altındaki “Bu test neyi söylemez?” bölümünü oku ve varyasyon sayını kontrol et.",
      href: "/stratejiler",
      cta: "Yanlılık panelini oku",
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
