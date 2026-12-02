import type { DataMode } from "./model";
import {
  fictionalDate,
  fictionalSessions,
  FICTIONAL_LAST_DAY,
} from "./fictional-scenario";
export const quantityUnit = (mode: DataMode) =>
  mode === "history" ? "hisse" : "lot";
export const money = (n: number, mode: DataMode = "fictional") =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: mode === "history" ? "USD" : "TRY",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(n)
    .replaceAll("-", "−");
export const number = (n: number, digits = 2) =>
  new Intl.NumberFormat("tr-TR", { maximumFractionDigits: digits })
    .format(n)
    .replaceAll("-", "−");
/** Percentage points in, Turkish display out; ratios must be multiplied by 100 by the caller. */
export function percent(
  n: number,
  {
    signed = true,
    minimumFractionDigits = 0,
  }: { signed?: boolean; minimumFractionDigits?: number } = {},
) {
  if (!Number.isFinite(n)) return "Veri yok";
  const magnitude = new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 2,
    minimumFractionDigits,
  }).format(Math.abs(n));
  const nonzero = /[1-9]/.test(magnitude);
  return `${nonzero && n < 0 ? "−" : nonzero && n > 0 && signed ? "+" : ""}%${magnitude}`;
}
export const dateLabel = (s: string, mode?: DataMode) => {
  // Review horizons can land on weekends; label the next reachable session,
  // just as the forward-only time control does. Wall-clock timestamps use timeLabel.
  const date = mode === "fictional" ? fictionalDate(s.slice(0, 10)) : s;
  const label = new Date(
    date.length === 10 ? `${date}T12:00:00Z` : date,
  ).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return mode === "fictional"
    ? `${label} · Senaryo günü ${fictionalSessions().indexOf(date)} / ${FICTIONAL_LAST_DAY}`
    : label;
};
export const timeLabel = (s: string) =>
  new Date(s).toLocaleString("tr-TR", {
    timeZone: "Europe/Istanbul",
    dateStyle: "short",
    timeStyle: "short",
  });
