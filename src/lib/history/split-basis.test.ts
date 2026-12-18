import { beforeAll, describe, expect, it } from "vitest";
import { historyRepository } from "./repository";
import { historySnapshot, type HistoryCompany } from "./access";
import { isShareSplit, shareBasisDivisor, type SplitRow } from "./split-basis";

let companies: HistoryCompany[], sessions: string[];
beforeAll(async () => {
  ({ companies, sessions } = await historyRepository());
});
const PE = "Fiyat / takip eden kazanç";
function pe(ticker: string, date: string) {
  const c = historySnapshot(companies, date, []).companies.find(
    (x) => x.ticker === ticker,
  )!;
  return c.metrics.find((m) => m.label === PE)!;
}
const sessionAround = (date: string, offset: number) => {
  const i = sessions.findIndex((s) => s >= date);
  return sessions[i + offset];
};

describe("bölünme oranı sınıflandırması", () => {
  it("bilinen spin-off'lar bölünme sayılmaz, gerçek bölünmeler sayılır", () => {
    const all = companies.flatMap((c) =>
      (c.splits ?? []).map(([d, r]) => [c.ticker, d, r] as const),
    );
    const spinOffs = all
      .filter(([, d, r]) => d >= "2012-01-01" && !isShareSplit(r))
      .map(([t, d]) => `${t} ${d}`);
    expect(spinOffs).toEqual([
      "GE 2019-02-26",
      "GE 2023-01-04",
      "GE 2024-04-02",
      "MRK 2021-06-03",
      "PFE 2020-11-17",
      "T 2022-04-11",
    ]);
  });
  it("bölen: açıklamadan sonraki bölünmeler çarpılır, araya giren spin-off engeller", () => {
    const s: SplitRow[] = [
      ["2020-08-31", 4],
      ["2023-01-04", 1.281],
      ["2024-06-10", 10],
    ];
    expect(shareBasisDivisor(s, "2020-07-31", "2020-08-28")).toBeCloseTo(4 * 1.281 * 10);
    expect(shareBasisDivisor(s, "2020-10-30", "2021-01-04")).toBeCloseTo(1.281 * 10);
    expect(shareBasisDivisor(s, "2022-10-25", "2023-01-05")).toBeNull();
    expect(shareBasisDivisor(s, "2023-02-10", "2023-03-01")).toBe(10);
    expect(shareBasisDivisor(s, "2025-01-01", "2025-02-01")).toBe(1);
  });
});

describe("F/K bölünme günlerinde sıçramaz", () => {
  const SPLITS = [
    ["AAPL", "2020-08-31"],
    ["NVDA", "2021-07-20"],
    ["NVDA", "2024-06-10"],
    ["AMZN", "2022-06-06"],
    ["GOOGL", "2022-07-18"],
    ["TSLA", "2020-08-31"],
    ["TSLA", "2022-08-25"],
    ["WMT", "2024-02-26"],
    ["NEE", "2020-10-27"],
    ["NFLX", "2025-11-17"],
    ["GE", "2021-08-02"],
  ] as const;
  for (const [ticker, date] of SPLITS)
    it(`${ticker} ${date}`, () => {
      const before = pe(ticker, sessionAround(date, -1)),
        after = pe(ticker, sessionAround(date, 0)),
        later = pe(ticker, sessionAround(date, 5));
      for (const m of [before, after, later])
        if (m.value === null) expect(m.display, `${ticker} hesaplanamadı`).toBeTruthy();
      if (before.value !== null && after.value !== null) {
        const jump = after.value / before.value;
        expect(jump, `${ticker} F/K ${before.value} → ${after.value}`).toBeGreaterThan(0.8);
        expect(jump).toBeLessThan(1.25);
      }
      // Hata ilk yeni-baz açıklamasında görünür: o gün kâr birden r kat değişir.
      const company = companies.find((c) => c.ticker === ticker)!;
      const firstFiling = company.quarterly
        .concat(company.annual)
        .filter((r) => r[0] === "eps_diluted" && r[2] > date)
        .map((r) => r[2])
        .sort()[0];
      const a = pe(ticker, sessionAround(firstFiling, -1)),
        b = pe(ticker, sessionAround(firstFiling, 0));
      // Baz hatası F/K'yı tam bölünme oranı kadar oynatır. Gerçek kâr
      // değişimi (ör. AMZN 2022 zararı) bundan çok daha küçük kalır, bu
      // yüzden sınır oranın kareköküdür: hata yakalanır, gerçek değişim değil.
      const ratio = company.splits!.find(([d]) => d === date)![1];
      const limit = Math.abs(Math.log(ratio)) / 2;
      if (a.value !== null && b.value !== null) {
        const step = Math.abs(Math.log(b.value / a.value));
        expect(step, `${ticker} ${firstFiling}: ${a.value} → ${b.value}`).toBeLessThan(limit);
      } else expect([a.display, b.display].some(Boolean)).toBe(true);
      if (before.value !== null && later.value !== null) {
        const drift = later.value / before.value;
        expect(drift).toBeGreaterThan(0.7);
        expect(drift).toBeLessThan(1.4);
      }
    });

  it("AAPL 01.09.2020 F/K yaklaşık 35 (önceden 10,2 görünüyordu)", () => {
    const v = pe("AAPL", "2020-09-01").value!;
    expect(v).toBeGreaterThan(30);
    expect(v).toBeLessThan(45);
  });
});

describe("spin-off sonrasında eski şirketin kârı kullanılmaz", () => {
  for (const [ticker, date] of [
    ["GE", "2023-01-04"],
    ["T", "2022-04-11"],
    ["PFE", "2020-11-17"],
    ["MRK", "2021-06-03"],
  ] as const)
    it(`${ticker} ${date} günü hesaplanamadı, öncesinde hesaplanır`, () => {
      const on = pe(ticker, sessionAround(date, 0));
      expect(on.value).toBeNull();
      expect(on.display).toContain("Hesaplanamadı");
      expect(on.explanation).toContain("spin-off");
      // Önceki gün ya hesaplanır ya da şirket zarardadır; spin-off engeli yoktur.
      const before = pe(ticker, sessionAround(date, -1));
      expect(before.display ?? "").not.toContain("Hesaplanamadı");
      if (before.value === null) expect(before.display).toContain("zararda");
    });
});
