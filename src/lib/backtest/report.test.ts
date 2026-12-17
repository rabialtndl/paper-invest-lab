import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { POST } from "@/app/api/strategy-lab/route";
import { EXAMPLE, type LockedRule, type PeriodResult } from "./model";
import {
  reportMarkdown,
  reportBiasNotes,
  reportResults,
  monthlyReturnsCSV,
} from "./report";
import { dataVersion } from "./repository";
it("committed reports match fresh app API results exactly for every metric and monthly return", async () => {
  const response = await POST(
    new Request("http://localhost/api/strategy-lab", {
      method: "POST",
      body: JSON.stringify({
        dataMode: "history",
        phase: "lock",
        rule: EXAMPLE,
      }),
    }),
  );
  expect(response.ok).toBe(true);
  const sealed = (await response.json()) as {
    exploration: PeriodResult;
    receipt: string;
    lock: LockedRule;
  };
  const tested = await POST(
    new Request("http://localhost/api/strategy-lab", {
      method: "POST",
      body: JSON.stringify({
        dataMode: "history",
        phase: "test",
        receipt: sealed.receipt,
      }),
    }),
  );
  expect(tested.ok).toBe(true);
  const { result: test } = (await tested.json()) as { result: PeriodResult };
  const result = { exploration: sealed.exploration, test, lock: sealed.lock };
  const csv = readFileSync("reports/strategy-lab/monthly_returns.csv", "utf8");
  expect(csv).toBe(monthlyReturnsCSV(result));
  expect(readFileSync("reports/strategy-lab/results.md", "utf8")).toBe(
    reportMarkdown(result, dataVersion()),
  );
  expect(readFileSync("reports/strategy-lab/bias_notes.md", "utf8")).toBe(
    reportBiasNotes(result),
  );
  const generated = reportResults(
    JSON.parse(readFileSync("src/generated/strategy-lab/data.json", "utf8")),
    dataVersion(),
  );
  expect(generated.exploration).toEqual(result.exploration);
  expect(generated.test).toEqual(result.test);
  // Independently parse a single rectangular CSV table, preserving every raw number.
  const [header, ...rows] = csv
    .trim()
    .split("\n")
    .map((line) => line.split(","));
  expect(header).toEqual([
    "period",
    "month",
    "strategy",
    "strategyGross",
    "equalWeight",
    "equalWeightGross",
    "spy",
    "spyGross",
    "turnover",
    "benchmarkTurnover",
    "costRate",
    "benchmarkCostRate",
    "eligible",
    "excludedEquity",
    "excludedRevenue",
  ]);
  expect(rows).toHaveLength(
    result.exploration.months.length + result.test.months.length,
  );
  const expected = [...result.exploration.months, ...result.test.months];
  rows.forEach((row, i) => {
    expect(row).toHaveLength(header.length);
    expect(row[0]).toBe(
      i < result.exploration.months.length ? "discovery" : "test",
    );
    expect(row[1]).toBe(expected[i].month);
    header
      .slice(2)
      .forEach((key, c) =>
        expect(Number(row[c + 2])).toBe(
          expected[i][key as keyof (typeof expected)[number]],
        ),
      );
  });
});
