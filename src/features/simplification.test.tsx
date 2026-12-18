import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { TradeScreen, blankReason } from "./trade";
import { DecisionScreen } from "./portfolio";
import { StockScreen } from "./market";
import { ConceptBadge, LearnScreen, LessonScreen } from "./learn";
import { learningSummary } from "@/lib/learning-summary";
import { lessons } from "@/lib/lessons";
import { TOPICS } from "@/lib/learning/topics";
import { useLab } from "@/lib/store";
import { useSearchParams } from "next/navigation";
import { confirmTrade, emptyState } from "@/lib/engine";
import { fictionalSnapshot } from "@/lib/fictional";
import type { DecisionRecord, LabState } from "@/lib/model";

vi.mock("@/lib/store", () => ({ useLab: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));
function setup(
  state: LabState,
  market = fictionalSnapshot(state.account.simulationDate),
) {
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
  });
}
describe("Explicit choices and compact decision feedback", () => {
  it("uses Turkish percent-prefix and minus formatting for company metrics as well as return figures", () => {
    const state = emptyState("fictional");
    const market = fictionalSnapshot();
    market.companies[0].metrics[0].value = -6.07;
    market.companies[0].metrics[1].value = 55;
    market.companies[0].metrics[2].value = -1.2;
    setup(state, market);
    const html = renderToStaticMarkup(
      <StockScreen ticker={market.companies[0].ticker} />,
    );
    expect(html).toContain("Satış büyümesi · −%6,07");
    expect(html).toContain("Kâr marjı · %55");
    expect(html).toContain("Borç/özkaynak · −1,2 kat");
    expect(html).not.toContain("55 %");
    expect(html).not.toContain("6,07 %");
  });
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
    expect(html).toContain("Karar kalitem");
    expect(html).toContain("İki karar sonra burada gelişimini göreceksin.");
    expect(html).not.toMatch(/liderlik|sıralaman|puan topladın/i);
  });
});

describe("Actionable learning sheets", () => {
  function learnedState() {
    const state = emptyState("fictional");
    const source: DecisionRecord = {
      id: "source",
      dataMode: "fictional",
      tradeId: "t1",
      ticker: "KRDEN",
      side: "buy",
      reasonType: "Haber",
      reason: "Asıl kaynağı ara.",
      horizon: 7,
      confidence: 3,
      positionPercent: 1,
      confirmedAt: "2026-12-02T10:00:00Z",
      simulationDate: "2026-01-05",
      reviewDate: "2026-01-12",
      locked: true,
      notes: [],
    };
    state.decisions = [
      source,
      {
        ...source,
        id: "later",
        tradeId: "t2",
        ticker: "ANDMK",
        confirmedAt: "2026-12-02T10:02:00Z",
        checklist: {
          itemId: "rule",
          lessonId: "kaynak",
          kind: "source",
          status: "applied",
          text: "Kaynak ekle",
          sourceDecisionId: source.id,
        },
      },
    ];
    state.lessonProgress = [
      {
        lessonId: "kaynak",
        sourceDecisionId: source.id,
        openedAt: source.confirmedAt,
        completedAt: "2026-12-02T10:01:00Z",
      },
    ];
    return state;
  }
  it("explains the learned action and links to the original teaching decision, not the later application", () => {
    const concept = learningSummary(learnedState())[0];
    const html = renderToStaticMarkup(<ConceptBadge concept={concept} />);
    expect(concept.taughtBy?.id).toBe("source");
    expect(html).toContain('aria-label="Haberi kaynağından doğrula"');
    expect(html).toContain(
      "Bir iddiayı asıl kaynağına kadar izleyip kontrol etmeyi öğrendin",
    );
    expect(html).toContain('href="/karar/source"');
    expect(html).toContain("KRDEN · 5 Ocak kararından");
    expect(html).not.toContain('href="/karar/later"');
  });
  it("keeps completed-but-unapplied and other-mode concepts locked with the requested instruction", () => {
    const state = learnedState();
    state.decisions.pop();
    const html = renderToStaticMarkup(
      <ConceptBadge concept={learningSummary(state)[0]} />,
    );
    expect(html).toContain("Bir derste öğrenip sonraki kararında uygula");
    expect(html).not.toContain('href="/karar/');
    state.dataMode = "history";
    expect(
      renderToStaticMarkup(
        <ConceptBadge concept={learningSummary(state)[0]} />,
      ),
    ).toContain("Bir derste öğrenip sonraki kararında uygula");
  });
  it.each([undefined, "source"])(
    "keeps standalone attribution when a later checklist source is %s",
    (checklistSource) => {
      const state = learnedState();
      delete state.lessonProgress[0].sourceDecisionId;
      state.decisions[1].checklist!.sourceDecisionId = checklistSource;
      const concept = learningSummary(state)[0];
      const html = renderToStaticMarkup(<ConceptBadge concept={concept} />);
      expect(concept.earned).toBe(true);
      expect(concept.taughtBy).toBeUndefined();
      expect(html).toContain("dersin ardından");
      expect(html).toContain('href="/karar/later"');
      expect(html).toContain("kararında uyguladın");
      expect(html).not.toContain("kararından");
    },
  );
  it("shows every topic, completion checks, ticker bars and a 0–3 scale", () => {
    setup(learnedState());
    const html = renderToStaticMarkup(<LearnScreen />);
    expect(html).toContain("Haberi kaynağından doğrula");
    expect(html).toContain("Çıkış planı yaz");
    expect(html).toContain("Tek hisseye çok para koyma");
    expect(html.match(/class="lesson-list-title"/g)).toHaveLength(TOPICS.length);
    expect(html).toContain('aria-label="Tamamlandı"');
    expect(html).toContain("Her karar için 3 kontrolden kaçı tamamdı");
    expect(html).toContain("<small>KRDEN</small>");
    expect(html).toContain("<small>ANDMK</small>");
    expect(html).toContain(
      "<span>3</span><span>2</span><span>1</span><span>0</span>",
    );
    expect(html).not.toContain("İki karar sonra burada gelişimini göreceksin.");
  });
  it("keeps only current-workspace lesson return links after a reset or mode change", () => {
    const state = learnedState();
    for (const current of [
      state,
      emptyState("fictional"),
      { ...state, dataMode: "history" as const },
    ]) {
      setup(current);
      vi.mocked(useSearchParams).mockReturnValueOnce(
        new URLSearchParams("karar=source") as ReturnType<
          typeof useSearchParams
        >,
      );
      const html = renderToStaticMarkup(<LessonScreen id="kaynak" />);
      expect(html).toContain(lessons[0].title);
      expect(html.includes('href="/karar/source"')).toBe(current === state);
    }
  });
  it.each(["fictional", "history"] as const)(
    "keeps the populated %s overview within 40 words, excluding only lesson titles, track headings and the data-range notice",
    (mode) => {
      const state = learnedState();
      state.dataMode = mode;
      state.decisions = Array.from({ length: 8 }, (_, i) => ({
        ...state.decisions[1],
        id: "decision-" + i,
        dataMode: mode,
        ticker: ["ANDMK", "KRDEN", "BGZSW", "ANDMK"][i % 4],
        checklist: {
          ...state.decisions[1].checklist!,
          lessonId: lessons[i % 3].id,
          kind: lessons[i % 3].kind,
          sourceDecisionId: undefined,
        },
      }));
      setup(state);
      const html = renderToStaticMarkup(<LearnScreen />);
      // The data-range notice is a required disclosure, not teaching copy.
      expect(html).toContain('class="data-badge-range"');
      const visibleText = html
        .replace(/<span class="data-badge-range">[\s\S]*?<\/span>/g, "")
        .replace(/<dialog\b[^>]*>[\s\S]*?<\/dialog>/g, "")
        .replace(/<span class="lesson-list-title">[\s\S]*?<\/span>/g, "")
        // Track headings group the topic titles; like titles, not teaching copy.
        .replace(/<span class="track-label">[\s\S]*?<\/span>/g, "")
        .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/g, "")
        .replace(/<[^>]+>/g, " ");
      const words = visibleText.match(/[\p{L}]+/gu) ?? [];
      expect(words.length, words.join(" ")).toBeLessThanOrEqual(40);
      expect(html.match(/class="quality-bar-track"/g)).toHaveLength(4);
      expect(html).toContain('aria-label="2 dakika"');
      expect(html).toContain('aria-label="3 dakika"');
    },
  );
});
