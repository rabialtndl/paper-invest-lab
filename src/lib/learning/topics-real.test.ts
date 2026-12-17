import { describe, expect, it } from "vitest";
import { topicById } from "./topics";
import { historyRepository } from "../history/repository";
import { historySnapshot } from "../history/access";
import { backtestData } from "../backtest/repository";

const tr = (n: number, d = 1) => n.toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d });
const row = (id: string, label: string) =>
  topicById(id)!.example.rows!.find(([k]) => k === label)![1];

describe("gerçek veri örnekleri ders veri kopyasından yeniden hesaplanır", () => {
  it("oranlar · AAPL 01.02.2023 ve 01.09.2020", async () => {
    const { companies } = await historyRepository();
    const c = historySnapshot(companies, "2023-02-01", []).companies.find((x) => x.ticker === "AAPL")!;
    const m = (l: string) => c.metrics.find((x) => x.label.startsWith(l))!.value!;
    expect(row("oranlar", "Kapanış fiyatı")).toBe(`$${tr(c.quote.close, 2)}`);
    expect(row("oranlar", "F/K")).toBe(`${tr(m("Fiyat"))} kat`);
    expect(row("oranlar", "Net kâr marjı")).toBe(`%${tr(m("Net kâr"))}`);
    expect(row("oranlar", "Uzun vadeli borç / özkaynak")).toBe(`${tr(m("Uzun"), 2)} kat`);
    expect(row("oranlar", "Yıllık satış büyümesi")).toBe(`%${tr(m("Satış"))}`);
    const s = historySnapshot(companies, "2020-09-01", []).companies.find((x) => x.ticker === "AAPL")!;
    const pe = s.metrics.find((x) => x.label.startsWith("Fiyat"))!.value!;
    expect(topicById("oranlar")!.example.text).toContain(`${tr(pe)} kat`);
  });
  it("çeşitlendirme · tek hisse ve sepet oynaklığı", () => {
    const d = backtestData();
    const i0 = d.months.indexOf("2017-01"), i1 = d.months.indexOf("2026-11");
    const vol = (r: number[]) => {
      const m = r.reduce((a, b) => a + b, 0) / r.length;
      return Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / (r.length - 1)) * Math.sqrt(12);
    };
    const full = d.stocks.filter((s) => {
      for (let i = i0 - 1; i <= i1; i++) if (!s.prices[i]) return false;
      return true;
    });
    const singles = full.map((s) => vol(Array.from({ length: i1 - i0 + 1 }, (_, k) => s.prices[i0 + k]! / s.prices[i0 + k - 1]! - 1))).sort((a, b) => a - b);
    const basket = vol(Array.from({ length: i1 - i0 + 1 }, (_, k) => full.reduce((a, s) => a + s.prices[i0 + k]! / s.prices[i0 + k - 1]! - 1, 0) / full.length));
    expect(full.length).toBe(469);
    expect(row("cesitlendirme", "Tek bir hisse (469 hissenin ortancası)")).toBe(`yıllık %${tr(singles[Math.floor(singles.length / 2)] * 100)}`);
    expect(row("cesitlendirme", "469 hissenin eşit ağırlıklı sepeti")).toBe(`yıllık %${tr(basket * 100)}`);
  });
});
