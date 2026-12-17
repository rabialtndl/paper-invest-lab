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
it("blocks the lab in fictional mode without a builder or a mode-changing side effect", () => {
  mode("fictional");
  const html = renderToStaticMarkup(<StrategyLabScreen />);
  expect(html).toContain("kurgusal modda kullanılamaz");
  expect(html).not.toContain("<form");
  expect(html).not.toContain("Keşif dönemini çalıştır");
  expect(vi.mocked(useLab)().update).not.toHaveBeenCalled();
  expect(vi.mocked(useLab)().switchMode).not.toHaveBeenCalled();
});
it("shows the historical-only builder, four usable signals and no earnings-yield option", () => {
  mode("history");
  const html = renderToStaticMarkup(<StrategyLabScreen />);
  expect(html).toContain("Gerçek geçmiş veri (ABD) · canlı değil");
  expect(html.match(/type="checkbox"/g) ?? []).toHaveLength(4);
  expect(html).toContain("Kazanç verimi veri kalitesi nedeniyle çıkarıldı");
  expect(html).toContain("30 hissede");
  expect(html).toContain("Kilitlediğin kural sayısı");
  expect(html).toContain("Örnek strateji (grup)");
  expect(vi.mocked(useLab)().update).not.toHaveBeenCalled();
});
it("links from Learn while explaining the fictional-mode limitation", () => {
  mode("fictional");
  const html = renderToStaticMarkup(<LearnScreen />);
  expect(html).toContain('href="/ogren/strateji-laboratuvari"');
  expect(html).toContain("Kurgusal modda kullanılamaz");
});
