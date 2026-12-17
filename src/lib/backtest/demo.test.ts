import { afterEach, expect, it, vi } from "vitest";
import { buildLabDemo } from "./demo";
import { POST } from "@/app/api/strategy-lab/route";
import { replaceExperiments } from "./client-store";
import { EMPTY_LEDGER, readLedger } from "./experiments";
import { STORAGE_KEY } from "./model";
afterEach(() => vi.unstubAllGlobals());
const api = async <T>(body: unknown): Promise<T> => {
  const response = await POST(
    new Request("http://localhost/api/strategy-lab", {
      method: "POST",
      body: JSON.stringify({ dataMode: "history", ...(body as object) }),
    }),
  );
  const value = await response.json();
  if (!response.ok) throw new Error(value.error);
  return value as T;
};
it("replays four distinct explorations, a real signed lock and its held-out result", async () => {
  const phases: string[] = [];
  const ledger = await buildLabDemo(async <T>(body: unknown) => {
    phases.push((body as { phase: string }).phase);
    return api<T>(body);
  });
  expect(phases).toEqual([
    "explore",
    "explore",
    "explore",
    "explore",
    "lock",
    "test",
  ]);
  expect(ledger.configurations).toHaveLength(4);
  expect(ledger.experiments).toHaveLength(1);
  const record = ledger.experiments[0];
  expect(record.demo).toBe(true);
  expect(record.variationCount).toBe(4);
  expect(record.test?.start).toBe("2017-01");
  expect(record.test?.end).toBe("2026-11");
  expect(record.receipt).toContain(".");
  expect(JSON.stringify(record.test)).not.toMatch(/holdings|picks/);
  const map = new Map([
    [
      STORAGE_KEY,
      JSON.stringify({
        configurations: ["user configuration"],
        experiments: [],
      }),
    ],
    ["portfolio", "untouched"],
  ]);
  const storage = {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, v: string) => map.set(key, v),
  };
  vi.stubGlobal("window", { localStorage: storage });
  const raw = storage.getItem(STORAGE_KEY);
  expect(() => replaceExperiments(ledger, raw, false)).toThrow("onay");
  replaceExperiments(ledger, raw, true);
  expect(readLedger(storage)).toEqual(ledger);
  expect(map.get("portfolio")).toBe("untouched");
  expect(() => replaceExperiments(ledger, raw, true)).toThrow("değişti");
  const mixed = structuredClone(ledger);
  delete mixed.experiments[0].demo;
  expect(() =>
    replaceExperiments(mixed, storage.getItem(STORAGE_KEY), true),
  ).toThrow("karıştırılamaz");
  replaceExperiments(EMPTY_LEDGER, storage.getItem(STORAGE_KEY), true);
  expect(readLedger(storage)).toEqual(EMPTY_LEDGER);
});
