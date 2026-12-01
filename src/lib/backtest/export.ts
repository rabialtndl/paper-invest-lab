import type { LockedExperiment, Metrics, PeriodResult } from "./model";
const cell = (value: string | number | null) =>
  '"' + String(value ?? "Veri yok").replaceAll('"', '""') + '"';
export function resultsCSV(
  exploration: PeriodResult,
  locked?: LockedExperiment,
): string {
  const rows: (string | number | null)[][] = [
    ["Tür", "Dönem", "Başlangıç", "Bitiş", "Seri", "Ölçüt", "Değer"],
  ];
  const periods: [string, PeriodResult][] = [["Keşif", exploration]];
  if (locked?.lock.status === "locked" && locked.test)
    periods.push(["Test", locked.test]);
  const labels: Record<keyof Metrics, string> = {
    cagr: "Yıllık bileşik getiri",
    volatility: "Yıllık oynaklık",
    sharpe: "Sharpe (T-bill)",
    maxDrawdown: "Maksimum düşüş",
    annualTurnover: "Yıllık alış+satış devir oranı",
    costDrag: "Toplam maliyet kaybı (başlangıç birimi)",
  };
  for (const [name, period] of periods)
    for (const [key, title] of [
      ["strategy", "Kural net"],
      ["strategyGross", "Kural brüt"],
      ["equalWeight", "Eşit ağırlık net"],
      ["equalWeightGross", "Eşit ağırlık brüt"],
      ["spy", "SPY net"],
      ["spyGross", "SPY brüt"],
    ] as const)
      for (const metric of Object.keys(labels) as (keyof Metrics)[])
        rows.push([
          "Ölçüt",
          name,
          period.start,
          period.end,
          title,
          labels[metric],
          period[key][metric],
        ]);
  rows.push(
    [],
    [
      "Tür",
      "Dönem",
      "Ay",
      "Kural net",
      "Kural brüt",
      "Eşit ağırlık net",
      "Eşit ağırlık brüt",
      "SPY net",
      "SPY brüt",
      "Alış+satış devir oranı",
      "Karşılaştırma devir oranı",
      "Maliyet oranı",
      "Karşılaştırma maliyet oranı",
      "Uygun hisse sayısı",
      "Özkaynak nedeniyle dışlanan",
      "Gelir nedeniyle dışlanan",
    ],
  );
  for (const [name, period] of periods)
    for (const m of period.months)
      rows.push([
        "Aylık getiri",
        name,
        m.month,
        m.strategy,
        m.strategyGross,
        m.equalWeight,
        m.equalWeightGross,
        m.spy,
        m.spyGross,
        m.turnover,
        m.benchmarkTurnover,
        m.costRate,
        m.benchmarkCostRate,
        m.eligible,
        m.excludedEquity,
        m.excludedRevenue,
      ]);
  rows.push(
    [],
    [
      "Not",
      "Getiriler ondalıktır; 0.01 = %1. 2026-11 verisi 27 Kasım ile sınırlı. Hisse seçimleri dışa aktarılmaz.",
    ],
    [
      "Yanlılık",
      "Bugünkü evren; ders ölçümüne göre yaklaşık 7 puan/yıl şişme bağlamdır, düzeltme değildir.",
    ],
  );
  return "\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
}
