import { expect, it } from "vitest";
import { matchesCompany } from "./search";
it("matches US tickers/names and Turkish company names regardless of dotted I or case", () => {
  const intel = { ticker: "INTC", name: "Intel Corporation" };
  for (const query of [
    "intc",
    "INTC",
    "İNTC",
    "ıntc",
    "intel",
    "Intel",
    "İntel",
  ])
    expect(matchesCompany(intel, query)).toBe(true);
  expect(
    matchesCompany({ ticker: "BGZSW", name: "Boğaz Yazılım" }, "BOGAZ YAZILIM"),
  ).toBe(true);
  expect(matchesCompany(intel, "andmk")).toBe(false);
});
