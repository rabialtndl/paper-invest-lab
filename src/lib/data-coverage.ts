/**
 * Single source of truth for "which data, which dates" shown in the UI and
 * in docs/09-v9-veri-ve-mimari.md. data-coverage.test.ts recomputes every
 * value here from the committed CSV files, so a stale label fails the tests.
 * Browser-safe: no file access here.
 */
import {
  FICTIONAL_END_DATE,
  FICTIONAL_START_DATE,
} from "./fictional-scenario";

export const SNAPSHOT_ID = "class_snapshot_2026-11-29";

export const HISTORY_COVERAGE = {
  stocks: 40,
  /** First and last daily price rows in prices_daily.csv. */
  pricesFrom: "2015-01-02",
  pricesTo: "2026-11-27",
  /** First session on which all 40 stocks trade (PYPL listed 2015-07). */
  commonFrom: "2015-07-06",
  /** Allowed simulation start window (one year of history is needed first). */
  startFrom: "2016-01-04",
  startTo: "2025-11-28",
  lastDataDate: "2026-11-27",
  fundamentalsFiledFrom: "2013-01-24",
  fundamentalsFiledTo: "2026-11-25",
  newsFrom: "2026-08-04",
  newsTo: "2026-09-27",
  newsCount: 2375,
  newsPublishers: 104,
  splitRows: 202,
} as const;

export const LAB_COVERAGE = {
  universe: 503,
  monthsFrom: "2004-01",
  monthsTo: "2026-11",
  months: 275,
  /** 2026-11 is a partial month that ends on this day. */
  lastDataDate: "2026-11-27",
  fundamentalsFiledFrom: "2009-04-15",
  fundamentalsFiledTo: "2026-11-25",
} as const;

export const FICTIONAL_COVERAGE = {
  from: FICTIONAL_START_DATE,
  to: FICTIONAL_END_DATE,
} as const;

/** "2026-11-27" → "27.11.2026"; "2026-11" → "11.2026". */
export function trDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return d ? `${d}.${m}.${y}` : `${m}.${y}`;
}

export type CoverageKind = "fictional" | "history" | "lab";

export interface CoverageLabel {
  /** Short line for a badge: range and last data date. */
  short: string;
  /** One sentence for an info panel. */
  detail: string;
  live: false;
}

export function coverageLabel(kind: CoverageKind): CoverageLabel {
  if (kind === "fictional")
    return {
      short: `Kurgusal senaryo · ${trDate(FICTIONAL_COVERAGE.from)}–${trDate(FICTIONAL_COVERAGE.to)}`,
      detail:
        "Şirketler, fiyatlar ve haberler uydurmadır. Gerçek bir piyasayı göstermez.",
      live: false,
    };
  if (kind === "history")
    return {
      short: `Geçmiş veri · ${trDate(HISTORY_COVERAGE.pricesFrom)}–${trDate(HISTORY_COVERAGE.lastDataDate)} · son veri ${trDate(HISTORY_COVERAGE.lastDataDate)} · canlı değil`,
      detail: `${HISTORY_COVERAGE.stocks} ABD hissesinin günlük fiyatları (Yahoo Finance) ve SEC EDGAR finansalları. Veri ${trDate(HISTORY_COVERAGE.lastDataDate)} tarihinde duran sabit bir ders kopyasıdır, canlı piyasa verisi değildir.`,
      live: false,
    };
  return {
    short: `Aylık veri · ${trDate(LAB_COVERAGE.monthsFrom)}–${trDate(LAB_COVERAGE.monthsTo)} · son veri ${trDate(LAB_COVERAGE.lastDataDate)} · canlı değil`,
    detail: `Bugünkü ${LAB_COVERAGE.universe} S&P 500 hissesinin ay sonu düzeltilmiş fiyatları, SPY ve 3 aylık ABD hazine faizi. Son ay (${trDate(LAB_COVERAGE.monthsTo)}) ${trDate(LAB_COVERAGE.lastDataDate)} tarihinde biten kısmi aydır.`,
    live: false,
  };
}
