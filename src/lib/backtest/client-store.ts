"use client";
import { useSyncExternalStore } from "react";
import { EMPTY_LEDGER, readLedger, writeLedger } from "./experiments";
import { STORAGE_KEY, type ExperimentLedger } from "./model";
const listeners = new Set<() => void>();
const server = { ledger: EMPTY_LEDGER, error: "" };
let raw: string | null | undefined,
  cached = server;
function snapshot() {
  try {
    const next = window.localStorage.getItem(STORAGE_KEY);
    if (next !== raw) {
      cached = { ledger: readLedger(window.localStorage), error: "" };
      raw = next;
    }
  } catch {
    cached = cached.error
      ? cached
      : {
          ledger: EMPTY_LEDGER,
          error:
            "Yerel laboratuvar kayıtları okunamadı. Mevcut kayıtların üzerine yazılmadı.",
        };
  }
  return cached;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
export function updateExperiments(
  change: (ledger: ExperimentLedger) => ExperimentLedger,
) {
  const ledger = change(readLedger(window.localStorage));
  writeLedger(window.localStorage, ledger);
  raw = undefined;
  listeners.forEach((f) => f());
}
export function useExperiments() {
  return useSyncExternalStore(subscribe, snapshot, () => server);
}
/** Explicit confirmed replacement; never reads/merges the old ledger. */
export function replaceExperiments(
  next: ExperimentLedger,
  expectedRaw: string | null,
  confirmed: boolean,
) {
  if (!confirmed)
    throw new Error("Çalışma alanını sıfırlamak için onay gerekli.");
  if (window.localStorage.getItem(STORAGE_KEY) !== expectedRaw)
    throw new Error("Kayıtlar değişti; yeniden onayla.");
  if (next.experiments.some((e) => Boolean(e.demo) !== Boolean(next.demo)))
    throw new Error("Demo ve kişisel kayıtlar karıştırılamaz.");
  readLedger({ getItem: () => JSON.stringify(next) });
  writeLedger(window.localStorage, next);
  raw = undefined;
  listeners.forEach((f) => f());
}
