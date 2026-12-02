import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { OnboardingScreen } from "./onboarding";
import { useLab } from "@/lib/store";
import { emptyState } from "@/lib/engine";
import { fictionalSnapshot } from "@/lib/fictional";
vi.mock("@/lib/store", () => ({ useLab: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));
it("never presents profile creation or personalization forms for a completed workspace profile", () => {
  const state = emptyState("fictional", "2026-01-05");
  state.user = {
    id: "saved",
    name: "Kurgusal profil",
    consentAt: "2026-01-01",
    consentVersion: "prototip-v1",
    onboardingComplete: true,
    experience: "Biraz deneyimim var",
    goal: "Kendi kararlarımı gözlemlemek",
  };
  vi.mocked(useLab).mockReturnValue({
    state,
    market: fictionalSnapshot("2026-01-05"),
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
  const html = renderToStaticMarkup(<OnboardingScreen />);
  expect(html).toContain("Deneme alanına dön");
  expect(html).not.toContain("Demo profilimi oluştur");
  expect(html).not.toContain("Soruları atla");
  expect(html).not.toContain("<input");
});
