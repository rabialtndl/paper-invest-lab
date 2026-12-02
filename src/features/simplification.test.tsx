import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { TradeScreen, blankReason } from "./trade";
import { DecisionScreen } from "./portfolio";
import { LearnScreen } from "./learn";
import { useLab } from "@/lib/store";
import { confirmTrade, emptyState } from "@/lib/engine";
import { fictionalSnapshot } from "@/lib/fictional";
import type { LabState } from "@/lib/model";

vi.mock("@/lib/store", () => ({ useLab: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
function setup(state: LabState) {
  vi.mocked(useLab).mockReturnValue({
    state,
    market: fictionalSnapshot(state.account.simulationDate),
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
}
describe("Explicit choices and compact decision feedback", () => {
  it("starts fresh reason type, horizon, confidence and checklist choices unselected, with no dropdown", () => {
    const state = emptyState("fictional");
    state.orderDraft = {
      ticker: "ANDMK",
      side: "buy",
      quantity: 1,
      price: fictionalSnapshot().companies[0].quote.close,
      dataDate: state.account.simulationDate,
    };
    state.activeChecklist = {
      id: "c",
      kind: "source",
      text: "Kaynak ekle",
      lessonId: "kaynak",
      savedAt: "2026-12-02T10:00:00Z",
    };
    setup(state);
    const html = renderToStaticMarkup(
      <TradeScreen ticker="ANDMK" side="buy" step="gerekce" />,
    );
    expect(blankReason().reasonType).toBeUndefined();
    expect(blankReason().horizon).toBeUndefined();
    expect(html).not.toContain("<select");
    expect(html).not.toContain('aria-pressed="true"');
    expect(html).toContain("Gerekçe türü");
    expect(html).toContain("1 hafta");
    expect(html).toContain("+ Kaynak ekle");
  });
  it("preserves explicitly saved draft choices when returning to edit", () => {
    const state = emptyState("fictional");
    state.orderDraft = {
      ticker: "ANDMK",
      side: "buy",
      quantity: 1,
      price: 123.1,
      dataDate: state.account.simulationDate,
    };
    state.reasonDraft = {
      reasonType: "Haber",
      reason: "Açıklamayı incele.",
      horizon: 30,
      confidence: 4,
      source: "",
      exitPlan: "",
    };
    setup(state);
    const html = renderToStaticMarkup(
      <TradeScreen ticker="ANDMK" side="buy" step="gerekce" />,
    );
    expect(html).toMatch(/aria-pressed="true"[^>]*>Haber/);
    expect(html).toMatch(/aria-pressed="true"[^>]*>1 ay/);
  });
  it("separates financial outcome and checkable decision evidence and fixes the no-sales copy", () => {
    const state = emptyState("fictional"),
      market = fictionalSnapshot();
    state.orderDraft = {
      ticker: "ANDMK",
      side: "buy",
      quantity: 1,
      price: market.companies[0].quote.close,
      dataDate: market.asOf,
    };
    state.reasonDraft = {
      reasonType: "Diğer",
      reason: "Bir hafta gözlemle.",
      horizon: 7,
      confidence: 3,
      source: "",
      exitPlan: "",
    };
    const bought = confirmTrade(state, market).state;
    bought.account.simulationDate = "2026-01-12";
    setup(bought);
    const html = renderToStaticMarkup(
      <DecisionScreen id={bought.decisions[0].id} />,
    );
    expect(html).toContain("Henüz satış yok.");
    expect(html).not.toContain("Satılan lotların sonucu");
    expect(html).toContain("<h2>Sonuç</h2>");
    expect(html).toContain("<h2>Karar</h2>");
    expect(html).toContain("Kilitli gerekçe");
    expect(html).toContain("Gerekçen tuttu mu?");
    expect(html).toContain(">Evet</button>");
    expect(html).toContain(">Hayır</button>");
    expect(html).not.toContain("<select");
  });
  it("shows locked concepts and the new learning summary, without points or ranks", () => {
    setup(emptyState("fictional"));
    const html = renderToStaticMarkup(<LearnScreen />);
    expect(html).toContain("Öğrendiklerin");
    expect(html.match(/concept-badge locked/g)).toHaveLength(3);
    expect(html).toContain("Kurallarım");
    expect(html).toContain("Kontrol izi");
    expect(html).not.toMatch(/liderlik|sıralaman|puan topladın/i);
  });
});
