import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DecisionScreen } from "./portfolio";
import { useLab } from "@/lib/store";
import { confirmTrade, emptyState } from "@/lib/engine";
import { fictionalSnapshot } from "@/lib/fictional";
vi.mock("@/lib/store", () => ({ useLab: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
it("does not benchmark a closed sale against returns earned after the sale", () => {
  let state = emptyState("history", "2026-01-01");
  const market = {
    ...fictionalSnapshot("2026-01-01"),
    dataMode: "history" as const,
  };
  state.orderDraft = {
    ticker: "KRDEN",
    side: "buy",
    quantity: 1,
    price: 40.2,
    dataDate: "2026-01-01",
  };
  const reason = {
    reasonType: "Diğer" as const,
    reason: "Kontrol edilecek gerekçe",
    source: "",
    horizon: 7 as const,
    confidence: 3,
    exitPlan: "",
  };
  state.reasonDraft = reason;
  state = confirmTrade(state, market).state;
  state.orderDraft = {
    ticker: "KRDEN",
    side: "sell",
    quantity: 1,
    price: 40.2,
    dataDate: "2026-01-01",
  };
  state.reasonDraft = reason;
  const result = confirmTrade(state, market);
  state = result.state;
  state.account.simulationDate = "2026-01-08";
  const later = {
    ...fictionalSnapshot("2026-01-08"),
    dataMode: "history" as const,
    comparisonByDate: { "2026-01-01": 50 },
  };
  vi.mocked(useLab).mockReturnValue({
    state,
    market: later,
    ready: true,
    loading: false,
    editingBlocked: false,
    error: "",
    update: vi.fn(),
    switchMode: vi.fn(),
    confirm: vi.fn(),
    advanceTime: vi.fn(),
    setStartDate: vi.fn(),
  });
  const html = renderToStaticMarkup(<DecisionScreen id={result.decisionId} />);
  expect(html).toContain(
    "Satış kararının kendi değerlendirmesi P1 kapsamındadır.",
  );
  expect(html).toContain("Bağlı alım");
  expect(html).not.toContain("40 hisse · eşit ağırlıklı karşılaştırma");
  expect(html).not.toContain("%+50");
});
