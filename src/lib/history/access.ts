import type { Company, MarketSnapshot, Quote } from "../model";
import {
  blockingDistribution,
  shareBasisDivisor,
  type SplitRow,
} from "./split-basis";
export type PriceRow = [
  date: string,
  close: number,
  adjustedClose: number,
  open?: number,
  high?: number,
  low?: number,
];
export type FundamentalRow = [
  concept: string,
  periodEnd: string,
  filed: string,
  value: number,
];
export interface HistoryCompany {
  ticker: string;
  name: string;
  sector: string;
  prices: PriceRow[];
  annual: FundamentalRow[];
  quarterly: FundamentalRow[];
  news: [published: string, publisher: string, url: string][];
  /** Yahoo bölünme ve spin-off oranları; `close` bunlara göre düzeltilmiştir. */
  splits?: SplitRow[];
}
export const START_MIN = "2016-01-04",
  START_MAX = "2025-11-28",
  END_DATE = "2026-11-27";
export function validDate(date: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, 10) === date
  );
}
export function validateStartDate(date: string) {
  if (!validDate(date) || date < START_MIN || date > START_MAX)
    throw new Error("Başlangıç tarihi 04.01.2016–28.11.2025 arasında olmalı.");
}
export function forwardTarget(
  current: string,
  requested: string,
  end?: string,
) {
  if (!validDate(requested)) throw new Error("Geçersiz simülasyon tarihi.");
  const target = end && requested > end ? end : requested;
  if (target <= current)
    throw new Error(
      "Zaman yalnız ileri alınabilir; veri kopyasının sonuna ulaşmış olabilirsin.",
    );
  return target;
}
export function snapForward(date: string, sessions: string[], start = false) {
  if (start) validateStartDate(date);
  if (!validDate(date) || date < START_MIN || date > END_DATE)
    throw new Error("Tarih veri aralığının dışında.");
  const next = sessions.find((d) => d >= date);
  if (!next || next > END_DATE)
    throw new Error("Bu tarihten sonra kullanılabilir işlem günü yok.");
  return next;
}
/** Restatements are selected *after* the publication cutoff, never before it. */
export function asOfFilings(
  rows: FundamentalRow[],
  asOf: string,
): FundamentalRow[] {
  const latest = new Map<string, FundamentalRow>();
  for (const row of rows) {
    if (row[2] > asOf || row[1] > asOf) continue;
    const key = `${row[0]}:${row[1]}`,
      prior = latest.get(key);
    if (!prior || row[2] >= prior[2]) latest.set(key, row);
  }
  return [...latest.values()].sort((a, b) => a[1].localeCompare(b[1]));
}
const daysBetween = (a: string, b: string) =>
  (Date.parse(b) - Date.parse(a)) / 86400000;
export function trailingEPS(
  annual: FundamentalRow[],
  quarterly: FundamentalRow[],
) {
  const yearly = annual.filter((r) => r[0] === "eps_diluted");
  const quarters = quarterly.filter((r) => r[0] === "eps_diluted");
  const lastAnnual = yearly.at(-1);
  // With SEC's standalone-quarter data, Q4 is often absent. Derive Q4 only
  // when the same-year Q1–Q3 are present; otherwise don't estimate it.
  const standalone = [...quarters];
  for (const year of yearly) {
    if (standalone.some((q) => q[1] === year[1])) continue;
    const firstThree = quarters.filter(
      (q) =>
        daysBetween(q[1], year[1]) > 20 && daysBetween(q[1], year[1]) < 300,
    );
    if (
      firstThree.length === 3 &&
      firstThree.every(
        (q, i) =>
          i === 0 ||
          (daysBetween(firstThree[i - 1][1], q[1]) >= 65 &&
            daysBetween(firstThree[i - 1][1], q[1]) <= 115),
      )
    ) {
      standalone.push([
        "eps_diluted",
        year[1],
        year[2],
        year[3] - firstThree.reduce((s, q) => s + q[3], 0),
      ]);
    }
  }
  const four = standalone.sort((a, b) => a[1].localeCompare(b[1])).slice(-4);
  if (
    four.length === 4 &&
    four.every(
      (q, i) =>
        i === 0 ||
        (daysBetween(four[i - 1][1], q[1]) >= 65 &&
          daysBetween(four[i - 1][1], q[1]) <= 115),
    )
  )
    return four.reduce((s, q) => s + q[3], 0);
  return lastAnnual?.[3] ?? null;
}
function metrics(
  company: HistoryCompany,
  asOf: string,
  quote: Quote,
): Company["metrics"] {
  const annual = asOfFilings(company.annual, asOf),
    quarterly = asOfFilings(company.quarterly, asOf);
  const revenues = annual.filter((r) => r[0] === "revenue"),
    revenue = revenues.at(-1),
    previous = revenues.at(-2);
  const growth =
    revenue &&
    previous &&
    previous[3] !== 0 &&
    daysBetween(previous[1], revenue[1]) >= 330 &&
    daysBetween(previous[1], revenue[1]) <= 400
      ? (revenue[3] / previous[3] - 1) * 100
      : null;
  const income = annual.find(
    (r) => r[0] === "net_income" && r[1] === revenue?.[1],
  );
  const margin =
    revenue && income && revenue[3] !== 0
      ? (income[3] / revenue[3]) * 100
      : null;
  const combined = asOfFilings([...annual, ...quarterly], asOf),
    debt = combined
      .filter((r) => r[0] === "long_term_debt")
      .toReversed()
      .find((d) =>
        combined.some((e) => e[0] === "equity" && e[1] === d[1] && e[3] !== 0),
      );
  const equity = combined.find((r) => r[0] === "equity" && r[1] === debt?.[1]);
  const ratio = debt && equity && equity[3] !== 0 ? debt[3] / equity[3] : null;
  // Hisse başına kârı fiyatın bölünme bazına getir. Spin-off araya girdiyse
  // satır NaN olur; yalnızca kullanılan satırlar sonucu etkiler.
  const splits = company.splits ?? [];
  let blocked: SplitRow | undefined;
  const onPriceBasis = (rows: FundamentalRow[]) =>
    rows.map((r): FundamentalRow => {
      if (r[0] !== "eps_diluted") return r;
      const divisor = shareBasisDivisor(splits, r[2], asOf);
      if (divisor === null) {
        blocked ??= blockingDistribution(splits, r[2], asOf);
        return [r[0], r[1], r[2], Number.NaN];
      }
      return [r[0], r[1], r[2], r[3] / divisor];
    });
  const eps = trailingEPS(onPriceBasis(annual), onPriceBasis(quarterly));
  const unknown = eps !== null && Number.isNaN(eps);
  return [
    {
      label: "Satış büyümesi (yıllık)",
      value: growth,
      suffix: "%",
      explanation: revenue
        ? `Açıklanmış son iki yıllık gelirin değişimi. Son dönem ${revenue[1]}, açıklanma ${revenue[2]}.`
        : "Bu tarihe kadar yeterli yıllık gelir açıklaması yok.",
    },
    {
      label: "Net kâr marjı",
      value: margin,
      suffix: "%",
      explanation:
        "Aynı yıllık dönemin net kârı / geliri. Her 100 dolarlık gelirin ne kadarının kâr kaldığını gösterir.",
    },
    {
      label: "Uzun vadeli borç / özkaynak",
      value: ratio,
      suffix: "kat",
      explanation: debt
        ? `Son açıklanan eşleşen dönemin borcu / özkaynağı. Dönem ${debt[1]}; gelecekte açıklanan değerler kullanılmaz.`
        : "Bu tarihte eşleşen borç ve özkaynak bilgisi yok.",
    },
    {
      label: "Fiyat / takip eden kazanç",
      value: eps !== null && !unknown && eps > 0 ? quote.close / eps : null,
      suffix: "kat",
      display: unknown
        ? "Hesaplanamadı (spin-off)"
        : eps !== null && eps <= 0
          ? "Anlamlı değil (şirket zararda)"
          : undefined,
      explanation: unknown
        ? `${blocked?.[0] ?? "Bu dönemde"} tarihli spin-off'tan önce açıklanan kâr, ayrılan bölümü de içeren eski şirkete ait. Bugünkü fiyatla karşılaştırılamaz; yeni şirketin dört çeyreği açıklanınca oran yeniden hesaplanır.`
        : "Günün kapanışı / açıklanmış takip eden dört çeyreğin seyreltilmiş hisse başına kârı. Dört çeyrek yoksa son açıklanmış tam yıl kullanılır. Hisse başına kâr, açıklama tarihinden bu yana yapılan bölünmelere göre fiyatla aynı baza getirilir.",
    },
  ];
}
const quoteOf = (r: PriceRow): Quote => ({
  date: r[0],
  close: r[1],
  adjustedClose: r[2],
});
const sectorNames: Record<string, string> = {
  "Information Technology": "Bilgi teknolojileri",
  "Health Care": "Sağlık",
  Financials: "Finans",
  "Consumer Discretionary": "İsteğe bağlı tüketim",
  "Communication Services": "İletişim hizmetleri",
  Industrials: "Sanayi",
  "Consumer Staples": "Temel tüketim",
  Energy: "Enerji",
  Utilities: "Kamu hizmetleri",
  "Real Estate": "Gayrimenkul",
  Materials: "Malzeme",
};
export const emptyNewsText =
  "Bu simülasyon tarihine kadar yayımlanmış haber yok.";
/** Only this facade may turn the private build snapshot into browser-visible data. */
export function historySnapshot(
  raw: HistoryCompany[],
  asOf: string,
  references: string[] = [],
): MarketSnapshot {
  if (!validDate(asOf) || asOf < START_MIN || asOf > END_DATE)
    throw new Error("Geçersiz simülasyon tarihi.");
  const cutoff = `${asOf}T23:59:59.999Z`;
  const visible = raw.map((c) => ({
    ...c,
    prices: c.prices.filter((r) => r[0] <= asOf),
    annual: asOfFilings(c.annual, asOf),
    quarterly: asOfFilings(c.quarterly, asOf),
    news: c.news.filter((n) => n[0] <= cutoff),
  }));
  const companies: Company[] = visible
    .filter((c) => c.prices.length)
    .map((c) => {
      const quote = quoteOf(c.prices.at(-1)!);
      if (quote.date !== asOf)
        throw new Error("Simülasyon tarihi ortak bir işlem günü olmalı.");
      return {
        ticker: c.ticker,
        name: c.name,
        sector: sectorNames[c.sector] ?? "Diğer sektör",
        description: `${c.name}, ${sectorNames[c.sector]?.toLocaleLowerCase("tr-TR") ?? "çeşitli faaliyetler"} alanında çalışan bir ABD şirketidir. Bu prototipteki finansal bilgiler yalnız belirtilen tarihe kadar açıklanan ders veri kopyasından gelir.`,
        quote,
        previousQuote: quoteOf(c.prices.at(-2) ?? c.prices.at(-1)!),
        series: c.prices.slice(-252).map(quoteOf),
        candles: c.prices
          .slice(-252)
          .filter(
            (r) =>
              r[3] !== undefined && r[4] !== undefined && r[5] !== undefined,
          )
          .map((r) => ({
            date: r[0],
            close: r[1],
            open: r[3]!,
            high: r[4]!,
            low: r[5]!,
          })),
        metrics: metrics(c, asOf, quote),
        news: c.news
          .slice(-5)
          .toReversed()
          .map((n) => ({
            published: n[0],
            publisher: n[1],
            title: `${c.ticker} hakkında yayımlanmış haber`,
            url: n[2],
          })),
      };
    });
  const comparisonByDate: Record<string, number | null> = {};
  for (const date of references.filter((d) => validDate(d) && d <= asOf)) {
    const returns = visible.map((c) => {
      const start = c.prices.find((p) => p[0] >= date),
        last = c.prices.at(-1);
      return start && last ? last[2] / start[2] - 1 : null;
    });
    comparisonByDate[date] =
      raw.length === 40 && returns.every((r) => r !== null)
        ? (returns.reduce<number>((s, r) => s + r!, 0) / 40) * 100
        : null;
  }
  return { dataMode: "history", asOf, companies, comparisonByDate };
}
