import { addLocked, attachResult, EMPTY_LEDGER } from "./experiments";
import {
  EXAMPLE,
  recordVariation,
  type ExperimentLedger,
  type LockedRule,
  type PeriodResult,
  type Rule,
} from "./model";
export const DEMO_RULES: Rule[] = [
  EXAMPLE,
  { ...EXAMPLE, topN: 10 },
  { ...EXAMPLE, costBps: 20 },
  { ...EXAMPLE, rebalance: "monthly" },
];
export async function buildLabDemo(
  api: <T>(body: unknown) => Promise<T>,
  startedIn: "fictional" | "history" = "history",
): Promise<ExperimentLedger> {
  let ledger: ExperimentLedger = { ...EMPTY_LEDGER, demo: true };
  for (const rule of DEMO_RULES) {
    await api<{ result: PeriodResult }>({ phase: "explore", rule });
    ledger = recordVariation(ledger, rule);
  }
  const sealed = await api<{
    lock: LockedRule;
    receipt: string;
    exploration: PeriodResult;
  }>({ phase: "lock", rule: EXAMPLE });
  ledger = addLocked(ledger, {
    ...sealed,
    variationCount: ledger.configurations.length,
    notes: [],
    demo: true,
    context: {
      startedIn,
      dataset: "us-sp500-monthly",
      universe: 503,
      dataVersion: sealed.lock.dataVersion,
      explorationRange: [sealed.exploration.start, sealed.exploration.end],
    },
  });
  const tested = await api<{ result: PeriodResult }>({
    phase: "test",
    receipt: sealed.receipt,
  });
  return attachResult(ledger, sealed.lock.id, tested.result);
}
