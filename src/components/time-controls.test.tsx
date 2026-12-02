import { afterEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { TimeControls } from "./time-controls";
import { useLab } from "@/lib/store";
import { emptyState } from "@/lib/engine";
import {
  FICTIONAL_START_DATE,
  FICTIONAL_END_DATE,
} from "@/lib/fictional-scenario";
vi.mock("@/lib/store", () => ({ useLab: vi.fn() }));

afterEach(() => vi.unstubAllEnvs());

function fictional(date: string) {
  vi.mocked(useLab).mockReturnValue({
    state: emptyState("fictional", date),
    market: { dataMode: "fictional", asOf: date, companies: [] },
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

it("exposes all four fictional time controls in production, not a developer tool", () => {
  vi.stubEnv("NODE_ENV", "production");
  fictional(FICTIONAL_START_DATE);
  const html = renderToStaticMarkup(<TimeControls />);
  for (const label of [
    "Zamanı ilerlet",
    "+1 gün",
    "+1 hafta",
    "+1 ay",
    "Sıradaki değerlendirmeye git",
  ])
    expect(html).toContain(label);
  expect(html).not.toContain("Geliştirici");
  expect(html).toContain("5 Ocak 2026 · Senaryo günü 0 / 180");
  expect(html).not.toContain('disabled=""');
});

it("clearly stops all four controls at the final fictional session", () => {
  fictional(FICTIONAL_END_DATE);
  const html = renderToStaticMarkup(<TimeControls />);
  expect(html).toContain("Senaryonun");
  expect(html).toContain("14 Eylül 2026 · Senaryo günü 180 / 180");
  expect(html).toContain("sonuna ulaştın");
  expect(html.match(/disabled=""/g)).toHaveLength(4);
});
