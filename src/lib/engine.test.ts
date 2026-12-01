import { describe, expect, it } from "vitest";
import {
  confirmTrade,
  decodeStored,
  emptyState,
  isReady,
  orderError,
  portfolioValue,
  reasonError,
  storageKey,
  syncFictionalDate,
  dailyPortfolioPnl,
} from "./engine";
import { fictionalSnapshot } from "./fictional";
import type { LabState } from "./model";
function draft(
  state = emptyState("fictional", "2026-01-01"),
  quantity = 2,
): LabState {
  state.orderDraft = {
    ticker: "KRDEN",
    side: "buy",
    quantity,
    price: 40.2,
    dataDate: state.account.simulationDate,
  };
  state.reasonDraft = {
    reasonType: "Şirket verisi",
    reason: "Açıklamayı dönem sonunda yeniden kontrol edeceğim.",
    source: "",
    horizon: 7,
    confidence: 3,
    exitPlan: "",
  };
  return state;
}
describe("Atomic paper trade and learning records", () => {
  it("rejects a draft from a previous day even when the fixed fictional price is unchanged", () => {
    const state = draft();
    state.account.simulationDate = "2026-01-02";
    expect(() => confirmTrade(state, fictionalSnapshot("2026-01-02"))).toThrow(
      "İşlem tarihi değişti",
    );
    state.orderDraft!.dataDate = "2026-01-02";
    expect(
      confirmTrade(state, fictionalSnapshot("2026-01-02")).state.trades[0]
        .dataDate,
    ).toBe("2026-01-02");
  });
  it("excludes same-day closing buys and keeps same-day sold lots in the daily return", () => {
    let market = {
      ...fictionalSnapshot("2026-01-01"),
      dataMode: "history" as const,
    };
    let state = confirmTrade(
      draft(emptyState("history", "2026-01-01"), 2),
      market,
    ).state;
    market = { ...fictionalSnapshot("2026-01-04"), dataMode: "history" };
    let company = market.companies.find((c) => c.ticker === "KRDEN")!;
    company.quote.close = company.quote.adjustedClose = 44.22;
    company.previousQuote.close = company.previousQuote.adjustedClose = 40.2;
    state.account.simulationDate = "2026-01-04";
    state = draft(state, 1);
    state.orderDraft!.price = 44.22;
    state = confirmTrade(state, market).state;
    expect(dailyPortfolioPnl(state, market)).toBeCloseTo(8.04);
    state = draft(state, 2);
    state.orderDraft!.price = 44.22;
    state.orderDraft!.side = "sell";
    state = confirmTrade(state, market).state;
    expect(dailyPortfolioPnl(state, market)).toBeCloseTo(8.04);
    state.account.simulationDate = "2026-01-05";
    market = { ...fictionalSnapshot("2026-01-05"), dataMode: "history" };
    company = market.companies.find((c) => c.ticker === "KRDEN")!;
    company.quote.adjustedClose = 45;
    company.previousQuote.adjustedClose = 44.22;
    expect(dailyPortfolioPnl(state, market)).toBeCloseTo(0.78);
    expect(
      dailyPortfolioPnl(
        emptyState("fictional"),
        fictionalSnapshot("2026-01-05"),
      ),
    ).toBe(0);
  });
  it("matures fictional reviews with the wall clock without rewinding developer time or historical replay", () => {
    const bought = confirmTrade(draft(), fictionalSnapshot("2026-01-01")).state;
    expect(
      isReady(syncFictionalDate(bought, "2026-01-08"), bought.decisions[0]),
    ).toBe(true);
    expect(bought.account.simulationDate).toBe("2026-01-01");
    expect(syncFictionalDate(bought, "2025-12-31")).toBe(bought);
    const history = emptyState("history");
    expect(syncFictionalDate(history, "2026-12-01")).toBe(history);
  });
  it("requires a nonblank reason and review horizon at confirm, not only in the UI", () => {
    const state = draft(),
      market = fictionalSnapshot("2026-01-01");
    state.reasonDraft!.reason = "  ";
    expect(() => confirmTrade(state, market)).toThrow();
    state.reasonDraft!.reason = "Gerekçe";
    delete state.reasonDraft!.horizon;
    expect(() => confirmTrade(state, market)).toThrow();
    expect(
      reasonError({
        ...state.reasonDraft!,
        horizon: 7,
        source: "javascript:alert(1)",
      }),
    ).toBeTruthy();
  });
  it("rechecks available cash, integer lots, mode, and price at confirmation", () => {
    const state = draft(),
      market = fictionalSnapshot("2026-01-01");
    state.account.cash = 1;
    expect(() => confirmTrade(state, market)).toThrow("Yetersiz");
    state.account.cash = 100000;
    state.orderDraft!.quantity = 1.5;
    expect(() => confirmTrade(state, market)).toThrow("tam lot");
    state.orderDraft!.quantity = 2;
    state.orderDraft!.price = 41;
    expect(() => confirmTrade(state, market)).toThrow("Fiyat değişti");
    expect(
      orderError(state, { ...market, dataMode: "history" }, state.orderDraft!),
    ).toContain("modu");
  });
  it("persists one locked decision plus a trade/position/cash atomically and clears drafts", () => {
    const state = draft(),
      market = fictionalSnapshot("2026-01-01"),
      result = confirmTrade(state, market);
    expect(state.trades).toHaveLength(0);
    expect(result.state.account.cash).toBe(99919.6);
    expect(result.state.decisions[0]).toMatchObject({
      locked: true,
      reason: state.reasonDraft!.reason,
      reviewDate: "2026-01-08",
      dataMode: "fictional",
    });
    expect(result.state.positions[0].lots[0].quantity).toBe(2);
    expect(result.state.orderDraft).toBeUndefined();
    expect(result.state.reasonDraft).toBeUndefined();
    expect(portfolioValue(result.state, market)).toBeCloseTo(100000);
    expect(isReady(result.state, result.state.decisions[0])).toBe(false);
    result.state.account.simulationDate = "2026-01-08";
    expect(isReady(result.state, result.state.decisions[0])).toBe(true);
    const recovered = decodeStored(JSON.stringify(result.state), "fictional");
    expect(recovered.decisions).toEqual(result.state.decisions);
  });
  it("matches sales FIFO, prevents overselling, updates lots/cash and opens only matched buys early", () => {
    const market = fictionalSnapshot("2026-01-01");
    const first = confirmTrade(draft(undefined, 2), market),
      second = confirmTrade(draft(first.state, 3), market);
    const state = second.state;
    state.orderDraft = {
      ticker: "KRDEN",
      side: "sell",
      quantity: 6,
      price: 40.2,
      dataDate: "2026-01-01",
    };
    state.reasonDraft = draft().reasonDraft;
    expect(() => confirmTrade(state, market)).toThrow("Eldeki");
    state.orderDraft.quantity = 1;
    const result = confirmTrade(state, market).state;
    expect(result.trades.at(-1)!.linkedBuys).toMatchObject([
      { decisionId: first.decisionId, quantity: 1 },
    ]);
    expect(isReady(result, result.decisions[0])).toBe(true);
    expect(isReady(result, result.decisions[1])).toBe(false);
    expect(result.positions[0].lots.map((l) => l.quantity)).toEqual([1, 3]);
    expect(result.account.cash).toBe(99839.2);
  });
  it("records previous decision and lesson links plus checklist application or skipping", () => {
    const state = draft();
    state.activeChecklist = {
      id: "item",
      kind: "source",
      text: "Kaynak ekle",
      lessonId: "kaynak",
      sourceDecisionId: "older",
      savedAt: "now",
    };
    expect(() => confirmTrade(state, fictionalSnapshot("2026-01-01"))).toThrow(
      "Kontrol maddesini",
    );
    state.reasonDraft!.checklistStatus = "skipped";
    expect(
      confirmTrade(state, fictionalSnapshot("2026-01-01")).state.decisions[0]
        .checklist,
    ).toMatchObject({
      sourceDecisionId: "older",
      lessonId: "kaynak",
      status: "skipped",
    });
  });
  it("never mixes mode namespaces or records, and rejects incompatible stored state", () => {
    expect(storageKey("history")).not.toBe(storageKey("fictional"));
    const f = confirmTrade(draft(), fictionalSnapshot("2026-01-01")).state,
      h = emptyState("history");
    expect(h.account.cash).toBe(10000);
    expect(h.decisions).toHaveLength(0);
    expect(() => decodeStored(JSON.stringify(f), "history")).toThrow();
    h.decisions = f.decisions;
    expect(() => decodeStored(JSON.stringify(h), "history")).toThrow();
  });
  it("includes adjusted dividends in value, not spendable cash, and preserves return on sale", () => {
    const state = draft(emptyState("history", "2026-01-01"), 2),
      market = {
        ...fictionalSnapshot("2026-01-01"),
        dataMode: "history" as const,
      };
    const c = market.companies.find((c) => c.ticker === "KRDEN")!;
    c.quote.adjustedClose = 38;
    let bought = confirmTrade(state, market).state;
    const cash = bought.account.cash;
    c.quote.close = 40.2;
    c.quote.adjustedClose = 39;
    expect(bought.account.cash).toBe(cash);
    const before = portfolioValue(bought, market);
    expect(before).toBeGreaterThan(10000);
    bought = draft(bought);
    bought.orderDraft!.side = "sell";
    const sold = confirmTrade(bought, market).state;
    expect(sold.account.cash).toBe(10000);
    expect(portfolioValue(sold, market)).toBeCloseTo(before);
  });
});
