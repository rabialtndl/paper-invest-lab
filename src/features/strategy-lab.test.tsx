import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { useLab } from "@/lib/store";
import { emptyState } from "@/lib/engine";
import { fictionalSnapshot } from "@/lib/fictional";
import { StrategyLabScreen } from "./strategy-lab";
import { LearnScreen } from "./learn";
vi.mock("@/lib/store", () => ({ useLab: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
function mode(dataMode: "fictional" | "history") {
  vi.mocked(useLab).mockReturnValue({
    state: emptyState(dataMode),
    market: fictionalSnapshot(),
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
it("opens the lab in fictional mode on real monthly data, labelled, without a mode-changing side effect", () => {
  mode("fictional");
  const html = renderToStaticMarkup(<StrategyLabScreen />);
  expect(html).toContain("Keşif dönemini çalıştır");
  expect(html).toContain("Laboratuvar her modda gerçek aylık ABD verisini kullanır");
  expect(html).toContain("otomatik işlem değil");
  expect(html).toContain("Son veri 27.11.2026");
  expect(html).not.toContain("kurgusal modda kullanılamaz");
  expect(vi.mocked(useLab)().update).not.toHaveBeenCalled();
  expect(vi.mocked(useLab)().switchMode).not.toHaveBeenCalled();
});
it("shows five usable signals, Value as 'veri gerekiyor', presets and no earnings-yield option", () => {
  mode("history");
  const html = renderToStaticMarkup(<StrategyLabScreen />);
  expect(html).toContain("Gerçek geçmiş veri (ABD) · canlı değil");
  expect(html).toContain("Aylık veri 01.2004–11.2026 · Son veri 27.11.2026");
  // 5 signals + Value (planned) + "Sektör içinde sırala"
  expect(html.match(/type="checkbox"/g) ?? []).toHaveLength(7);
  expect(html).toContain("Sektör içinde sırala");
  expect(html.match(/<label class="lab-signal-planned"><input type="checkbox" disabled=""/g) ?? []).toHaveLength(1);
  expect(html).toContain("Value (ucuzluk: F/K, PD/DD) · veri gerekiyor");
  expect(html).toContain("Özkaynak kârlılığı (ROE)");
  for (const p of ["Momentum", "Quality", "Fikrini kurala çevir"]) expect(html).toContain(p);
  expect(html).toContain("Kazanç verimi veri kalitesi nedeniyle çıkarıldı");
  expect(html).toContain("30 hissede");
  expect(html).toContain("Kilitlediğin kural sayısı");
  expect(html).toContain("Örnek strateji (grup)");
  expect(vi.mocked(useLab)().update).not.toHaveBeenCalled();
});
it("links from Learn and explains that the lab uses real monthly data in fictional mode", () => {
  mode("fictional");
  const html = renderToStaticMarkup(<LearnScreen />);
  expect(html).toContain('href="/stratejiler"');
  expect(html).toContain("gerçek aylık ABD verisini kullanır");
});
it("names both benchmarks in full and keeps the survivorship warning beside results", async () => {
  const { equalWeightLabel, SPY_LABEL, SURVIVORSHIP_NOTE } = await import("./strategy-lab");
  expect(SPY_LABEL).toBe("SPY (S&P 500 fonu)");
  expect(equalWeightLabel({ sector: "all", signals: ["momentum"], topN: 20, rebalance: "monthly", costBps: 10 })).toBe(
    "Eşit ağırlık · bugünkü 503 S&P 500 hissesi",
  );
  expect(equalWeightLabel({ sector: "Energy", signals: ["momentum"], topN: 20, rebalance: "monthly", costBps: 10 })).toContain("Enerji");
  expect(SURVIVORSHIP_NOTE).toContain("7 puan");
});
