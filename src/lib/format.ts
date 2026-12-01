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
  }).format(n);
export const number = (n: number, digits = 2) =>
  new Intl.NumberFormat("tr-TR", { maximumFractionDigits: digits }).format(n);
export const percent = (n: number) => `%${n > 0 ? "+" : ""}${number(n)}`;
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
