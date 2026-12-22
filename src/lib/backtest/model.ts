export type Signal =
  | "momentum"
  | "lowVolatility"
  | "profitability"
  | "roe"
  | "lowLeverage";
export type Concept = "net_income" | "revenue" | "long_term_debt" | "equity";
export type Fact = [period: string, filed: string, value: number];
export interface StockData {
  ticker: string;
  name: string;
  sector: string;
  prices: (number | null)[];
  funds: Partial<Record<Concept, Fact[]>>;
}
export interface BacktestData {
  months: string[];
  stocks: StockData[];
  spy: number[];
  riskFreeAnnualPct: number[];
}
export interface Rule {
  sector: string;
  signals: Signal[];
  topN: number;
  rebalance: "monthly" | "quarterly";
  costBps: number;
  /**
   * Yalnız tüm evrende: her sinyal hissenin kendi GICS sektöründeki yüzdelik
   * sırasıyla ölçülür. Yoksa veya false ise eski kural kimliği aynen korunur.
   */
  sectorNeutral?: boolean;
}
export const SIGNALS: { id: Signal; title: string; detail: string }[] = [
  {
    id: "momentum",
    title: "Momentum 12–1",
    detail:
      "Son ay hariç, önceki 12 aylık pencerenin düzeltilmiş fiyat değişimi.",
  },
  {
    id: "lowVolatility",
    title: "Düşük oynaklık (12 ay)",
    detail: "Son 12 aylık getirinin standart sapması düşük olanlar.",
  },
  {
    id: "profitability",
    title: "Kârlılık",
    detail:
      "Son açıklanan yıllık net kâr / gelir. Geliri eksik veya sıfır/negatif şirketler dışlanır.",
  },
  {
    id: "roe",
    title: "Özkaynak kârlılığı (ROE)",
    detail:
      "Son açıklanan yıllık net kâr / aynı dönemin özkaynağı. Özkaynağı eksik veya sıfır/negatif şirketler dışlanır.",
  },
  {
    id: "lowLeverage",
    title: "Düşük borçluluk",
    detail:
      "Uzun vadeli borç / özkaynak. Özkaynağı eksik veya sıfır/negatif şirketler dışlanır.",
  },
];
/**
 * Veri geldiğinde eklenecek sinyaller. Ekranda seçilemez satır olarak
 * görünür; hesap yazılmaz. Eklemek için: Signal türüne id, SIGNALS'a tanım,
 * engine.ts signalValue'ya hesap ve repository'ye gereken veri.
 */
export const PLANNED_SIGNALS: { id: string; title: string; missing: string }[] = [
  {
    id: "value",
    title: "Value (ucuzluk: F/K, PD/DD)",
    missing:
      "Veri gerekiyor: yalnızca temettü ve bölünmeye göre düzeltilmiş fiyat var. Düzeltilmemiş fiyat ve tarihsel hisse sayısı olmadan geçmişteki F/K ya da PD/DD doğru hesaplanamaz; temettü ödeyen hisseler sahte biçimde ucuz görünür.",
  },
];
/** Hazır kurallar: kullanıcı seçer, istediği gibi değiştirebilir. */
export const PRESETS: { id: string; title: string; detail: string; rule: Rule }[] = [
  {
    id: "momentum",
    title: "Momentum",
    detail: "Son bir yılda (son ay hariç) en çok yükselen 20 hisse",
    rule: { sector: "all", signals: ["momentum"], topN: 20, rebalance: "quarterly", costBps: 10 },
  },
  {
    id: "quality",
    title: "Quality",
    detail: "Kârlı ve borcu az 20 şirket",
    rule: { sector: "all", signals: ["lowLeverage", "profitability"], topN: 20, rebalance: "quarterly", costBps: 10 },
  },
  {
    id: "momentum-quality",
    title: "Momentum + Kârlılık",
    detail: "Grubun örnek stratejisi",
    rule: { sector: "all", signals: ["momentum", "profitability"], topN: 20, rebalance: "quarterly", costBps: 10 },
  },
  {
    id: "momentum-quality-sector",
    title: "Momentum + Kârlılık · sektör içinde",
    detail: "Aynı kural, sinyaller her hissenin kendi sektöründe sıralanır (Kural 2)",
    rule: {
      sector: "all",
      signals: ["momentum", "profitability"],
      topN: 20,
      rebalance: "quarterly",
      costBps: 10,
      sectorNeutral: true,
    },
  },
];
export const SECTORS: Record<string, string> = {
  "Communication Services": "İletişim hizmetleri",
  "Consumer Discretionary": "Döngüsel tüketim",
  "Consumer Staples": "Temel tüketim",
  Energy: "Enerji",
  Financials: "Finans",
  "Health Care": "Sağlık",
  Industrials: "Sanayi",
  "Information Technology": "Bilgi teknolojileri",
  Materials: "Malzemeler",
  "Real Estate": "Gayrimenkul",
  Utilities: "Kamu hizmetleri",
};
export const EXAMPLE: Rule = {
  sector: "all",
  signals: ["momentum", "profitability"],
  topN: 20,
  rebalance: "quarterly",
  costBps: 10,
};
/** Kural 2: grubun örneği, sektör içinde sıralama ile (docs/strategy-spec.md). */
export const SECTOR_NEUTRAL_EXAMPLE: Rule = { ...EXAMPLE, sectorNeutral: true };
export const STORAGE_KEY = "paper-invest-lab:strategy-lab:v1";
export const PERIODS = {
  explore: ["2005-01", "2016-12"],
  test: ["2017-01", "2026-11"],
} as const;
export interface Metrics {
  cagr: number;
  volatility: number;
  sharpe: number | null;
  maxDrawdown: number;
  annualTurnover: number;
  costDrag: number;
}
export interface MonthResult {
  month: string;
  strategy: number;
  strategyGross: number;
  equalWeight: number;
  equalWeightGross: number;
  spy: number;
  spyGross: number;
  turnover: number;
  benchmarkTurnover: number;
  costRate: number;
  benchmarkCostRate: number;
  eligible: number;
  excludedEquity: number;
  excludedRevenue: number;
}
export interface PeriodResult {
  start: string;
  end: string;
  months: MonthResult[];
  strategy: Metrics;
  strategyGross: Metrics;
  equalWeight: Metrics;
  equalWeightGross: Metrics;
  spy: Metrics;
  spyGross: Metrics;
  minEligible: number;
  maxExcludedEquity: number;
  maxExcludedRevenue: number;
}
export interface LockedRule {
  status: "locked";
  id: string;
  lockedAt: string;
  rule: Rule;
  configuration: string;
  dataVersion: string;
}
/** Testin hangi bağlamda yapıldığı. v9 öncesi kayıtlarda yoktur. */
export interface ExperimentContext {
  /** Testin başlatıldığı uygulama modu; laboratuvar verisi her modda aynıdır. */
  startedIn: "fictional" | "history";
  dataset: "us-sp500-monthly";
  universe: number;
  dataVersion: string;
  explorationRange: [start: string, end: string];
  testRange?: [start: string, end: string];
}
export const LAB_DATASET_LABEL = "Gerçek ABD verisi · bugünkü S&P 500 hisseleri, aylık";
export function contextLine(e: { context?: ExperimentContext }): string {
  const c = e.context;
  if (!c) return "Başlatıldığı mod kaydedilmemiş (v9 öncesi kayıt)";
  const mode = c.startedIn === "fictional" ? "Kurgusal modda başlatıldı" : "Gerçek veri modunda başlatıldı";
  return [
    mode,
    `Gerçek ABD verisi · ${c.universe} hisse, aylık`,
    `keşif ${c.explorationRange[0]}–${c.explorationRange[1]}`,
    c.testRange ? `test ${c.testRange[0]}–${c.testRange[1]}` : "test henüz yapılmadı",
  ].join(" · ");
}
export interface LockedExperiment {
  demo?: true;
  context?: ExperimentContext;
  lock: LockedRule;
  receipt: string;
  exploration: PeriodResult;
  test?: PeriodResult;
  variationCount: number;
  sourceReason?: string;
  notes: { at: string; text: string }[];
}
export interface ExperimentLedger {
  demo?: true;
  configurations: string[];
  experiments: LockedExperiment[];
}
export interface LabMetadata {
  version: string;
  universeCount: number;
  sectors: { id: string; title: string; count: number }[];
}
export function canonicalRule(rule: Rule): Rule {
  return { ...rule, signals: [...rule.signals].sort() };
}
export function configuration(rule: Rule): string {
  return JSON.stringify(canonicalRule(rule));
}
export function parseRule(value: unknown): Rule {
  if (!value || typeof value !== "object")
    throw new Error("Kural bilgisi eksik.");
  const r = value as Rule;
  if (
    (r.sector !== "all" && !Object.hasOwn(SECTORS, r.sector)) ||
    !Array.isArray(r.signals) ||
    r.signals.length < 1 ||
    r.signals.length > 2 ||
    new Set(r.signals).size !== r.signals.length ||
    r.signals.some((s) => !SIGNALS.some((x) => x.id === s)) ||
    !Number.isInteger(r.topN) ||
    r.topN < 5 ||
    r.topN > 50 ||
    !["monthly", "quarterly"].includes(r.rebalance) ||
    !Number.isFinite(r.costBps) ||
    r.costBps < 0 ||
    r.costBps > 50 ||
    (r.sectorNeutral !== undefined && typeof r.sectorNeutral !== "boolean")
  )
    throw new Error(
      "Evren, 1–2 sinyal, 5–50 hisse, dengeleme ve 0–50 baz puan maliyet seç.",
    );
  return canonicalRule({
    sector: r.sector,
    signals: r.signals,
    topN: r.topN,
    rebalance: r.rebalance,
    costBps: r.costBps,
    // Tek sektörlü evrende sektör içinde sıralama zaten aynıdır; alan yalnız
    // anlamlıyken yazılır, böylece eski kuralların kimliği değişmez.
    ...(r.sectorNeutral === true && r.sector === "all"
      ? { sectorNeutral: true }
      : {}),
  });
}
export function lockRule(
  rule: Rule,
  id: string,
  lockedAt: string,
  dataVersion: string,
): LockedRule {
  const snapshot = parseRule(rule);
  Object.freeze(snapshot.signals);
  Object.freeze(snapshot);
  return Object.freeze({
    status: "locked" as const,
    rule: snapshot,
    id,
    lockedAt,
    configuration: configuration(snapshot),
    dataVersion,
  });
}
export function recordVariation(
  ledger: ExperimentLedger,
  rule: Rule,
): ExperimentLedger {
  const key = configuration(parseRule(rule));
  return ledger.configurations.includes(key)
    ? ledger
    : { ...ledger, configurations: [...ledger.configurations, key] };
}
