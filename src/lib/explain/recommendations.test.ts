import { describe, expect, it } from "vitest";
import { recommendations, THRESHOLDS } from "./recommendations";
import { buildDemo } from "../demo";
import { emptyState, portfolioValue, positionValue } from "../engine";
import { fictionalSnapshot } from "../fictional";
import { historyRepository } from "../history/repository";
import { historySnapshot } from "../history/access";
import { EMPTY_LEDGER } from "../backtest/experiments";
import { backtestData } from "../backtest/repository";
import { runExploration, runTest } from "../backtest/engine";
import { EXAMPLE, lockRule, PRESETS, type ExperimentLedger, type Rule } from "../backtest/model";
import { dismissRecommendation, EMPTY_LEARNING, markStep, recordExercise, recordQuiz } from "../learning/progress";
import type { DecisionRecord, LabState } from "../model";

const origin = "https://course-demo.example";
const snap = async (s: LabState, date: string) =>
  s.dataMode === "fictional"
    ? fictionalSnapshot(date)
    : historySnapshot((await historyRepository()).companies, date, s.trades.map((t) => t.dataDate));
const learning = (store = EMPTY_LEARNING, legacy = new Set<string>()) => ({ store, legacy });
const done = (id: string, at: string) => {
  let s = markStep(EMPTY_LEARNING, id, "explain", at);
  s = markStep(s, id, "example", at);
  s = recordExercise(s, id, true, at);
  s = recordQuiz(s, id, [0, 0, 0], [0, 0, 0], at);
  return markStep(s, id, "apply", at);
};
const ledgerFor = (rule: Rule, tested = true, variationCount = 1): ExperimentLedger => {
  const d = backtestData();
  const lock = lockRule(rule, "r-" + JSON.stringify(rule).length, "2026-12-18T10:00:00Z", "v");
  return {
    configurations: [],
    experiments: [{ lock, receipt: "x", exploration: runExploration(d, rule), test: tested ? runTest(d, lock) : undefined, variationCount, notes: [] }],
  };
};
const decision = (over: Partial<DecisionRecord> = {}): DecisionRecord => ({
  id: "d1",
  dataMode: "fictional",
  tradeId: "t1",
  ticker: "ANDMK",
  side: "buy",
  reasonType: "Haber",
  reason: "Mağaza sayısı artıyor",
  source: "https://example.com/a",
  horizon: 30,
  confidence: 3,
  exitPlan: "Satış düşerse yeniden bakarım",
  positionPercent: 5,
  confirmedAt: "2026-12-18T10:00:00Z",
  simulationDate: "2026-01-05",
  reviewDate: "2026-02-04",
  locked: true,
  notes: [],
  ...over,
} as DecisionRecord);

describe("öneriler yalnızca kayıtlardan doğar", () => {
  it("boş hesapta öneri yok", () => {
    for (const mode of ["fictional", "history"] as const)
      expect(recommendations({ state: emptyState(mode), ledger: EMPTY_LEDGER, learning: learning() })).toEqual([]);
  });

  it("gerekçe eksikleri ilgili konulara eşlenir ve nedeni yazılır", () => {
    const s = emptyState("fictional");
    s.decisions.push(decision({ source: "", exitPlan: "", positionPercent: 25 }));
    const recs = recommendations({ state: s, ledger: EMPTY_LEDGER, learning: learning() }, { perTopic: false });
    const by = Object.fromEntries(recs.map((r) => [r.topicId, r]));
    expect(Object.keys(by).sort()).toEqual(["kaynak", "pay", "plan"]);
    expect(by.kaynak.reason).toBe("ANDMK kararında kaynak bağlantısı olmadığı için bu konuyu öneriyoruz.");
    expect(by.plan.reason).toContain("fikrini değiştirecek koşul yazılmadığı");
    expect(by.pay.reason).toContain("%25");
    expect(by.kaynak.from.href).toBe("/karar/d1");
    for (const r of recs) expect(r.source).toBe("rule-based");
  });

  it("duyuma dayalı gerekçe kaynak konusunu tetikler", () => {
    const s = emptyState("fictional");
    s.decisions.push(decision({ reasonType: "Duyum" as DecisionRecord["reasonType"] }));
    expect(recommendations({ state: s, ledger: EMPTY_LEDGER, learning: learning() })[0].reason).toContain("“Duyum”");
  });

  for (const mode of ["fictional", "history"] as const)
    it(`${mode} demo: vadesi gelen değerlendirilmemiş karar 'çıkış' konusunu, pay ve sektör kuralları gerçek değerleri kullanır`, async () => {
      const state = await buildDemo(mode, snap, origin);
      const market = await snap(state, state.account.simulationDate);
      const recs = recommendations({ state, market, ledger: EMPTY_LEDGER, learning: learning() }, { perTopic: false });
      const cikis = recs.filter((r) => r.topicId === "cikis");
      expect(cikis.length).toBeGreaterThan(0);
      for (const r of cikis) expect(state.decisions.some((d) => r.from.href === `/karar/${d.id}`)).toBe(true);
      const total = portfolioValue(state, market);
      const biggest = Math.max(...state.positions.map((p) => positionValue(state, market, p.ticker)));
      const pay = recs.find((r) => r.rule === "Tek pozisyonun payı yüksek");
      expect(Boolean(pay)).toBe(biggest / total > THRESHOLDS.positionShare);
      for (const r of recs) expect(r.demo).toBe(true);
    });

  it("büyük pozisyon payı hesaplanan değerle yazılır", () => {
    const state = emptyState("fictional");
    const market = fictionalSnapshot(state.account.simulationDate);
    const c = market.companies[0];
    state.positions.push({
      ticker: c.ticker,
      lots: [{ decisionId: "d1", quantity: 300, price: c.quote.close, adjustedPrice: c.quote.adjustedClose, date: state.account.simulationDate }],
    });
    state.account.cash -= 300 * c.quote.close;
    const share = positionValue(state, market, c.ticker) / portfolioValue(state, market);
    const r = recommendations({ state, market, ledger: EMPTY_LEDGER, learning: learning() })[0];
    expect(r.topicId).toBe("pay");
    expect(r.reason).toContain(`%${(share * 100).toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`);
  });
});

describe("strateji testleri metriklere göre konu tetikler", () => {
  it("grubun kuralı: Sharpe SPY'dan düşük ve kural kendi evreninin gerisinde", () => {
    const ledger = ledgerFor(EXAMPLE);
    const t = ledger.experiments[0].test!;
    const recs = recommendations({ state: emptyState("history"), ledger, learning: learning() });
    const ids = recs.map((r) => r.topicId);
    expect(t.strategy.sharpe!).toBeLessThan(t.spy.sharpe!);
    expect(ids).toContain("sharpe");
    expect(ids).toContain("yanlilik");
    expect(ids).not.toContain("maliyet");
    const sharpe = recs.find((r) => r.topicId === "sharpe")!;
    expect(sharpe.reason).toContain("(0,787) SPY'ınkinden (0,793)");
    expect(sharpe.reason).toMatch(/^Son strateji testinde Sharpe oranı/);
  });
  it("momentum: yüksek düşüş nedeniyle Sharpe ve düşüş konusu, keşif/test farkı nedeniyle yanlılık", () => {
    const ledger = ledgerFor(PRESETS.find((p) => p.id === "momentum")!.rule);
    const recs = recommendations({ state: emptyState("history"), ledger, learning: learning() });
    const dd = recs.find((r) => r.topicId === "sharpe")!;
    expect(dd.rule).toBe("En büyük düşüş yüksek");
    expect(dd.reason).toContain("−%45,0");
    expect(recs.find((r) => r.topicId === "yanlilik")!.evidence[0][0]).toBe("Keşif / test yıllık getiri");
  });
  it("aylık dengeleme: aşırı devir maliyet konusunu tetikler", () => {
    const ledger = ledgerFor({ ...EXAMPLE, rebalance: "monthly" });
    const r = recommendations({ state: emptyState("history"), ledger, learning: learning() }).find((x) => x.topicId === "maliyet")!;
    expect(r.rule).toBe("Devir yüksek");
    expect(r.reason).toContain("6,4 kat");
  });
  it("çok deneme yanlılık konusunu tetikler", () => {
    const ledger = ledgerFor(PRESETS.find((p) => p.id === "quality")!.rule, false, 12);
    const r = recommendations({ state: emptyState("history"), ledger, learning: learning() }).find((x) => x.topicId === "yanlilik")!;
    expect(r.evidence.some(([k, v]) => k === "Denenen varyasyon" && v === "12")).toBe(true);
  });
});

describe("tamamlanan konular sürekli önerilmez", () => {
  const withGap = (confirmedAt: string) => {
    const s = emptyState("fictional");
    s.decisions.push(decision({ source: "", confirmedAt }));
    return s;
  };
  it("tamamlandıktan önceki davranış için önerilmez", () => {
    const recs = recommendations({ state: withGap("2026-12-01T00:00:00Z"), ledger: EMPTY_LEDGER, learning: learning(done("kaynak", "2026-12-10T00:00:00Z")) });
    expect(recs.map((r) => r.topicId)).not.toContain("kaynak");
  });
  it("tamamlandıktan sonra aynı eksik yeniden olursa nedeniyle tekrar önerilir", () => {
    const r = recommendations({ state: withGap("2026-12-15T00:00:00Z"), ledger: EMPTY_LEDGER, learning: learning(done("kaynak", "2026-12-10T00:00:00Z")) })[0];
    expect(r.topicId).toBe("kaynak");
    expect(r.repeat).toContain("tamamladın; sonrasında aynı durum yeniden oluştu");
  });
  it("tarihi bilinmeyen v9 öncesi tamamlama da tekrar önermez", () => {
    const recs = recommendations({ state: withGap("2026-12-15T00:00:00Z"), ledger: EMPTY_LEDGER, learning: learning(EMPTY_LEARNING, new Set(["kaynak"])) });
    expect(recs.map((r) => r.topicId)).not.toContain("kaynak");
  });
  it("gizlenen öneri döner­mez; yeni bir kayıt yeni öneri üretir", () => {
    const s = withGap("2026-12-15T00:00:00Z");
    const first = recommendations({ state: s, ledger: EMPTY_LEDGER, learning: learning() })[0];
    const store = dismissRecommendation(EMPTY_LEARNING, first.id);
    expect(recommendations({ state: s, ledger: EMPTY_LEDGER, learning: learning(store) })).toEqual([]);
    s.decisions.push(decision({ id: "d2", source: "", confirmedAt: "2026-12-16T00:00:00Z" }));
    expect(recommendations({ state: s, ledger: EMPTY_LEDGER, learning: learning(store) })[0].id).toBe("kaynak:d2");
  });
  it("konu başına tek öneri: en öncelikli ve en yeni olan", () => {
    const s = emptyState("fictional");
    s.decisions.push(decision({ id: "eski", source: "", confirmedAt: "2026-12-01T00:00:00Z" }));
    s.decisions.push(decision({ id: "yeni", source: "", confirmedAt: "2026-12-05T00:00:00Z" }));
    const recs = recommendations({ state: s, ledger: EMPTY_LEDGER, learning: learning() });
    expect(recs.filter((r) => r.topicId === "kaynak").map((r) => r.id)).toEqual(["kaynak:yeni"]);
  });
});

describe("Ana Sayfa seçimi", () => {
  it("her alandan bir öneri öne alınır", async () => {
    const { pickDiverse } = await import("./recommendations");
    const mk = (id: string, area: "decision" | "portfolio" | "lab") => ({ id, area }) as never;
    const list = [mk("k", "decision"), mk("p", "decision"), mk("c", "portfolio"), mk("s", "lab"), mk("y", "lab")];
    expect(pickDiverse(list, 3).map((r: { id: string }) => r.id)).toEqual(["k", "c", "s"]);
    expect(pickDiverse(list, 5).map((r: { id: string }) => r.id)).toEqual(["k", "c", "s", "p", "y"]);
  });
});
