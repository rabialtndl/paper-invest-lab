import type {
  DataMode,
  LabState,
  MarketSnapshot,
  OrderDraft,
  ReasonDraft,
  Trade,
  DecisionRecord,
} from "./model";
import { quantityUnit } from "./format";
import { END_DATE, forwardTarget } from "./history/access";
import {
  FICTIONAL_START_DATE,
  FICTIONAL_END_DATE,
  FICTIONAL_SCENARIO_ID,
  fictionalDate,
} from "./fictional-scenario";

export const moneyRound = (n: number) =>
  Math.round((n + Number.EPSILON) * 100) / 100;
export const newId = () => crypto.randomUUID();
export const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
export function addMonth(date: string) {
  const d = new Date(`${date}T12:00:00Z`),
    day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + 1);
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d.toISOString().slice(0, 10);
}
export const storageKey = (mode: DataMode) =>
  mode === "history"
    ? "paper-invest-lab:v1:history"
    : `paper-invest-lab:v1:fictional:${FICTIONAL_SCENARIO_ID}`;

export function forwardSimulationDate(state: LabState, requested: string) {
  const target = forwardTarget(
    state.account.simulationDate,
    requested,
    state.dataMode === "history" ? END_DATE : FICTIONAL_END_DATE,
  );
  return state.dataMode === "fictional" ? fictionalDate(target) : target;
}

export function reviewDateFor(mode: DataMode, date: string, horizon: number) {
  const target = addDays(date, horizon);
  return mode === "fictional"
    ? fictionalDate(target > FICTIONAL_END_DATE ? FICTIONAL_END_DATE : target)
    : target;
}
export function emptyState(
  mode: DataMode,
  date = mode === "history" ? "2022-01-03" : FICTIONAL_START_DATE,
): LabState {
  const balance = mode === "history" ? 10000 : 100000;
  return {
    version: 1,
    dataMode: mode,
    account: {
      id: newId(),
      dataMode: mode,
      currency: mode === "history" ? "USD" : "TRY",
      startingBalance: balance,
      cash: balance,
      openedAt: new Date().toISOString(),
      simulationDate: date,
      initialDate: date,
    },
    positions: [],
    trades: [],
    decisions: [],
    evaluations: [],
    lessonProgress: [],
    recentSearches: [],
    welcomeDismissed: false,
  };
}
export function quantityHeld(state: LabState, ticker: string) {
  return (
    state.positions
      .find((p) => p.ticker === ticker)
      ?.lots.reduce((s, l) => s + l.quantity, 0) ?? 0
  );
}
export function positionValue(
  state: LabState,
  market: MarketSnapshot,
  ticker: string,
) {
  const company = market.companies.find((c) => c.ticker === ticker);
  if (!company) return 0;
  return (
    state.positions
      .find((p) => p.ticker === ticker)
      ?.lots.reduce(
        (sum, lot) =>
          sum +
          (lot.quantity * lot.price * company.quote.adjustedClose) /
            lot.adjustedPrice,
        0,
      ) ?? 0
  );
}
export function portfolioValue(state: LabState, market: MarketSnapshot) {
  return (
    state.account.cash +
    state.positions.reduce(
      (s, p) => s + positionValue(state, market, p.ticker),
      0,
    ) +
    state.trades.reduce((s, t) => s + (t.totalReturnAdjustment ?? 0), 0)
  );
}
/** Closing-price buys earn nothing before purchase; today's sales still earn today's move. */
export function dailyPortfolioPnl(state: LabState, market: MarketSnapshot) {
  return state.trades
    .filter((t) => t.side === "buy" && t.dataDate < market.asOf)
    .reduce((sum, buy) => {
      const company = market.companies.find((c) => c.ticker === buy.ticker);
      if (!company) return sum;
      const soldBefore = state.trades
        .filter((t) => t.side === "sell" && t.dataDate < market.asOf)
        .flatMap((t) => t.linkedBuys)
        .filter((l) => l.decisionId === buy.decisionId)
        .reduce((n, l) => n + l.quantity, 0);
      const quantity = Math.max(0, buy.quantity - soldBefore);
      return (
        sum +
        ((quantity * buy.price) / buy.adjustedPrice) *
          (company.quote.adjustedClose - company.previousQuote.adjustedClose)
      );
    }, 0);
}
export const isReady = (state: LabState, decision: DecisionRecord) =>
  decision.side === "buy" &&
  (Boolean(decision.earlyReadyAt) ||
    state.account.simulationDate >= decision.reviewDate);

export function orderError(
  state: LabState,
  market: MarketSnapshot,
  order: OrderDraft,
): string | undefined {
  if (state.dataMode !== market.dataMode)
    return "Veri modu uyuşmuyor. Ekranı yenile.";
  const company = market.companies.find((c) => c.ticker === order.ticker);
  if (
    !company ||
    company.quote.date !== state.account.simulationDate ||
    market.asOf !== state.account.simulationDate
  )
    return "Bu tarihte kullanılabilir fiyat yok.";
  if (order.dataDate !== state.account.simulationDate)
    return "İşlem tarihi değişti. Emir adımına dönüp tarihi kontrol et.";
  if (!Number.isSafeInteger(order.quantity) || order.quantity < 1)
    return `En az 1 tam ${quantityUnit(state.dataMode)} gir.`;
  if (
    order.side === "buy" &&
    moneyRound(order.quantity * company.quote.close) > state.account.cash
  )
    return "Yetersiz sanal nakit. Adedi azalt.";
  if (
    order.side === "sell" &&
    order.quantity > quantityHeld(state, order.ticker)
  )
    return `Eldeki ${quantityUnit(state.dataMode)} sayısını aşamazsın.`;
}
export function reasonError(
  reason: ReasonDraft,
  hasChecklist = false,
): string | undefined {
  if (!reason.reason.trim()) return "Kendi cümlenle bir gerekçe yaz.";
  if (![7, 30, 90].includes(reason.horizon ?? 0))
    return "Bir değerlendirme vadesi seç.";
  if (
    !Number.isInteger(reason.confidence) ||
    reason.confidence < 1 ||
    reason.confidence > 5
  )
    return "Güven düzeyini 1–5 arasında seç.";
  if (reason.source.trim()) {
    try {
      const url = new URL(reason.source);
      if (!["https:", "http:"].includes(url.protocol))
        return "Kaynak için http veya https bağlantısı kullan.";
    } catch {
      return "Geçerli bir kaynak bağlantısı gir veya boş bırak.";
    }
  }
  if (hasChecklist && !reason.checklistStatus)
    return "Kontrol maddesini uyguladığını veya bu karar için geçerli olmadığını belirt.";
}

export function confirmTrade(
  state: LabState,
  market: MarketSnapshot,
  now = new Date().toISOString(),
): { state: LabState; decisionId: string } {
  const order = state.orderDraft,
    reason = state.reasonDraft;
  if (!order || !reason)
    throw new Error("İşlem taslağı bulunamadı. Emir adımına dön.");
  const error =
    orderError(state, market, order) ??
    reasonError(reason, Boolean(state.activeChecklist));
  if (error) throw new Error(error);
  const company = market.companies.find((c) => c.ticker === order.ticker)!;
  if (company.quote.close !== order.price)
    throw new Error(
      "Fiyat değişti. Emir adımına dönüp yeni fiyatı kontrol et.",
    );
  const next = structuredClone(state),
    decisionId = newId(),
    tradeId = newId();
  const price = company.quote.close,
    adjustedPrice = company.quote.adjustedClose;
  const gross = moneyRound(order.quantity * price);
  const portfolio = portfolioValue(state, market);
  const trade: Trade = {
    ...(state.demo ? { demo: true as const } : {}),
    id: tradeId,
    dataMode: state.dataMode,
    decisionId,
    ticker: order.ticker,
    side: order.side,
    quantity: order.quantity,
    price,
    adjustedPrice,
    dataDate: company.quote.date,
    confirmedAt: now,
    simulationDate: state.account.simulationDate,
    realizedPnl: 0,
    totalReturnAdjustment: 0,
    linkedBuys: [],
  };
  const decision: DecisionRecord = {
    ...(state.demo ? { demo: true as const } : {}),
    id: decisionId,
    dataMode: state.dataMode,
    tradeId,
    ticker: order.ticker,
    side: order.side,
    reasonType: reason.reasonType,
    reason: reason.reason.trim(),
    source: reason.source.trim() || undefined,
    horizon: reason.horizon!,
    confidence: reason.confidence,
    exitPlan: reason.exitPlan.trim() || undefined,
    positionPercent:
      portfolio > 0
        ? ((positionValue(state, market, order.ticker) +
            (order.side === "buy" ? gross : -gross)) /
            portfolio) *
          100
        : 0,
    confirmedAt: now,
    simulationDate: state.account.simulationDate,
    reviewDate: reviewDateFor(
      state.dataMode,
      state.account.simulationDate,
      reason.horizon!,
    ),
    locked: true,
    notes: [],
    checklist: state.activeChecklist
      ? {
          itemId: state.activeChecklist.id,
          kind: state.activeChecklist.kind,
          text: state.activeChecklist.text,
          status: reason.checklistStatus!,
          lessonId: state.activeChecklist.lessonId,
          sourceDecisionId: state.activeChecklist.sourceDecisionId,
        }
      : undefined,
  };
  if (order.side === "buy") {
    let position = next.positions.find((p) => p.ticker === order.ticker);
    if (!position) {
      position = { ticker: order.ticker, lots: [] };
      next.positions.push(position);
    }
    position.lots.push({
      decisionId,
      quantity: order.quantity,
      price,
      adjustedPrice,
      date: state.account.simulationDate,
    });
    next.account.cash = moneyRound(next.account.cash - gross);
  } else {
    const position = next.positions.find((p) => p.ticker === order.ticker)!;
    let remaining = order.quantity;
    for (const lot of position.lots) {
      const matched = Math.min(remaining, lot.quantity);
      if (matched <= 0) continue;
      const cost = matched * lot.price,
        proceeds = (matched * lot.price * adjustedPrice) / lot.adjustedPrice;
      trade.linkedBuys.push({
        decisionId: lot.decisionId,
        quantity: matched,
        cost,
        proceeds,
      });
      trade.realizedPnl += proceeds - cost;
      trade.totalReturnAdjustment! += proceeds - matched * price;
      lot.quantity -= matched;
      remaining -= matched;
      const buy = next.decisions.find((d) => d.id === lot.decisionId)!;
      buy.earlyReadyAt ??= state.account.simulationDate;
    }
    position.lots = position.lots.filter((l) => l.quantity > 0);
    next.positions = next.positions.filter((p) => p.lots.length > 0);
    next.account.cash = moneyRound(next.account.cash + gross);
  }
  next.trades.push(trade);
  const afterTotal = portfolioValue(next, market);
  decision.positionPercent =
    afterTotal > 0
      ? (positionValue(next, market, order.ticker) / afterTotal) * 100
      : 0;
  next.decisions.push(decision);
  delete next.orderDraft;
  delete next.reasonDraft;
  return { state: next, decisionId };
}

export function decodeStored(raw: string, mode: DataMode): LabState {
  const s = JSON.parse(raw) as LabState;
  if (
    s.version !== 1 ||
    s.dataMode !== mode ||
    s.account?.dataMode !== mode ||
    !Number.isFinite(s.account.cash) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(s.account.simulationDate) ||
    (mode === "fictional" &&
      fictionalDate(s.account.simulationDate) !== s.account.simulationDate) ||
    ![
      "positions",
      "trades",
      "decisions",
      "evaluations",
      "lessonProgress",
      "recentSearches",
    ].every((k) => Array.isArray(s[k as keyof LabState])) ||
    s.trades.some((t) => t.dataMode !== mode) ||
    s.decisions.some((d) => d.dataMode !== mode) ||
    s.evaluations.some((e) => e.dataMode !== mode)
  ) {
    throw new Error(
      "Kayıt biçimi geçersiz veya veri modu uyuşmuyor. Mevcut kayıt değiştirilmedi.",
    );
  }
  return s;
}
