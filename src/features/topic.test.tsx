import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { TopicScreen } from "./topic";
import { useLab } from "@/lib/store";
import { emptyState } from "@/lib/engine";
import { TOPICS } from "@/lib/learning/topics";
import type { LabState } from "@/lib/model";

vi.mock("@/lib/store", () => ({ useLab: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), back: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
function setup(state: LabState) {
  vi.mocked(useLab).mockReturnValue({ state, update: vi.fn() } as never);
}

describe("konu ekranı", () => {
  for (const t of TOPICS)
    it(`${t.id}: beş adım, örnek türü etiketi, anlatım kartları`, () => {
      setup(emptyState("fictional"));
      const html = renderToStaticMarkup(<TopicScreen id={t.id} />);
      for (const step of ["Anlatım", "Örnek", "Mini egzersiz", "Kısa test", "Uygulamaya dön"])
        expect(html).toContain(step);
      for (const c of t.explain) expect(html).toContain(c.title);
      expect(html).toContain("Anladım, örneğe geç");
      // Yeni kullanıcıda sonraki adımlar kilitli; sırayla açılır.
      expect(html.match(/class="topic-step locked"/g)).toHaveLength(4);
    });
  it("v9 öncesi tamamlanan ders 'korunuyor' notuyla açılır", () => {
    const s = emptyState("history");
    s.lessonProgress.push({ lessonId: "kaynak", openedAt: "a", completedAt: "b" });
    setup(s);
    const html = renderToStaticMarkup(<TopicScreen id="kaynak" />);
    expect(html).toContain("v9 öncesinde tamamladın");
  });
  it("olmayan konu", () => {
    setup(emptyState("fictional"));
    expect(renderToStaticMarkup(<TopicScreen id="yok" />)).toContain("Konu bulunamadı");
  });
});
