import type { ChecklistKind, DecisionRecord } from "./model";
export const lessons: {
  id: string;
  title: string;
  kind: ChecklistKind;
  duration: string;
  intro: string;
  paragraphs: string[];
  checklist: string;
}[] = [
  {
    id: "kaynak",
    title: "Bir iddiayı kaynağına kadar izle",
    kind: "source",
    duration: "2 dk",
    intro: "Bir haber, bir yorum ve bir şirket açıklaması aynı şey değildir.",
    paragraphs: [
      "Kararın bir bilgiye dayanıyorsa, bilginin nereden geldiğini not etmek daha sonra dönüp kontrol etmeyi kolaylaştırır. Kaynak bağlantısının olması, iddianın doğru olduğunu tek başına göstermez.",
      "Önce yayın tarihine ve kaynağın kim olduğuna bak. Haberin kendisi ile habere yapılan yorumu ayır. Kendi cümlenle hangi iddiaya dayandığını yaz.",
      "Örneğin kurgusal bir şirketin yeni mağaza açtığını okudun. “Yeni mağaza sayısı” açıklamada geçen bilgi; bunun satışlara etkisi ise ayrıca gözlemlemen gereken bir düşüncedir.",
    ],
    checklist: "Kararımın dayandığı bilginin kaynak bağlantısını ekleyeceğim.",
  },
  {
    id: "plan",
    title: "Bir kararın vadesini ve sınırını belirle",
    kind: "exit",
    duration: "3 dk",
    intro:
      "Bir gözlem süresi ve fikrini değiştirecek koşul, aynı şey değildir.",
    paragraphs: [
      "Değerlendirme vadesi, düşüncene tekrar ne zaman bakacağını söyler. Çıkış planı ise hangi koşulda kararını yeniden ele alacağını kendi sözlerinle kaydeder.",
      "Sonucu bildikten sonra eski düşünceni yeniden yazmak kolaydır. Bu yüzden ilk gerekçen kilitlidir; sonradan öğrendiklerini tarihli notlarla yanına eklersin.",
      "Kurgusal örnek: “Bir ay sonra şirketin mağaza sayısı açıklamasına bakacağım” bir vadedir. “Açıklanan mağaza sayısı beklediğimden farklıysa düşüncemi yeniden ele alacağım” ise bir kontrol koşuludur. Bu bir işlem tavsiyesi değildir.",
    ],
    checklist: "Fikrimi değiştirecek koşulu işlemden önce yazacağım.",
  },
  {
    id: "pay",
    title: "Tek bir karar portföyünü ne kadar etkiler?",
    kind: "size",
    duration: "2 dk",
    intro: "Pozisyon payı, bir kararın toplam sanal hesabındaki ağırlığıdır.",
    paragraphs: [
      "Bir pozisyonun değeri toplam sanal portföy değerine bölündüğünde pozisyonun yüzde payı bulunur. Nakit de toplam portföy değerine dahildir.",
      "Kurgusal bir örnekte toplam değer 100 birim, tek pozisyon 20 birimse payı %20 olur. Bu pozisyonun değerindeki %10 değişim, diğer her şey aynı kalırsa toplamı yaklaşık %2 etkiler.",
      "Bu hesap bir dağılım önerisi veya iyi/kötü puanı değildir. Amaç, karar anında taşıdığın büyüklüğü fark edip kendi değerlendirmeni yapmandır.",
    ],
    checklist:
      "İşlemden sonra pozisyonumun portföydeki yüzde payını kontrol edeceğim.",
  },
];
export function lessonForDecision(d: DecisionRecord) {
  return !d.source || d.reasonType === "Duyum"
    ? lessons[0]
    : !d.exitPlan
      ? lessons[1]
      : lessons[2];
}
