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
];

export const topicById = (id: string) => TOPICS.find((t) => t.id === id);
