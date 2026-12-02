import { describe, expect, it } from "vitest";
import { money, number, percent } from "./format";

describe("Turkish numeric display", () => {
  it("puts the direction before the percent sign and uses a real minus", () => {
    expect(percent(-6.07)).toBe("−%6,07");
    expect(percent(0.84)).toBe("+%0,84");
    expect(percent(55, { signed: false })).toBe("%55");
    expect(percent(-6.07, { signed: false })).toBe("−%6,07");
  });
  it("rounds the magnitude before suppressing signed zero", () => {
    for (const n of [0, -0, 0.004, -0.004]) expect(percent(n)).toBe("%0");
    expect(percent(-0.006)).toBe("−%0,01");
  });
  it("retains Strategy Lab's fixed precision after its ratio-to-percent conversion", () => {
    expect(
      percent(-0.0607 * 100, { signed: false, minimumFractionDigits: 2 }),
    ).toBe("−%6,07");
    expect(
      percent(0.55 * 100, { signed: false, minimumFractionDigits: 2 }),
    ).toBe("%55,00");
    expect(percent(0, { minimumFractionDigits: 2 })).toBe("%0,00");
  });
  it("uses real minus signs for decimal metrics and monetary results too", () => {
    expect(number(-6.07)).toBe("−6,07");
    expect(money(-6.07)).toBe("−₺6,07");
    expect(money(-6.07, "history")).toBe("−$6,07");
  });
  it("does not present non-finite values as percentages", () => {
    for (const n of [NaN, Infinity, -Infinity])
      expect(percent(n)).toBe("Veri yok");
  });
});
