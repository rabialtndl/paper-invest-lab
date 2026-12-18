/**
 * Kurallı öğrenme önerileri (AI değil).
 *
 * Kullanıcının kendi kayıtlarından (kararlar, pozisyonlar, laboratuvar
 * sonuçları) eşik kurallarıyla öneri üretir. Her öneri, hangi kayıttan ve
 * hangi hesaplanan rakamdan doğduğunu cümle ve kanıt satırlarıyla yazar.
 * Hiçbir işlemi veya testi engellemez; yalnızca ilgili konuyu gösterir.
 * Öneriler yatırım tavsiyesi değildir: "şunu sat" değil, "bu konuya bak" der.
 */
import type { DecisionRecord, LabState, MarketSnapshot } from "../model";
import { isReady, portfolioValue, positionValue } from "../engine";
import { dateLabel } from "../format";
import type { ExperimentLedger, LockedExperiment, PeriodResult } from "../backtest/model";
import { SIGNALS } from "../backtest/model";
import { topicById } from "../learning/topics";
import type { LearningStore } from "../learning/progress";
import type { ExplanationSource } from "./types";

/** Eşikler: kodda ve belgede aynı; değiştirmek için tek yer. */
export const THRESHOLDS = {
  /** Tek pozisyonun toplam portföydeki payı. */
  positionShare: 0.2,
  /** Karar anında seçilen pay. */
  decisionShare: 20,
  /** Yatırılan tutarın tek sektörde toplanan payı (en az 2 pozisyonla). */
  sectorShare: 0.6,
  /** Strateji en büyük düşüşü: SPY'dan bu kadar puan derin ya da mutlak eşik. */
  drawdownGap: 0.1,
  drawdownAbs: 0.35,
  /** Yıllık devir (kat). */
  turnover: 4,
  /** Maliyetsiz − maliyetli yıllık getiri farkı. */
  costGap: 0.005,
  /** Keşif ile test arasındaki yıllık getiri farkı. */
  periodGap: 0.05,
  /** Denenen kural varyasyonu sayısı. */
  variations: 10,
  /** Son kaç karar incelenir. */
  recentDecisions: 5,
} as const;

export type RecommendationArea = "decision" | "portfolio" | "lab" | "learning";
export interface Recommendation {
  /** Kural + kayıt; yeni bir kayıt yeni bir kimlik üretir. */
  id: string;
  rule: string;
  topicId: string;
  topicTitle: string;
  area: RecommendationArea;
  /** "… olduğu için bu konuyu öneriyoruz." */
  reason: string;
  evidence: [label: string, value: string][];
  /** Önerinin doğduğu kayıt. */
  from: { label: string; href: string };
  /** Konu daha önce tamamlandıysa neden yeniden gösterildiği. */
  repeat?: string;
  demo?: boolean;
  priority: number;
  at: string;
  source: ExplanationSource;
}

export interface RecommendationInput {
  state: LabState;
  market?: MarketSnapshot;
  ledger: ExperimentLedger;
  learning: { store: LearningStore; legacy: Set<string> };
}

const pct = (r: number, d = 1) =>
  `%${(r * 100).toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
const negPct = (r: number) => `−${pct(Math.abs(r))}`;
const num = (n: number, d = 2) =>
  n.toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d });

/** İki ondalıkta eşit görünen değerleri ayırt etmek için gerekirse üç ondalık. */
const pair = (a: number, b: number) =>
  num(a) === num(b) ? [num(a, 3), num(b, 3)] : [num(a), num(b)];
/** Cümle içi tarih: senaryo günü eki olmadan. */
const day = (iso: string, mode: LabState["dataMode"]) =>
  dateLabel(iso, mode).split(" · ")[0];

type Draft = Omit<Recommendation, "topicTitle" | "source" | "repeat">;

/** Tamamlanma tarihi (yeni kayıt ya da v9 öncesi ders). Tarih bilinmiyorsa "unknown". */
function completedAt(id: string, input: RecommendationInput): string | "unknown" | undefined {
  const p = input.learning.store.topics[id]?.completedAt;
  if (p) return p;
  const legacy = input.state.lessonProgress.find((l) => l.lessonId === id && l.completedAt)?.completedAt;
  if (legacy) return legacy;
  return input.learning.legacy.has(id) ? "unknown" : undefined;
}

function decisionRules(state: LabState): Draft[] {
  const out: Draft[] = [];
  const evaluated = new Set(state.evaluations.filter((e) => e.savedAt).map((e) => e.decisionId));
  const recent = state.decisions
    .filter((d) => d.dataMode === state.dataMode && d.side === "buy")
    .sort((a, b) => (a.confirmedAt < b.confirmedAt ? 1 : -1))
    .slice(0, THRESHOLDS.recentDecisions);
  const ref = (d: DecisionRecord) => ({
    label: `${d.ticker} kararı · ${day(d.simulationDate, state.dataMode)}`,
    href: `/karar/${d.id}`,
  });
  for (const d of recent) {
    const base = { area: "decision" as const, from: ref(d), demo: d.demo, at: d.confirmedAt };
    if (!d.source?.trim() || d.reasonType === "Duyum")
      out.push({
        ...base,
        id: `kaynak:${d.id}`,
        rule: "Gerekçede kaynak yok",
        topicId: "kaynak",
        reason: !d.source?.trim()
          ? `${d.ticker} kararında kaynak bağlantısı olmadığı için bu konuyu öneriyoruz.`
          : `${d.ticker} kararının gerekçe türü “Duyum” olduğu için bu konuyu öneriyoruz.`,
        evidence: [
          ["Gerekçe türü", d.reasonType],
          ["Kaynak", d.source?.trim() ? "var" : "yok"],
        ],
        priority: 10,
      });
    if (!d.exitPlan?.trim())
      out.push({
        ...base,
        id: `plan:${d.id}`,
        rule: "Gerekçede çıkış koşulu yok",
        topicId: "plan",
        reason: `${d.ticker} kararında fikrini değiştirecek koşul yazılmadığı için bu konuyu öneriyoruz.`,
        evidence: [
          ["Çıkış koşulu", "yok"],
          ["Değerlendirme vadesi", `${d.horizon} gün`],
        ],
        priority: 11,
      });
    if (d.positionPercent > THRESHOLDS.decisionShare)
      out.push({
        ...base,
        id: `pay-karar:${d.id}`,
        rule: "Karar anında pay yüksek",
        topicId: "pay",
        reason: `${d.ticker} kararında tek işleme portföyün %${num(d.positionPercent, 0)} kadarı ayrıldığı için bu konuyu öneriyoruz.`,
        evidence: [
          ["Karar anındaki pay", `%${num(d.positionPercent, 0)}`],
          ["Kural eşiği", `%${THRESHOLDS.decisionShare}`],
        ],
        priority: 14,
      });
    if (isReady(state, d) && !evaluated.has(d.id))
      out.push({
        ...base,
        id: `cikis:${d.id}`,
        rule: "Vadesi gelen karar değerlendirilmedi",
        topicId: "cikis",
        reason: `${d.ticker} kararının vadesi ${day(d.reviewDate, state.dataMode)} tarihinde geldi ve henüz değerlendirilmediği için bu konuyu öneriyoruz.`,
        evidence: [
          ["Vade", day(d.reviewDate, state.dataMode)],
          ["Değerlendirme", "kaydedilmedi"],
        ],
        priority: 12,
      });
  }
  return out;
}

function portfolioRules(state: LabState, market?: MarketSnapshot): Draft[] {
  if (!market || market.dataMode !== state.dataMode || !state.positions.length) return [];
  const total = portfolioValue(state, market);
  if (total <= 0) return [];
  const out: Draft[] = [];
  const rows = state.positions
    .map((p) => ({
      ticker: p.ticker,
      value: positionValue(state, market, p.ticker),
      sector: market.companies.find((c) => c.ticker === p.ticker)?.sector ?? "Bilinmiyor",
    }))
    .filter((r) => r.value > 0);
  const lastTrade = (ticker: string) =>
    state.trades
      .filter((t) => t.ticker === ticker && t.dataMode === state.dataMode)
      .sort((a, b) => (a.confirmedAt < b.confirmedAt ? 1 : -1))[0];
  const biggest = [...rows].sort((a, b) => b.value - a.value)[0];
  if (biggest && biggest.value / total > THRESHOLDS.positionShare) {
    const share = biggest.value / total;
    const t = lastTrade(biggest.ticker);
    out.push({
      id: `pay-portfoy:${biggest.ticker}:${t?.id ?? ""}`,
      rule: "Tek pozisyonun payı yüksek",
      topicId: "pay",
      area: "portfolio",
      reason: `${biggest.ticker} portföyde ${pct(share)} pay taşıdığı için bu konuyu öneriyoruz. Bu pozisyondaki %10'luk bir değişim toplamı yaklaşık ${pct(share * 0.1)} etkiler.`,
      evidence: [
        [`${biggest.ticker} payı`, pct(share)],
        ["Kural eşiği", pct(THRESHOLDS.positionShare, 0)],
        ["%10 değişimin toplama etkisi", pct(share * 0.1)],
      ],
      from: { label: "Portföyün", href: "/portfoy" },
      demo: t?.demo,
      priority: 20,
      at: t?.confirmedAt ?? "",
    });
  }
  const invested = rows.reduce((s, r) => s + r.value, 0);
  if (rows.length >= 2 && invested > 0) {
    const bySector = new Map<string, number>();
    for (const r of rows) bySector.set(r.sector, (bySector.get(r.sector) ?? 0) + r.value);
    const [sector, value] = [...bySector].sort((a, b) => b[1] - a[1])[0];
    const share = value / invested;
    if (share >= THRESHOLDS.sectorShare) {
      const last = rows
        .map((r) => lastTrade(r.ticker))
        .filter(Boolean)
        .sort((a, b) => (a!.confirmedAt < b!.confirmedAt ? 1 : -1))[0];
      out.push({
        id: `cesit:${sector}:${last?.id ?? ""}`,
        rule: "Yatırımlar tek sektörde toplanmış",
        topicId: "cesitlendirme",
        area: "portfolio",
        reason: `Hisse yatırımlarında ${sector} sektörünün payı ${pct(share)} olduğu için bu konuyu öneriyoruz.`,
        evidence: [
          [`${sector} payı (hisselerin içinde)`, pct(share)],
          ["Pozisyon sayısı", String(rows.length)],
          ["Kural eşiği", pct(THRESHOLDS.sectorShare, 0)],
        ],
        from: { label: "Portföyün", href: "/portfoy" },
        demo: last?.demo,
        priority: 21,
        at: last?.confirmedAt ?? "",
      });
    }
  }
  return out;
}

const signalNames = (e: LockedExperiment) =>
  e.lock.rule.signals.map((s) => SIGNALS.find((x) => x.id === s)?.title ?? s).join(" + ");

function labRules(ledger: ExperimentLedger): Draft[] {
  const latest = [...ledger.experiments].sort((a, b) => (a.lock.lockedAt < b.lock.lockedAt ? 1 : -1))[0];
  if (!latest) return [];
  const r: PeriodResult = latest.test ?? latest.exploration;
  const period = latest.test ? "test" : "keşif";
  const from = { label: `${signalNames(latest)} · ${period} dönemi`, href: "/stratejiler" };
  const base = { area: "lab" as const, from, demo: latest.demo, at: latest.lock.lockedAt };
  const out: Draft[] = [];
  const s = r.strategy, spy = r.spy;
  if (s.sharpe !== null && spy.sharpe !== null && s.sharpe < spy.sharpe) {
    const [a, b] = pair(s.sharpe, spy.sharpe);
    out.push({
      ...base,
      id: `sharpe:${latest.lock.id}:${period}`,
      rule: "Sharpe SPY'dan düşük",
      topicId: "sharpe",
      reason: `Son strateji testinde Sharpe oranı (${a}) SPY'ınkinden (${b}) düşük olduğu için bu konuyu öneriyoruz.`,
      evidence: [
        ["Sharpe · kural", a],
        ["Sharpe · SPY (S&P 500 fonu)", b],
      ],
      priority: 30,
    });
  }
  if (s.maxDrawdown <= -THRESHOLDS.drawdownAbs || s.maxDrawdown < spy.maxDrawdown - THRESHOLDS.drawdownGap)
    out.push({
      ...base,
      id: `dusus:${latest.lock.id}:${period}`,
      rule: "En büyük düşüş yüksek",
      topicId: "sharpe",
      reason: `Son strateji testinde en büyük düşüş (${negPct(s.maxDrawdown)}) yüksek olduğu için bu konuyu öneriyoruz. SPY'da aynı dönemde ${negPct(spy.maxDrawdown)}.`,
      evidence: [
        ["En büyük düşüş · kural", negPct(s.maxDrawdown)],
        ["En büyük düşüş · SPY", negPct(spy.maxDrawdown)],
      ],
      priority: 31,
    });
  const costGap = r.strategyGross.cagr - s.cagr;
  if (s.annualTurnover >= THRESHOLDS.turnover || costGap >= THRESHOLDS.costGap)
    out.push({
      ...base,
      id: `maliyet:${latest.lock.id}:${period}`,
      rule: s.annualTurnover >= THRESHOLDS.turnover ? "Devir yüksek" : "Maliyet kaybı yüksek",
      topicId: "maliyet",
      reason:
        s.annualTurnover >= THRESHOLDS.turnover
          ? `Son strateji testinde yıllık devir ${num(s.annualTurnover, 1)} kat olduğu için bu konuyu öneriyoruz. Maliyet yılda yaklaşık ${num(costGap * 100, 1)} puan götürdü.`
          : `Son strateji testinde işlem maliyeti yıllık getiriden ${num(costGap * 100, 1)} puan götürdüğü için bu konuyu öneriyoruz.`,
      evidence: [
        ["Yıllık devir", `${num(s.annualTurnover, 1)} kat`],
        ["Maliyetsiz / maliyetli yıllık getiri", `${pct(r.strategyGross.cagr)} / ${pct(s.cagr)}`],
        ["Maliyet (her yön)", `${latest.lock.rule.costBps} baz puan`],
      ],
      priority: 32,
    });
  const bias: [string, string][] = [];
  if (s.cagr < r.equalWeight.cagr)
    bias.push(["Kural / aynı evrenin eşit ağırlığı", `${pct(s.cagr)} / ${pct(r.equalWeight.cagr)}`]);
  if (latest.test && Math.abs(latest.test.strategy.cagr - latest.exploration.strategy.cagr) >= THRESHOLDS.periodGap)
    bias.push(["Keşif / test yıllık getiri", `${pct(latest.exploration.strategy.cagr)} / ${pct(latest.test.strategy.cagr)}`]);
  if (latest.variationCount >= THRESHOLDS.variations)
    bias.push(["Denenen varyasyon", String(latest.variationCount)]);
  if (bias.length)
    out.push({
      ...base,
      id: `yanlilik:${latest.lock.id}:${period}`,
      rule: "Sonuç yanlılıklara açık",
      topicId: "yanlilik",
      reason:
        s.cagr < r.equalWeight.cagr
          ? `Son strateji testinde kural, aynı evrenin eşit ağırlıklı ortalamasının gerisinde kaldığı için bu konuyu öneriyoruz.`
          : latest.variationCount >= THRESHOLDS.variations
            ? `Kuralı kilitlemeden önce ${latest.variationCount} varyasyon denediğin için bu konuyu öneriyoruz.`
            : `Keşif ve test dönemlerinin sonuçları belirgin biçimde farklı olduğu için bu konuyu öneriyoruz.`,
      evidence: bias,
      priority: 33,
    });
  // Kural bir sinyali kullanıyor ama o sinyalin konusu henüz yapılmadı: bağlam önerisi.
  const signalTopic: Record<string, string> = {
    momentum: "momentum",
    profitability: "quality",
    roe: "quality",
    lowLeverage: "quality",
  };
  for (const sig of latest.lock.rule.signals) {
    const topicId = signalTopic[sig];
    if (topicId)
      out.push({
        ...base,
        id: `sinyal:${topicId}:${latest.lock.id}`,
        rule: "Kural bu sinyali kullanıyor",
        topicId,
        reason: `Kilitlediğin kural ${SIGNALS.find((x) => x.id === sig)!.title} sinyalini kullandığı için bu konuyu öneriyoruz.`,
        evidence: [["Kuralın sinyalleri", signalNames(latest)]],
        priority: 40,
      });
  }
  return out;
}

/**
 * Bütün kuralları çalıştırır, tamamlanan konuları ayıklar (yalnızca aynı
 * davranış tamamlandıktan sonra yeniden olduysa, nedeniyle tekrar gösterir),
 * gizlenenleri çıkarır ve aynı konudaki önerileri birleştirir.
 */
export function recommendations(
  input: RecommendationInput,
  { perTopic = true }: { perTopic?: boolean } = {},
): Recommendation[] {
  const drafts = [
    ...decisionRules(input.state),
    ...portfolioRules(input.state, input.market),
    ...labRules(input.ledger),
  ];
  const dismissed = input.learning.store.dismissed ?? {};
  const byTopic = new Map<string, Recommendation>();
  for (const d of drafts.sort((a, b) => a.priority - b.priority || (a.at < b.at ? 1 : -1))) {
    if (dismissed[d.id]) continue;
    const topic = topicById(d.topicId);
    if (!topic) continue;
    const done = completedAt(d.topicId, input);
    let repeat: string | undefined;
    if (done) {
      // Tamamlanan konu yalnızca davranış tamamlandıktan sonra yeniden olduysa döner.
      if (done === "unknown" || !d.at || d.at <= done) continue;
      if (d.rule === "Kural bu sinyali kullanıyor") continue;
      repeat = `Bu konuyu ${new Date(done).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} tarihinde tamamladın; sonrasında aynı durum yeniden oluştu.`;
    }
    const rec: Recommendation = { ...d, topicTitle: topic.title, repeat, source: "rule-based" };
    if (!perTopic) {
      byTopic.set(d.id, rec);
      continue;
    }
    if (byTopic.has(d.topicId)) continue; // konu başına en öncelikli tek öneri
    byTopic.set(d.topicId, rec);
  }
  return [...byTopic.values()];
}

/** Belirli bir kayda bağlı öneriler (karar detayı, laboratuvar sonucu). */
export const recommendationsFor = (all: Recommendation[], href: string) =>
  all.filter((r) => r.from.href === href);

/** Önce her alandan (karar, portföy, strateji) en öncelikli öneri, sonra kalanlar. */
export function pickDiverse(all: Recommendation[], n: number): Recommendation[] {
  const out: Recommendation[] = [];
  for (const area of ["decision", "portfolio", "lab"] as const) {
    const first = all.find((r) => r.area === area);
    if (first) out.push(first);
  }
  for (const r of all) if (!out.includes(r)) out.push(r);
  return out.slice(0, n);
}
