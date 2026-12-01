import type { DataMode } from "./model";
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
export const dateLabel = (s: string) =>
  new Date(s.length === 10 ? `${s}T12:00:00Z` : s).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
export const timeLabel = (s: string) =>
  new Date(s).toLocaleString("tr-TR", {
    timeZone: "Europe/Istanbul",
    dateStyle: "short",
    timeStyle: "short",
  });
