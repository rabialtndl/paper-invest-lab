import { describe, expect, it } from "vitest";
import { isActiveTab, NAV } from "./app-shell";
import { legacyTarget } from "@/lib/routes";

describe("v9 gezinme", () => {
  it("beş sekme doğru sırada", () => {
    expect(NAV.map((n) => n.label)).toEqual([
      "Ana Sayfa",
      "Piyasalar",
      "Stratejiler",
      "Öğren",
      "Profil",
    ]);
  });
  it("her sayfada tam olarak bir sekme etkin", () => {
    const cases: [string, string][] = [
      ["/", "/"],
      ["/piyasalar", "/piyasalar"],
      ["/hisse/AAPL", "/piyasalar"],
      ["/stratejiler", "/stratejiler"],
      ["/ogren", "/ogren"],
      ["/ogren/kaynak", "/ogren"],
      ["/profil", "/profil"],
      ["/portfoy", "/profil"],
      ["/karar/abc", "/profil"],
      ["/ayarlar", "/profil"],
      ["/hakkinda", "/profil"],
    ];
    for (const [path, tab] of cases)
      expect(
        NAV.filter((n) => isActiveTab(n.href, path)).map((n) => n.href),
        path,
      ).toEqual([tab]);
  });
  it("eski laboratuvar adresi Stratejiler'e yönlenir, diğerleri yerinde kalır", () => {
    expect(legacyTarget(["ogren", "strateji-laboratuvari"])).toBe("/stratejiler");
    expect(legacyTarget(["ogren", "kaynak"])).toBeNull();
    expect(legacyTarget(["portfoy"])).toBeNull();
    expect(legacyTarget([])).toBeNull();
  });
});
