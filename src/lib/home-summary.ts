/**
 * Ana Sayfa özeti: yalnızca kullanıcının kayıtlarından (kararlar,
 * değerlendirmeler, işlemler, ders ilerlemesi, laboratuvar defteri) hesaplanır.
 * Sabit ya da örnek değer içermez; kayıt yoksa ilgili alan boş döner.
 */
import type { DecisionRecord, LabState } from "./model";
import { isReady } from "./engine";
import { dateLabel } from "./format";
import type { Recommendation } from "./explain/recommendations";
import { TOPICS } from "./learning/topics";
import {
  EMPTY_LEARNING,
  legacyCompleted,
  progressSummary,
  topicStatus,
  type LearningStore,
} from "./learning/progress";
import {
  SIGNALS,
  type ExperimentLedger,
  type LockedExperiment,
} from "./backtest/model";

export interface NextAction {
  kind:
    | "evaluate"
    | "first-trade"
    | "lesson"
    | "recommendation"
    | "first-test"
    | "run-test"
    | "advance";
  title: string;
  /** Neden bu adım önerildi: hangi kayıttan geldiği. */
  reason: string;
  href: string;
  cta: string;
  demo?: boolean;
  /** kind === "recommendation" ise önerinin kendisi (kanıt ve kaynakla). */
  recommendation?: Recommendation;
}

export interface StrategySummary {
  locked: number;
  tested: number;
  waitingForTest: LockedExperiment[];
  latest?: {
    experiment: LockedExperiment;
    signals: string;
    strategyCagr: number;
    spyCagr: number;
    equalWeightCagr: number;
    sharpe: number | null;
    spySharpe: number | null;
  };
  demo: boolean;
}

export interface HomeSummary {
  ready: DecisionRecord[];
  upcoming: { count: number; next?: DecisionRecord };
  evaluated: number;
  strategies: StrategySummary;
  learning: {
    completed: number;
    total: number;
    percent: number;
    /** Açılmış ama bitmemiş ilk ders ya da kararların işaret ettiği ders. */
    continueLesson?: { id: string; title: string; why: string };
  };
  nextAction: NextAction;
}

const signalNames = (e: LockedExperiment) =>
  e.lock.rule.signals
    .map((s) => SIGNALS.find((x) => x.id === s)?.title ?? s)
    .join(" + ");

export function strategySummary(ledger: ExperimentLedger): StrategySummary {
  const tested = ledger.experiments.filter((e) => e.test);
  const waiting = ledger.experiments.filter((e) => !e.test);
  const last = [...tested].sort((a, b) =>
    a.lock.lockedAt < b.lock.lockedAt ? 1 : -1,
  )[0];
  return {
    locked: ledger.experiments.length,
    tested: tested.length,
    waitingForTest: waiting,
    demo: Boolean(ledger.demo),
    latest: last?.test && {
      experiment: last,
      signals: signalNames(last),
      strategyCagr: last.test.strategy.cagr,
      spyCagr: last.test.spy.cagr,
      equalWeightCagr: last.test.equalWeight.cagr,
      sharpe: last.test.strategy.sharpe,
      spySharpe: last.test.spy.sharpe,
    },
  };
}

export function homeSummary(
  state: LabState,
  ledger: ExperimentLedger,
  learning: {
    store: LearningStore;
    legacy: Set<string>;
    recommendations?: Recommendation[];
  } = {
    store: EMPTY_LEARNING,
    legacy: new Set(),
  },
): HomeSummary {
  const saved = new Set(
    state.evaluations.filter((e) => e.savedAt).map((e) => e.decisionId),
  );
  const buys = state.decisions.filter((d) => d.side === "buy");
  const ready = buys
    .filter((d) => isReady(state, d) && !saved.has(d.id))
    .sort((a, b) => (a.reviewDate < b.reviewDate ? -1 : 1));
  const waiting = buys
    .filter((d) => !isReady(state, d))
    .sort((a, b) => (a.reviewDate < b.reviewDate ? -1 : 1));

  const legacy = new Set([...learning.legacy, ...legacyCompleted([state])]);
  const status = (id: string) => topicStatus(learning.store, id, legacy);
  const progress = progressSummary(
    learning.store,
    TOPICS.map((t) => t.id),
    legacy,
  );
  const started = TOPICS.find((t) => status(t.id) === "started");
  // Kişisel öneriler (kurallı): kararların, portföyün ve testlerin üzerinden.
  const recs = learning.recommendations ?? [];
  let continueLesson: HomeSummary["learning"]["continueLesson"];
  if (started) {
    continueLesson = {
      id: started.id,
      title: started.title,
      why: "Yarım kalan konu",
    };
  } else if (recs[0]) {
    continueLesson = {
      id: recs[0].topicId,
      title: recs[0].topicTitle,
      why: recs[0].reason,
    };
  }

  const strategies = strategySummary(ledger);

  let nextAction: NextAction;
  if (ready.length) {
    const d = ready[0];
    nextAction = {
      kind: "evaluate",
      title: `${d.ticker} kararını değerlendir`,
      reason: `Vade günü geldi${ready.length > 1 ? ` · ${ready.length} karar bekliyor` : ""}`,
      href: `/karar/${d.id}`,
      cta: "Değerlendir",
      demo: d.demo,
    };
  } else if (recs[0]) {
    const r = recs[0];
    nextAction = {
      kind: "recommendation",
      title: r.topicTitle,
      reason: r.reason,
      href: `/ogren/${r.topicId}`,
      cta: "Konuya git",
      demo: r.demo,
      recommendation: r,
    };
  } else if (started) {
    nextAction = {
      kind: "lesson",
      title: started.title,
      reason: "Yarım kalan konu",
      href: `/ogren/${started.id}`,
      cta: "Devam et",
    };
  } else if (!state.trades.length) {
    nextAction = {
      kind: "first-trade",
      title: "İlk sanal işlemini yap",
      reason: "Henüz işlem kaydın yok",
      href: "/piyasalar?arama=1",
      cta: "Hisse seç",
    };
  } else if (strategies.waitingForTest.length) {
    nextAction = {
      kind: "run-test",
      title: "Kilitli kuralını test et",
      reason: `${strategies.waitingForTest.length} kural test dönemini bekliyor`,
      href: "/stratejiler",
      cta: "Teste git",
      demo: strategies.demo,
    };
  } else if (!strategies.tested) {
    nextAction = {
      kind: "first-test",
      title: "İlk stratejini test et",
      reason: "Bir fikri kurala çevirip geçmiş veride dene",
      href: "/stratejiler",
      cta: "Stratejiler",
    };
  } else {
    nextAction = {
      kind: "advance",
      title: waiting[0]
        ? `${waiting[0].ticker} kararının vadesine kadar ilerle`
        : "Yeni bir karar ver",
      reason: waiting[0]
        ? `Vade günü ${dateLabel(waiting[0].reviewDate, state.dataMode)}`
        : "Bekleyen değerlendirmen yok",
      href: waiting[0] ? `/karar/${waiting[0].id}` : "/piyasalar?arama=1",
      cta: waiting[0] ? "Karara bak" : "Hisse seç",
      demo: waiting[0]?.demo,
    };
  }

  return {
    ready,
    upcoming: { count: waiting.length, next: waiting[0] },
    evaluated: buys.filter((d) => saved.has(d.id)).length,
    strategies,
    learning: {
      completed: progress.done,
      total: progress.total,
      percent: progress.percent,
      continueLesson,
    },
    nextAction,
  };
}
