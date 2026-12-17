import { describe, expect, it } from "vitest";
import { ideaToRule } from "./idea-to-rule";
import { parseRule } from "../backtest/model";

describe("fikirden kurala (kurallı, AI değil)", () => {
  it("momentum ve kârlılık fikri grubun kuralına dönüşür", () => {
    const r = ideaToRule("Son bir yılda yükselen ve kârlı şirketleri 20 hisse olarak üç ayda bir al");
    expect(r.source).toBe("rule-based");
    expect(r.rule).toEqual({ sector: "all", signals: ["momentum", "profitability"], topN: 20, rebalance: "quarterly", costBps: 10 });
    expect(() => parseRule(r.rule)).not.toThrow();
  });
  it("sektör, hisse sayısı ve aylık dengeleme", () => {
    const r = ideaToRule("Teknoloji sektöründe borcu az 10 şirket, her ay dengele");
    expect(r.rule).toMatchObject({ sector: "Information Technology", signals: ["lowLeverage"], topN: 10, rebalance: "monthly" });
  });
  it("özkaynak kârlılığı yalnız ROE sayılır", () => {
    expect(ideaToRule("Özkaynak kârlılığı yüksek şirketler").rule?.signals).toEqual(["roe"]);
  });
  it("Value fikri eklenmez, nedeni yazılır", () => {
    const r = ideaToRule("Ucuz hisseleri al");
    expect(r.rule).toBeNull();
    expect(r.notes.join(" ")).toContain("Value");
  });
  it("ikiden fazla sinyalde ilk ikisi alınır ve not düşülür", () => {
    const r = ideaToRule("kârlı, borcu az ve oynaklığı düşük şirketler");
    expect(r.rule?.signals).toEqual(["profitability", "lowLeverage"]);
    expect(r.notes.join(" ")).toContain("en fazla 2");
  });
  it("hisse sayısı 5–50 aralığına çekilir", () => {
    const r = ideaToRule("en çok artan 100 hisse");
    expect(r.rule?.topN).toBe(50);
    expect(r.notes.join(" ")).toContain("5–50");
  });
  it("ölçülebilir ölçüt yoksa kural önerilmez", () => {
    const r = ideaToRule("Bu şirketin ürünlerini seviyorum");
    expect(r.rule).toBeNull();
    expect(r.notes[0]).toContain("Ölçülebilir bir sinyal bulunamadı");
  });
});
describe("eşleşme gösterimi", () => {
  it("aynı yerden başlayan sözcüklerde en uzunu gösterilir", () => {
    const r = ideaToRule("borcu az şirketler");
    expect(r.matches[0].word).toBe("borcu az");
  });
});
