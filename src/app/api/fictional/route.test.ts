import { expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";
import type { MarketSnapshot } from "@/lib/model";

it("serves only the requested day's fictional prices, news and index references", async () => {
  const response = GET(
    new NextRequest("http://localhost/api/fictional?date=2026-01-09"),
  );
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  const data = (await response.json()) as MarketSnapshot;
  expect(data.asOf).toBe("2026-01-09");
  for (const c of data.companies) {
    expect(c.quote.date).toBe(data.asOf);
    expect(c.series.every((p) => p.date <= data.asOf)).toBe(true);
    expect(
      c.news.every((n) => n.published <= `${data.asOf}T23:59:59.999Z`),
    ).toBe(true);
  }
  expect(Object.keys(data.comparisonByDate!).every((d) => d <= data.asOf)).toBe(
    true,
  );
  expect(JSON.stringify(data)).not.toContain("Kurgusal faiz artışı");
});

it.each(["2026-01-04", "2026-09-15", "2026-02-30", "2030-01-01"])(
  "refuses a fictional date outside the authored calendar: %s",
  async (date) => {
    const response = GET(
      new NextRequest(`http://localhost/api/fictional?date=${date}`),
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Tarih kurgusal senaryo aralığının dışında.",
    });
  },
);
