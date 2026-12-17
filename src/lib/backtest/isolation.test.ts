import { describe, expect, it } from "vitest";
import { addLocked, attachResult, EMPTY_LEDGER, readLedger, writeLedger } from "./experiments";
import { backtestData } from "./repository";
import { contextLine, STORAGE_KEY, type LockedExperiment, type PeriodResult } from "./model";
import { buildLabDemo } from "./demo";
import { storageKey } from "../engine";
import { fictionalSnapshot } from "../fictional";
import { POST } from "@/app/api/strategy-lab/route";

const period = (start: string, end: string) => ({ start, end }) as PeriodResult;
const record = (context?: LockedExperiment["context"]): LockedExperiment => ({
  lock: {
    status: "locked",
    id: "r1",
    lockedAt: "2026-12-18T00:00:00Z",
    rule: { sector: "all", signals: ["momentum"], topN: 20, rebalance: "quarterly", costBps: 10 },
    configuration: JSON.stringify({ sector: "all", signals: ["momentum"], topN: 20, rebalance: "quarterly", costBps: 10 }),
    dataVersion: "v",
  },
  receipt: "x",
  exploration: period("2006-02", "2016-12"),
  variationCount: 1,
  notes: [],
  context,
});

describe("laboratuvar kaydı bağlamı", () => {
  it("başlatılan mod, veri seti ve tarih aralıkları saklanır; test aralığı test sonrası eklenir", () => {
    let ledger = addLocked(EMPTY_LEDGER, record({
      startedIn: "fictional",
      dataset: "us-sp500-monthly",
      universe: 503,
      dataVersion: "v",
      explorationRange: ["2006-02", "2016-12"],
    }));
    ledger = attachResult(ledger, "r1", period("2017-01", "2026-11"));
    const e = ledger.experiments[0];
    expect(e.context).toMatchObject({ startedIn: "fictional", dataset: "us-sp500-monthly", testRange: ["2017-01", "2026-11"] });
    expect(contextLine(e)).toBe(
      "Kurgusal modda başlatıldı · Gerçek ABD verisi · 503 hisse, aylık · keşif 2006-02–2016-12 · test 2017-01–2026-11",
    );
  });
  it("v9 öncesi kayıtlar okunur ve bağlamsız olduğu açıkça yazılır", () => {
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    writeLedger(storage, addLocked(EMPTY_LEDGER, record()));
    const read = readLedger(storage);
    expect(read.experiments).toHaveLength(1);
    expect(contextLine(read.experiments[0])).toContain("v9 öncesi");
  });
  it("demo kaydı başlatıldığı modu taşır", async () => {
    const api = async <T,>(body: unknown) => {
      const res = await POST(new Request("http://x/api/strategy-lab", { method: "POST", body: JSON.stringify({ ...(body as object), dataMode: "history" }) }));
      return (await res.json()) as T;
    };
    const ledger = await buildLabDemo(api, "fictional");
    expect(ledger.experiments[0].context).toMatchObject({ startedIn: "fictional", testRange: ["2017-01", "2026-11"] });
  }, 120000);
});

describe("kurgusal şirketler ve portföy laboratuvardan ayrı", () => {
  it("kurgusal şirketler gerçek tarihsel veri setinde yok", () => {
    const fictional = fictionalSnapshot().companies.map((c) => c.ticker);
    const lab = new Set(backtestData().stocks.map((s) => s.ticker));
    expect(fictional.length).toBeGreaterThan(0);
    for (const t of fictional) expect(lab.has(t)).toBe(false);
  });
  it("sunucu yalnız gerçek veri bağlamını kabul eder", async () => {
    const res = await POST(new Request("http://x/api/strategy-lab", {
      method: "POST",
      body: JSON.stringify({ phase: "explore", dataMode: "fictional", rule: { sector: "all", signals: ["momentum"], topN: 20, rebalance: "quarterly", costBps: 10 } }),
    }));
    expect(res.ok).toBe(false);
  });
  it("laboratuvar kaydı yazmak portföy kayıtlarına dokunmaz", () => {
    const store = new Map<string, string>([
      [storageKey("fictional"), '{"portfoy":"kurgusal"}'],
      [storageKey("history"), '{"portfoy":"gercek"}'],
    ]);
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    writeLedger(storage, addLocked(EMPTY_LEDGER, record()));
    expect(store.get(storageKey("fictional"))).toBe('{"portfoy":"kurgusal"}');
    expect(store.get(storageKey("history"))).toBe('{"portfoy":"gercek"}');
    expect([...store.keys()].sort()).toEqual([STORAGE_KEY, storageKey("fictional"), storageKey("history")].sort());
    expect(STORAGE_KEY).not.toBe(storageKey("fictional"));
    expect(STORAGE_KEY).not.toBe(storageKey("history"));
  });
});
