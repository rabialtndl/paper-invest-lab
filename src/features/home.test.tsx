import { TOPICS } from "@/lib/learning/topics";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HomeScreen } from "./home";
import { useLab } from "@/lib/store";
import { buildDemo } from "@/lib/demo";
import { decodeStored, emptyState, portfolioValue } from "@/lib/engine";
import { fictionalSnapshot } from "@/lib/fictional";
import { historyRepository } from "@/lib/history/repository";
import { historySnapshot } from "@/lib/history/access";
import { homeSummary } from "@/lib/home-summary";
import { EMPTY_LEDGER } from "@/lib/backtest/experiments";
import { money } from "@/lib/format";
import type { LabState, MarketSnapshot } from "@/lib/model";

vi.mock("@/lib/store", () => ({ useLab: vi.fn() }));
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
    : historySnapshot(
        (await historyRepository()).companies,
        date,
        s.trades.map((t) => t.dataDate),
      );
function setup(state: LabState, market: MarketSnapshot) {
  vi.mocked(useLab).mockReturnValue({
    state,
    market,
    ready: true,
    loading: false,
    editingBlocked: false,
    error: "",
    update: vi.fn(),
    switchMode: vi.fn(),
    confirm: vi.fn(),
    advanceTime: vi.fn(),
    setStartDate: vi.fn(),
    replaceWorkspace: vi.fn(),
  } as never);
}

describe("Ana Sayfa iki modda kayıtlardan çizilir", () => {
  for (const mode of ["fictional", "history"] as const) {
    it(`${mode}: önceden kaydedilmiş demo kaydı aynen açılır ve özet ekrana yansır`, async () => {
      const built = await buildDemo(mode, snap, origin);
      // Eski bir kaydın tarayıcıdan geri okunması: JSON → decodeStored.
      const state = decodeStored(JSON.stringify(built), mode);
      expect(state.decisions).toEqual(built.decisions);
      expect(state.trades).toEqual(built.trades);
      const market = await snap(state, state.account.simulationDate);
      setup(state, market);
      const html = renderToStaticMarkup(<HomeScreen />);
      const s = homeSummary(state, EMPTY_LEDGER);
      const total = portfolioValue(state, market);
      expect(html).toContain("Sıradaki adımın");
      expect(html).toContain(s.nextAction.title);
      expect(html).toContain(`/karar/${s.ready[0].id}`);
      expect(html).toContain(`${s.upcoming.count} karar vadesini bekliyor`);
      expect(html).toContain(
        `${s.learning.completed}/${s.learning.total} konu tamamlandı · %${s.learning.percent}`,
      );
      expect(html.replace(/<[^>]+>/g, "")).toContain(
        money(total, mode).replace(/,\d+$/, ""),
      );
      expect(html).toContain("Demo kaydı");
      for (const p of state.positions.slice(0, 3))
        expect(html).toContain(`/hisse/${p.ticker}`);
    });
  }

  it("boş hesapta uydurma rakam yok", () => {
    const state = emptyState("history");
    setup(state, {
      dataMode: "history",
      companies: [],
      asOf: state.account.simulationDate,
    } as never);
    const html = renderToStaticMarkup(<HomeScreen />);
    expect(html).toContain("İlk sanal işlemini yap");
    expect(html).toContain("Henüz değerlendirilecek karar yok");
    expect(html).toContain("Henüz kilitlenmiş strateji yok");
    expect(html).toContain(`0/${TOPICS.length} konu tamamlandı · %0`);
    expect(html).not.toContain("Demo kaydı");
    expect(html).not.toContain("SPY (S&amp;P 500 fonu)");
  });
});
