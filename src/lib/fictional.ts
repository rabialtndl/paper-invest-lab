import "server-only";
import type { MarketSnapshot } from "./model";
import scenario from "./fictional-scenario.json";
import { fictionalDate, FICTIONAL_START_DATE } from "./fictional-scenario";
import { fictionalCandles } from "./fictional-candles";

// Server-only scenario facade. The client imports the calendar, never this data.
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
] as const;
export function fictionalSnapshot(date = FICTIONAL_START_DATE): MarketSnapshot {
  const asOf = fictionalDate(date);
  const end = scenario.dates.indexOf(asOf);
  const visibleDates = scenario.dates.slice(0, end + 1);
  const cutoff = `${asOf}T23:59:59.999Z`;
  const index = scenario.closes.index;
  return {
    dataMode: "fictional",
    asOf,
    comparisonByDate: Object.fromEntries(
      visibleDates.map((day, i) => [day, (index[end] / index[i] - 1) * 100]),
    ),
    companies: definitions.map((c) => {
      const prices = scenario.closes[c.ticker];
      const series = visibleDates.map((day, i) => ({
        date: day,
        close: prices[i],
        adjustedClose: prices[i],
      }));
      const quote = series.at(-1)!;
      const previousQuote = series.at(-2) ?? quote;
      return {
        ...c,
        price: quote.close,
        change: (quote.close / previousQuote.close - 1) * 100,
        quote,
        previousQuote,
        series,
        candles: fictionalCandles(
          c.ticker,
          visibleDates,
          prices.slice(0, end + 1),
        ),
        news: scenario.news
          .filter((n) => n.ticker === c.ticker && n.published <= cutoff)
          .toReversed()
          .map((n) => ({ ...n, publisher: "Kurgusal haber", url: "" })),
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
