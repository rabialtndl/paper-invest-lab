import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  coverageLabel,
  HISTORY_COVERAGE,
  LAB_COVERAGE,
  SNAPSHOT_ID,
  trDate,
} from "./data-coverage";
import { END_DATE, START_MAX, START_MIN } from "./history/access";

const root = path.resolve(__dirname, "../..");
function csv(file: string): Record<string, string>[] {
  const [head, ...lines] = readFileSync(path.join(root, file), "utf8")
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);
  const cols = head.split(",");
  // Only simple columns are read here; quoted fields with commas are cut at the first comma.
  return lines.map((line) => {
    const cells = line.split(",");
    return Object.fromEntries(cols.map((c, i) => [c, cells[i] ?? ""]));
  });
}
const range = (values: string[]) => {
  const sorted = values.filter(Boolean).sort();
  return [sorted[0], sorted.at(-1)];
};

describe("veri kapsamı etiketleri CSV dosyalarıyla aynı", () => {
  it("gerçek geçmiş veri: fiyat, finansal, haber ve bölünme", () => {
    const prices = csv("data/us-history/prices_daily.csv");
    expect(range(prices.map((r) => r.date))).toEqual([
      HISTORY_COVERAGE.pricesFrom,
      HISTORY_COVERAGE.pricesTo,
    ]);
    expect(new Set(prices.map((r) => r.ticker)).size).toBe(
      HISTORY_COVERAGE.stocks,
    );
    const byDate = new Map<string, number>();
    for (const r of prices) byDate.set(r.date, (byDate.get(r.date) ?? 0) + 1);
    const common = [...byDate]
      .filter(([, n]) => n === HISTORY_COVERAGE.stocks)
      .map(([d]) => d)
      .sort();
    expect(common[0]).toBe(HISTORY_COVERAGE.commonFrom);
    expect(HISTORY_COVERAGE.lastDataDate).toBe(END_DATE);
    expect([HISTORY_COVERAGE.startFrom, HISTORY_COVERAGE.startTo]).toEqual([
      START_MIN,
      START_MAX,
    ]);
    const filed = [
      ...csv("data/us-history/fundamentals_annual.csv"),
      ...csv("data/us-history/fundamentals_quarterly.csv"),
    ].map((r) => r.filed);
    expect(range(filed)).toEqual([
      HISTORY_COVERAGE.fundamentalsFiledFrom,
      HISTORY_COVERAGE.fundamentalsFiledTo,
    ]);
    // Titles may hold commas, but ticker and published come first.
    const news = csv("data/us-history/news_headlines.csv");
    expect(news.length).toBe(HISTORY_COVERAGE.newsCount);
    expect(range(news.map((r) => r.published.slice(0, 10)))).toEqual([
      HISTORY_COVERAGE.newsFrom,
      HISTORY_COVERAGE.newsTo,
    ]);
    expect(csv("data/us-history/splits.csv").length).toBe(
      HISTORY_COVERAGE.splitRows,
    );
  });

  it("strateji laboratuvarı: aylar, evren ve finansallar", () => {
    const months = csv("data/strategy-lab/spy_monthly.csv").map((r) => r.date);
    expect(months.length).toBe(LAB_COVERAGE.months);
    expect(range(months)).toEqual([LAB_COVERAGE.monthsFrom, LAB_COVERAGE.monthsTo]);
    expect(csv("data/strategy-lab/risk_free_monthly.csv").length).toBe(
      LAB_COVERAGE.months,
    );
    expect(csv("data/strategy-lab/universe.csv").length).toBe(
      LAB_COVERAGE.universe,
    );
    expect(
      range(csv("data/strategy-lab/fundamentals_annual.csv").map((r) => r.filed)),
    ).toEqual([LAB_COVERAGE.fundamentalsFiledFrom, LAB_COVERAGE.fundamentalsFiledTo]);
    expect(LAB_COVERAGE.lastDataDate).toBe(HISTORY_COVERAGE.lastDataDate);
  });

  it("belge aynı rakamları yazıyor", () => {
    const doc = readFileSync(
      path.join(root, "docs/09-v9-veri-ve-mimari.md"),
      "utf8",
    );
    for (const value of [
      SNAPSHOT_ID,
      trDate(HISTORY_COVERAGE.pricesFrom),
      trDate(HISTORY_COVERAGE.lastDataDate),
      trDate(HISTORY_COVERAGE.commonFrom),
      trDate(HISTORY_COVERAGE.startFrom),
      trDate(HISTORY_COVERAGE.startTo),
      trDate(HISTORY_COVERAGE.fundamentalsFiledFrom),
      trDate(HISTORY_COVERAGE.fundamentalsFiledTo),
      trDate(HISTORY_COVERAGE.newsFrom),
      trDate(HISTORY_COVERAGE.newsTo),
      HISTORY_COVERAGE.newsCount.toLocaleString("tr-TR"),
      String(HISTORY_COVERAGE.newsPublishers),
      String(HISTORY_COVERAGE.splitRows),
      trDate(LAB_COVERAGE.monthsFrom),
      trDate(LAB_COVERAGE.monthsTo),
      String(LAB_COVERAGE.months),
      String(LAB_COVERAGE.universe),
      trDate(LAB_COVERAGE.fundamentalsFiledFrom),
    ])
      expect(doc, value).toContain(value);
  });

  it("etiketler son veri tarihini ve 'canlı değil' notunu taşıyor", () => {
    for (const kind of ["history", "lab"] as const) {
      const label = coverageLabel(kind);
      expect(label.short).toContain("27.11.2026");
      expect(label.short).toContain("canlı değil");
      expect(label.live).toBe(false);
    }
    expect(coverageLabel("fictional").short).toContain("Kurgusal");
  });
});
