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
it.each([
  ["2026-01-05", "5 Ocak 2026 · Senaryo günü 0 / 180"],
  ["2026-01-13", "13 Ocak 2026 · Senaryo günü 6 / 180"],
])("labels fictional decision/evaluation dates at %s", (date, label) => {
  let state = emptyState("fictional");
  const initial = fictionalSnapshot();
  state.orderDraft = {
    ticker: "ANDMK",
    side: "buy",
    quantity: 10,
    price: 123.1,
    dataDate: "2026-01-05",
  };
  state.reasonDraft = {
    reasonType: "Diğer",
    reason: "Vade sonunda yeniden incele.",
    source: "",
    horizon: 7,
    confidence: 3,
    exitPlan: "",
  };
  const result = confirmTrade(state, initial);
  state = result.state;
  state.account.simulationDate = date;
  vi.mocked(useLab).mockReturnValue({
    state,
    market: fictionalSnapshot(date),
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
  });
  const html = renderToStaticMarkup(<DecisionScreen id={result.decisionId} />);
  expect(html).toContain(label);
  expect(html).toContain("12 Ocak 2026 · Senaryo günü 5 / 180");
  expect(html).toContain("Kurgusal veri");
  expect(html).toContain("Finansal sonuç");
  expect(html).toContain("Karar kalitesi");
});

it("does not benchmark a closed sale against returns earned after the sale", () => {
  let state = emptyState("history", "2026-01-05");
  const market = {
    ...fictionalSnapshot("2026-01-05"),
    dataMode: "history" as const,
  };
  state.orderDraft = {
    ticker: "KRDEN",
    side: "buy",
    quantity: 1,
    price: 40.2,
    dataDate: "2026-01-05",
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
    dataDate: "2026-01-05",
  };
  state.reasonDraft = reason;
  const result = confirmTrade(state, market);
  state = result.state;
  state.account.simulationDate = "2026-01-08";
  const later = {
    ...fictionalSnapshot("2026-01-08"),
    dataMode: "history" as const,
    comparisonByDate: { "2026-01-05": 50 },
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
    replaceWorkspace: vi.fn(),
  });
  const html = renderToStaticMarkup(<DecisionScreen id={result.decisionId} />);
  expect(html).toContain(
    "Satış kararının kendi değerlendirmesi P1 kapsamındadır.",
  );
  expect(html).toContain("Bağlı alım");
  expect(html).not.toContain("40 hisse · eşit ağırlıklı karşılaştırma");
  expect(html).not.toContain("%+50");
});
