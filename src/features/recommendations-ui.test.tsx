import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HomeScreen } from "./home";
import { DecisionScreen, PortfolioScreen } from "./portfolio";
import { emptyState } from "@/lib/engine";
import { useLab } from "@/lib/store";
import { useExperiments } from "@/lib/backtest/client-store";
import { buildDemo } from "@/lib/demo";
import { fictionalSnapshot } from "@/lib/fictional";
import { historyRepository } from "@/lib/history/repository";
import { historySnapshot } from "@/lib/history/access";
import { backtestData } from "@/lib/backtest/repository";
import { runExploration, runTest } from "@/lib/backtest/engine";
import { EXAMPLE, lockRule, type ExperimentLedger } from "@/lib/backtest/model";
import { EMPTY_LEARNING } from "@/lib/learning/progress";
import { recommendations } from "@/lib/explain/recommendations";
import type { LabState, MarketSnapshot } from "@/lib/model";

vi.mock("@/lib/store", () => ({ useLab: vi.fn() }));
vi.mock("@/lib/backtest/client-store", () => ({ useExperiments: vi.fn(), updateExperiments: vi.fn() }));
vi.mock("@/components/time-controls", () => ({ TimeControls: () => null }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), replace: vi.fn() }),
  useSearchParams: vi.fn(() => new URLSearchParams()),
  usePathname: () => "/",
}));

const origin = "https://course-demo.example";
const snap = async (s: LabState, date: string) =>
  s.dataMode === "fictional"
    ? fictionalSnapshot(date)
    : historySnapshot((await historyRepository()).companies, date, s.trades.map((t) => t.dataDate));
const labLedger = (): ExperimentLedger => {
  const lock = lockRule(EXAMPLE, "lab1", "2026-12-18T10:00:00Z", "v");
  return { configurations: [], experiments: [{ lock, receipt: "x", exploration: runExploration(backtestData(), EXAMPLE), test: runTest(backtestData(), lock), variationCount: 1, notes: [] }] };
};
function setup(state: LabState, market: MarketSnapshot, ledger: ExperimentLedger) {
  vi.mocked(useLab).mockReturnValue({ state, market, update: vi.fn(), confirm: vi.fn(), advanceTime: vi.fn() } as never);
  vi.mocked(useExperiments).mockReturnValue({ ledger, error: "" });
}
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

describe("öneriler ekranda nedenleriyle görünür", () => {
  for (const mode of ["fictional", "history"] as const)
    it(`${mode}: Ana Sayfa kişisel önerileri kanıt ve 'AI değil' etiketiyle gösterir`, async () => {
      const state = await buildDemo(mode, snap, origin);
      const market = await snap(state, state.account.simulationDate);
      const ledger = labLedger();
      setup(state, market, ledger);
      const html = renderToStaticMarkup(<HomeScreen />);
      const recs = recommendations({ state, market, ledger, learning: { store: EMPTY_LEARNING, legacy: new Set(state.lessonProgress.filter((l) => l.completedAt).map((l) => l.lessonId)) } });
      expect(recs.length).toBeGreaterThan(0);
      expect(html).toContain("Senin için öneriler");
      expect(html).toContain("Kurallı öneri · AI değil");
      expect(html).toContain("Neden bu öneri?");
      const shown = recs.filter((r) => text(html).includes(r.reason));
      expect(shown.length).toBeGreaterThan(0);
      // Laboratuvar sonucundan gelen Sharpe önerisi gerçek rakamla.
      expect(text(html)).toContain("Son strateji testinde Sharpe oranı (0,787) SPY'ınkinden (0,793) düşük");
    });

  it("karar detayı o kararın eksiklerini ilgili konulara bağlar", async () => {
    const state = await buildDemo("fictional", snap, origin);
    const market = await snap(state, state.account.simulationDate);
    setup(state, market, { configurations: [], experiments: [] });
    const weak = state.decisions.find((d) => !d.source?.trim() || !d.exitPlan?.trim())!;
    const html = renderToStaticMarkup(<DecisionScreen id={weak.id} />);
    expect(html).toContain("Bir sonraki adım");
    expect(html).toContain(`?karar=${weak.id}`);
    expect(text(html)).toContain(`${weak.ticker} kararında`);
  });
});

describe("portföy risk notları", () => {
  it("karar önerisi aynı konuyu tutsa bile portföydeki büyük payı gösterir", () => {
    const state = emptyState("fictional");
    const market = fictionalSnapshot(state.account.simulationDate);
    const c = market.companies[0];
    state.positions.push({
      ticker: c.ticker,
      lots: [{ decisionId: "d1", quantity: 300, price: c.quote.close, adjustedPrice: c.quote.adjustedClose, date: state.account.simulationDate }],
    });
    state.account.cash -= 300 * c.quote.close;
    state.decisions.push({ id: "d1", dataMode: "fictional", tradeId: "t1", ticker: c.ticker, side: "buy", reasonType: "Haber", reason: "r", source: "https://x", horizon: 30, confidence: 3, exitPlan: "x", positionPercent: 30, confirmedAt: "2026-12-18T00:00:00Z", simulationDate: state.account.simulationDate, reviewDate: "2099-01-01", locked: true, notes: [] } as never);
    setup(state, market, { configurations: [], experiments: [] });
    const html = renderToStaticMarkup(<PortfolioScreen />);
    expect(html).toContain("Risk notları");
    expect(text(html)).toContain(`${c.ticker} portföyde %`);
  });
});
