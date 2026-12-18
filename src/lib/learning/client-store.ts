"use client";
import { useSyncExternalStore } from "react";
import { storageKey } from "../engine";
import type { LabState } from "../model";
import {
  decodeLearning,
  EMPTY_LEARNING,
  LEARNING_KEY,
  legacyCompleted,
  type LearningStore,
} from "./progress";

interface Snapshot {
  store: LearningStore;
  /** v9 öncesi tamamlanan dersler, iki modun kaydından. */
  legacy: Set<string>;
  error: string;
}
const listeners = new Set<() => void>();
const server: Snapshot = { store: EMPTY_LEARNING, legacy: new Set(), error: "" };
let key: string | undefined,
  cached = server;

function readMode(mode: "fictional" | "history"): Pick<LabState, "lessonProgress"> | null {
  try {
    const raw = window.localStorage.getItem(storageKey(mode));
    const v = raw ? (JSON.parse(raw) as LabState) : null;
    return Array.isArray(v?.lessonProgress) ? v : null;
  } catch {
    return null;
  }
}
function snapshot(): Snapshot {
  const ls = window.localStorage;
  const next = [LEARNING_KEY, storageKey("fictional"), storageKey("history")]
    .map((k) => ls.getItem(k) ?? "")
    .join("\u0000");
  if (next === key) return cached;
  key = next;
  const legacy = legacyCompleted([readMode("fictional"), readMode("history")]);
  try {
    cached = { store: decodeLearning(ls.getItem(LEARNING_KEY)), legacy, error: "" };
  } catch {
    cached = {
      store: EMPTY_LEARNING,
      legacy,
      error: "Öğrenme kaydı okunamadı. Mevcut kaydın üzerine yazılmadı.",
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
export function useLearning() {
  return useSyncExternalStore(subscribe, snapshot, () => server);
}
/** Okunamayan bir kaydın üzerine yazmaz. */
export function updateLearning(change: (s: LearningStore) => LearningStore) {
  const current = decodeLearning(window.localStorage.getItem(LEARNING_KEY));
  window.localStorage.setItem(LEARNING_KEY, JSON.stringify(change(current)));
  key = undefined;
  listeners.forEach((f) => f());
}
/** Mod kaydı (portföy) değiştiğinde eski ders tamamlamalarını yeniden oku. */
export function refreshLearning() {
  key = undefined;
  listeners.forEach((f) => f());
}
