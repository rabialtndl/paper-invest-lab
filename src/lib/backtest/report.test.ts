import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { POST } from "@/app/api/strategy-lab/route";
import {
  EXAMPLE,
  type LockedRule,
  type PeriodResult,
  type Metrics,
} from "./model";
import { reportMarkdown, reportBiasNotes } from "./report";
import { dataVersion } from "./repository";
import { resultsCSV } from "./export";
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
  expect(csv).toBe(
    resultsCSV(result.exploration, {
      ...sealed,
      test,
      variationCount: 4,
      notes: [],
    }),
  );
  expect(readFileSync("reports/strategy-lab/results.md", "utf8")).toBe(
    reportMarkdown(result, dataVersion()),
  );
  expect(readFileSync("reports/strategy-lab/bias_notes.md", "utf8")).toBe(
    reportBiasNotes(result),
  );
  // Independent cell checks: 2 periods × 6 series × 6 metrics, at full precision.
  const rows = csv
    .replace(/^\uFEFF/, "")
    .split("\r\n")
    .filter((line) => line.startsWith('"Ölçüt"'))
    .map((line) => line.slice(1, -1).split('","'));
  let index = 0;
  for (const p of [result.exploration, result.test])
    for (const series of [
      "strategy",
      "strategyGross",
      "equalWeight",
      "equalWeightGross",
      "spy",
      "spyGross",
    ] as const)
      for (const metric of Object.keys(p[series]) as (keyof Metrics)[]) {
        const value = rows[index++][6];
        expect(value === "Veri yok" ? null : Number(value)).toBe(
          p[series][metric],
        );
      }
  expect(index).toBe(72);
});
