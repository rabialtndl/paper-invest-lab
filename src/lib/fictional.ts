import type { MarketSnapshot } from "./model";

const definitions = [
  {
    ticker: "ANDMK",
    name: "Anadolu Market",
    sector: "Perakende",
    price: 123.1,
    change: 0.57,
    growth: 52,
    margin: 3.1,
    debt: 0.4,
    pe: 15,
    description:
      "Gıda ve ev ihtiyaçları satan kurgusal bir market zinciri. Gelirinin büyük bölümünü mağaza satışlarından elde eder.",
  },
  {
    ticker: "BGZSW",
    name: "Boğaz Yazılım",
    sector: "Yazılım",
    price: 45.8,
    change: 1.55,
    growth: 38,
    margin: 19,
    debt: 0.2,
    pe: 22,
    description:
      "Şirketler için iş yönetimi yazılımı geliştiren kurgusal bir şirket. Abonelik ve destek hizmetlerinden gelir elde eder.",
  },
  {
    ticker: "KRDEN",
    name: "Karadeniz Enerji",
    sector: "Enerji",
    price: 40.2,
    change: -1.83,
    growth: 55,
    margin: 9,
    debt: 1.8,
    pe: 8,
    description:
      "Elektrik santralleri kuran ve işleten kurgusal bir şirket. Ürettiği elektriğin satışından gelir elde eder.",
  },
];
export function fictionalSnapshot(date: string): MarketSnapshot {
  return {
    dataMode: "fictional",
    asOf: date,
    companies: definitions.map((c, i) => {
      const series = Array.from({ length: 91 }, (_, n) => {
        const d = new Date(`${date}T12:00:00Z`);
        d.setUTCDate(d.getUTCDate() - 90 + n);
        const close = Number(
          (
            c.price *
            (1 - (90 - n) / 900 + Math.sin(n * 0.45 + i) * 0.015)
          ).toFixed(2),
        );
        return {
          date: d.toISOString().slice(0, 10),
          close,
          adjustedClose: close,
        };
      });
      series[90] = { date, close: c.price, adjustedClose: c.price };
      const previousQuote = {
        date: series[89].date,
        close: c.price / (1 + c.change / 100),
        adjustedClose: c.price / (1 + c.change / 100),
      };
      return {
        ...c,
        quote: series[90],
        previousQuote,
        series,
        news: [],
        metrics: [
          {
            label: "Satış büyümesi",
            value: c.growth,
            suffix: "%",
            explanation:
              "Satışların önceki yıla göre değişimi. Kurgusal örnek; enflasyondan arındırılmamıştır.",
          },
          {
            label: "Net kâr marjı",
            value: c.margin,
            suffix: "%",
            explanation:
              "Her 100 lira satışın ne kadarının net kâr olarak kaldığını gösterir.",
          },
          {
            label: "Uzun vadeli borç / özkaynak",
            value: c.debt,
            suffix: "kat",
            explanation: "Uzun vadeli borcun şirketin özkaynağına oranıdır.",
          },
          {
            label: "Fiyat / kazanç",
            value: c.pe,
            suffix: "kat",
            explanation:
              "Fiyatın hisse başına yıllık kâra oranıdır; tek başına bir karar ölçütü değildir.",
          },
        ],
      };
    }),
  };
}
