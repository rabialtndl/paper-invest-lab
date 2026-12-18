import {
  configuration,
  STORAGE_KEY,
  type ExperimentLedger,
  type LockedExperiment,
  type PeriodResult,
} from "./model";
export const EMPTY_LEDGER: ExperimentLedger = {
  configurations: [],
  experiments: [],
};
export function readLedger(
  storage: Pick<Storage, "getItem">,
): ExperimentLedger {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return EMPTY_LEDGER;
  try {
    const value = JSON.parse(raw) as ExperimentLedger;
    if (
      !Array.isArray(value.configurations) ||
      value.configurations.some((x) => typeof x !== "string") ||
      !Array.isArray(value.experiments) ||
      value.experiments.some(
        (x) =>
          !x.lock ||
          x.lock.status !== "locked" ||
          configuration(x.lock.rule) !== x.lock.configuration ||
          !Array.isArray(x.notes) ||
          !x.exploration ||
          !x.receipt,
      ) ||
      value.experiments.some((x) => Boolean(x.demo) !== Boolean(value.demo))
    )
      throw new Error(
        "Yerel laboratuvar kayıtları okunamadı; mevcut kayıtların üzerine yazılmadı.",
      );
    return value;
  } catch {
    throw new Error(
      "Yerel laboratuvar kayıtları okunamadı; mevcut kayıtların üzerine yazılmadı.",
    );
  }
}
export function writeLedger(
  storage: Pick<Storage, "setItem">,
  ledger: ExperimentLedger,
) {
  storage.setItem(STORAGE_KEY, JSON.stringify(ledger));
}
export function addLocked(
  ledger: ExperimentLedger,
  experiment: LockedExperiment,
): ExperimentLedger {
  if (ledger.experiments.some((e) => e.lock.id === experiment.lock.id))
    return ledger;
  if (configuration(experiment.lock.rule) !== experiment.lock.configuration)
    throw new Error("Kilitli kural değiştirilemez.");
  if (ledger.demo) experiment = { ...experiment, demo: true };
  if (Boolean(experiment.demo) !== Boolean(ledger.demo))
    throw new Error("Demo ve kişisel kayıtlar karıştırılamaz.");
  return {
    ...ledger,
    experiments: [...ledger.experiments, structuredClone(experiment)],
  };
}
export function attachResult(
  ledger: ExperimentLedger,
  id: string,
  result: PeriodResult,
): ExperimentLedger {
  if (result.start !== "2017-01" || result.end !== "2026-11")
    throw new Error("Test dönemi eşleşmiyor.");
  return {
    ...ledger,
    experiments: ledger.experiments.map((e) =>
      e.lock.id === id && !e.test
        ? {
            ...e,
            test: result,
            ...(e.context && {
              context: { ...e.context, testRange: [result.start, result.end] as [string, string] },
            }),
          }
        : e,
    ),
  };
}
export function appendNote(
  ledger: ExperimentLedger,
  id: string,
  text: string,
  at: string,
): ExperimentLedger {
  if (!text.trim()) throw new Error("Bir not yaz.");
  return {
    ...ledger,
    experiments: ledger.experiments.map((e) =>
      e.lock.id === id
        ? { ...e, notes: [...e.notes, { at, text: text.trim() }] }
        : e,
    ),
  };
}
