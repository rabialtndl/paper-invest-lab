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

import { runExploration, runTest } from "../backtest/engine";
import { EXAMPLE, lockRule, PRESETS, SIGNALS } from "../backtest/model";
import { ideaToRule } from "../explain/idea-to-rule";

const pct = (r: number) => `%${tr(r * 100)}`;
const neg = (r: number) => `−%${tr(Math.abs(r) * 100)}`;
const lockedTest = (rule: (typeof PRESETS)[number]["rule"]) =>
  runTest(backtestData(), lockRule(rule, "x", "2026-12-18T00:00:00Z", "v"));

describe("strateji konularındaki rakamlar laboratuvar motorundan", () => {
  it("momentum", () => {
    const rule = PRESETS.find((p) => p.id === "momentum")!.rule;
    const t = lockedTest(rule), e = runExploration(backtestData(), rule);
    expect(row("momentum", "Test dönemi (01.2017–11.2026) yıllık")).toBe(pct(t.strategy.cagr));
    expect(row("momentum", "Eşit ağırlık · aynı evren")).toBe(pct(t.equalWeight.cagr));
    expect(row("momentum", "SPY (S&P 500 fonu)")).toBe(pct(t.spy.cagr));
    expect(row("momentum", "En büyük düşüş · momentum")).toBe(neg(t.strategy.maxDrawdown));
    expect(row("momentum", "En büyük düşüş · SPY")).toBe(neg(t.spy.maxDrawdown));
    expect(row("momentum", "Keşif dönemi (2005–2016) en büyük düşüş")).toBe(neg(e.strategy.maxDrawdown));
  });
  it("quality", () => {
    const rule = PRESETS.find((p) => p.id === "quality")!.rule;
    const t = lockedTest(rule), e = runExploration(backtestData(), rule);
    expect(row("quality", "Test dönemi (01.2017–11.2026) yıllık")).toBe(pct(t.strategy.cagr));
    expect(row("quality", "Eşit ağırlık · aynı evren")).toBe(pct(t.equalWeight.cagr));
    expect(row("quality", "SPY (S&P 500 fonu)")).toBe(pct(t.spy.cagr));
    expect(e.start).toBe("2010-04");
    expect(row("quality", "Keşif dönemi (04.2010–12.2016) yıllık")).toBe(pct(e.strategy.cagr));
    expect(row("quality", "Keşif dönemi eşit ağırlık · aynı evren")).toBe(pct(e.equalWeight.cagr));
  });
  it("fikirden kurala: eşleştirici grubun kuralını üretir ve sonuç motordan", () => {
    const r = ideaToRule("Son bir yılda yükselen ve kârlı 20 şirket, üç ayda bir");
    expect(r.rule).toEqual(EXAMPLE);
    for (const m of r.matches) expect(row("fikirden-kurala", `“${m.word}”`)).toBe(m.meaning);
    const names = r.rule!.signals.map((s) => SIGNALS.find((x) => x.id === s)!.title);
    expect(names).toEqual(["Momentum 12–1", "Kârlılık"]);
    const t = lockedTest(EXAMPLE);
    expect(row("fikirden-kurala", "Test dönemi yıllık")).toBe(pct(t.strategy.cagr));
    expect(row("fikirden-kurala", "SPY (S&P 500 fonu)")).toBe(pct(t.spy.cagr));
    expect(row("fikirden-kurala", "Eşit ağırlık · aynı evren")).toBe(pct(t.equalWeight.cagr));
  });
});

import { readFileSync } from "node:fs";
import path from "node:path";
const pair = (a: string, b: string) => `${a} / ${b}`;
const dec = (n: number) => n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

describe("test ve performans konularındaki rakamlar", () => {
  const t = () => lockedTest(EXAMPLE);
  it("sharpe", () => {
    const r = t();
    expect(row("sharpe", "Yıllık getiri · kural / SPY")).toBe(pair(pct(r.strategy.cagr), pct(r.spy.cagr)));
    expect(row("sharpe", "Yıllık oynaklık · kural / SPY")).toBe(pair(pct(r.strategy.volatility), pct(r.spy.volatility)));
    expect(row("sharpe", "Sharpe · kural / SPY")).toBe(pair(dec(r.strategy.sharpe!), dec(r.spy.sharpe!)));
    expect(row("sharpe", "En büyük düşüş · kural / SPY")).toBe(pair(neg(r.strategy.maxDrawdown), neg(r.spy.maxDrawdown)));
  });
  it("maliyet", () => {
    const r = t();
    const m = lockedTest({ ...EXAMPLE, rebalance: "monthly" });
    expect(row("maliyet", "Maliyetsiz yıllık getiri")).toBe(pct(r.strategyGross.cagr));
    expect(row("maliyet", "10 baz puan maliyetle")).toBe(pct(r.strategy.cagr));
    expect(row("maliyet", "Yıllık devir · üç aylık dengeleme")).toBe(`${tr(r.strategy.annualTurnover)} kat`);
    expect(row("maliyet", "Yıllık devir · aylık dengeleme")).toBe(`${tr(m.strategy.annualTurnover)} kat`);
    expect(row("maliyet", "Aylık dengelemede maliyetli getiri")).toBe(pct(m.strategy.cagr));
    expect(Math.round((r.strategyGross.cagr - r.strategy.cagr) * 1000) / 10).toBe(0.4);
  });
  it("yanlılık", () => {
    const r = t(), e = runExploration(backtestData(), EXAMPLE);
    expect([e.start, e.end]).toEqual(["2010-04", "2016-12"]);
    expect(row("yanlilik", "Keşif dönemi (04.2010–12.2016) yıllık")).toBe(pct(e.strategy.cagr));
    expect(row("yanlilik", "Test dönemi (01.2017–11.2026) yıllık")).toBe(pct(r.strategy.cagr));
    expect(row("yanlilik", "Test dönemi · aynı evrenin eşit ağırlığı")).toBe(pct(r.equalWeight.cagr));
    // 7 puan ölçümü ders paketinin özetinden; laboratuvar panelindeki metinle aynı olmalı.
    const lab = readFileSync(path.resolve(__dirname, "../../features/strategy-lab.tsx"), "utf8");
    expect(lab).toContain("<strong>7 yüzde puan</strong>");
  });
});
