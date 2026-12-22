import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import {
  reportResults,
  reportMarkdown,
  reportBiasNotes,
  monthlyReturnsCSV,
  periodsCSV,
} from "../src/lib/backtest/report";
import { evaluate, evaluationMarkdown } from "../src/lib/backtest/evaluation";
import type { BacktestData, PeriodResult } from "../src/lib/backtest/model";

const root = process.cwd(),
  generated = path.join(root, "src/generated/strategy-lab"),
  target = path.join(root, "reports/strategy-lab");
const data: BacktestData = JSON.parse(
  await readFile(path.join(generated, "data.json"), "utf8"),
);
const version: string = JSON.parse(
  await readFile(path.join(generated, "version.json"), "utf8"),
);
const result = reportResults(data, version);
await mkdir(target, { recursive: true });
await writeFile(
  path.join(target, "results.md"),
  reportMarkdown(result, version),
);
await writeFile(
  path.join(target, "monthly_returns.csv"),
  monthlyReturnsCSV(result),
);
await writeFile(path.join(target, "bias_notes.md"), reportBiasNotes(result));
const evaluation = evaluate(data, version);
await writeFile(
  path.join(target, "evaluation.md"),
  evaluationMarkdown(data, evaluation, version),
);
await writeFile(
  path.join(target, "monthly_returns_rule2.csv"),
  periodsCSV([
    ["discovery", evaluation.rule2.discovery],
    ...(evaluation.rule2.test
      ? [["test", evaluation.rule2.test] as [string, PeriodResult]]
      : []),
  ]),
);

async function chart(period: PeriodResult, filename: string, title: string) {
  const series = (
    [
      ["strategy", "Kural", "#4b57e8"],
      ["spy", "SPY", "#666c77"],
      ["equalWeight", "Eşit ağırlık", "#111315"],
    ] as const
  ).map(([key, label, color]) => {
    let value = 1;
    return {
      label,
      color,
      values: [1, ...period.months.map((m) => (value *= 1 + m[key]))],
    };
  });
  const max = Math.max(...series.flatMap((s) => s.values)) * 1.05;
  const x = (i: number) => 95 + (i / period.months.length) * 1020;
  const y = (value: number) => 570 - (value / max) * 420;
  const lines = Array.from({ length: 5 }, (_, i) => {
    const v = (max * i) / 4;
    return `<line x1="95" x2="1115" y1="${y(v)}" y2="${y(v)}" stroke="#e5e7eb"/><text x="80" y="${y(v) + 5}" text-anchor="end" fill="#6b7280" font-size="16">${v.toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}×</text>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720"><rect width="1200" height="720" fill="white"/><g font-family="DejaVu Sans,Arial,sans-serif"><text x="65" y="57" font-size="27" fill="#111315" font-weight="bold">${title} · ${period.start} → ${period.end}</text><text x="65" y="92" font-size="17" fill="#6b7280">Paper Invest Lab · Grup örneği · Maliyetli seriler · Başlangıç 1 birim</text>${lines}${series.map((s) => `<polyline fill="none" stroke="${s.color}" stroke-width="3" points="${s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}"/>`).join("")}<text x="95" y="605" font-size="17">${period.start}</text><text x="1115" y="605" font-size="17" text-anchor="end">${period.end}</text>${series.map((s, i) => `<rect x="${95 + i * 300}" y="638" width="24" height="4" fill="${s.color}"/><text x="${130 + i * 300}" y="646" font-size="18" fill="${s.color}">${s.label}</text>`).join("")}<text x="65" y="692" font-size="14" fill="#6b7280">Bugünkü evren yanlılığı içerir; yatırım tavsiyesi değildir. Son ayın hisse seçimleri gösterilmez.</text></g></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(path.join(target, filename));
}
await chart(result.exploration, "equity_discovery.png", "Keşif");
await chart(result.test, "equity_test.png", "Test");
console.log(
  `Raporlar üretildi: reports/strategy-lab (${result.exploration.start}–${result.exploration.end}; ${result.test.start}–${result.test.end}).`,
);
