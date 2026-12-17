import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { StockScreen } from "./market";
import { useLab } from "@/lib/store";
import { emptyState } from "@/lib/engine";
import { historySnapshot, type HistoryCompany } from "@/lib/history/access";
import { fictionalSnapshot } from "@/lib/fictional";
vi.mock("@/lib/store", () => ({ useLab: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
describe("Hisse Detay as of the simulation date", () => {
  it("labels the fictional quote, chart and news dates with their scenario day", () => {
    const date = "2026-01-12";
    vi.mocked(useLab).mockReturnValue({
      state: emptyState("fictional", date),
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
    const html = renderToStaticMarkup(<StockScreen ticker="KRDEN" />);
    expect(html).toContain("Kurgusal veri");
    expect(html).toContain("12 Ocak 2026 · Senaryo günü 5 / 180");
    expect(html).toContain("5 Ocak 2026 · Senaryo günü 0 / 180");
    expect(html).toContain("Kurgusal haber");
    expect(html).not.toContain("16 Mart 2026");
  });

  it("renders the empty news state and chart ending at the simulation date, never a future headline", () => {
    const raw = JSON.parse(
      readFileSync("src/generated/history/AAPL.json", "utf8"),
    ) as HistoryCompany;
    raw.news = [
      ["2022-01-04T12:00:00Z", "Gelecek kaynak", "https://example.com/future"],
    ];
    const market = historySnapshot([raw], "2022-01-03");
    vi.mocked(useLab).mockReturnValue({
      state: emptyState("history"),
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
    const html = renderToStaticMarkup(<StockScreen ticker="AAPL" />);
    expect(html).toContain('data-testid="empty-news"');
    expect(html).toContain(
      "Bu simülasyon tarihine kadar yayımlanmış haber yok.",
    );
    expect(html).not.toContain("https://example.com/future");
    expect(html).toContain("3 Ocak 2022");
    expect(html).toContain("fiyat grafiği");
    expect(market.companies[0].series.at(-1)?.date).toBe("2022-01-03");
    expect(html).toContain("Gerçek geçmiş veri (ABD) · canlı değil");
    expect(html).not.toContain("Kurgusal veri");
    expect(html).toContain("disabled");
  });
});
