/**
 * Konu ilerlemesi: bu tarayıcıdaki yerel profil için, iki veri modunda ortak.
 * Kayıt anahtarı portföy ve laboratuvar kayıtlarından ayrıdır.
 *
 * Bir konu ancak beş adımın hepsi yapılınca tamamlanır: anlatım ve örnek
 * okundu, egzersiz cevaplandı, test geçildi, uygulamaya dönüş adımı atıldı.
 * v9 öncesinde tamamlanan 3 ders (kaynak, plan, pay) kaybolmaz: "v9 öncesi
 * tamamlandı" olarak sayılır.
 */
import type { LabState } from "../model";
import { STEPS, type StepId } from "./types";

export const LEARNING_KEY = "paper-invest-lab:learning:v1";
export const LEGACY_TOPIC_IDS = ["kaynak", "plan", "pay"] as const;

export interface QuizRecord {
  answers: number[];
  score: number;
  total: number;
  passed: boolean;
  at: string;
}
export interface TopicProgress {
  steps: Partial<Record<StepId, string>>;
  exercise?: { correct: boolean; attempts: number; at: string };
  quiz?: QuizRecord;
  /** Bütün denemeler; en iyi sonuç kaybolmaz. */
  quizAttempts?: number;
  completedAt?: string;
}
export interface LearningStore {
  version: 1;
  topics: Record<string, TopicProgress>;
  /** Kullanıcının gizlediği öneriler (öneri kimliği → tarih). */
  dismissed?: Record<string, string>;
}
export const EMPTY_LEARNING: LearningStore = { version: 1, topics: {} };

export const passMark = (total: number) => Math.ceil((total * 2) / 3);

export function decodeLearning(raw: string | null): LearningStore {
  if (!raw) return EMPTY_LEARNING;
  const v = JSON.parse(raw) as LearningStore;
  if (v?.version !== 1 || typeof v.topics !== "object" || v.topics === null)
    throw new Error("Öğrenme kaydı okunamadı; üzerine yazılmadı.");
  return v;
}

const touch = (s: LearningStore, id: string): [LearningStore, TopicProgress] => {
  const p: TopicProgress = structuredClone(s.topics[id] ?? { steps: {} });
  return [{ ...s, topics: { ...s.topics, [id]: p } }, p];
};
const finishIfDone = (p: TopicProgress, at: string) => {
  if (!p.completedAt && STEPS.every((k) => p.steps[k])) p.completedAt = at;
};

/** Anlatım, örnek ve uygulamaya dönüş: kullanıcı adımı yaptığında işaretlenir. */
export function markStep(
  s: LearningStore,
  id: string,
  step: "explain" | "example" | "apply",
  at = new Date().toISOString(),
): LearningStore {
  const [next, p] = touch(s, id);
  if (step === "apply" && !(p.steps.exercise && p.steps.quiz))
    throw new Error("Önce egzersizi ve testi tamamla.");
  p.steps[step] ??= at;
  finishIfDone(p, at);
  return next;
}

/** Egzersiz cevaplandığında adım geçilir; doğru olup olmadığı ayrıca saklanır. */
export function recordExercise(
  s: LearningStore,
  id: string,
  correct: boolean,
  at = new Date().toISOString(),
): LearningStore {
  const [next, p] = touch(s, id);
  p.exercise = {
    correct: p.exercise?.correct || correct,
    attempts: (p.exercise?.attempts ?? 0) + 1,
    at,
  };
  p.steps.exercise ??= at;
  finishIfDone(p, at);
  return next;
}

/** Test geçilirse (en az üçte iki doğru) adım tamamlanır; en iyi sonuç saklanır. */
export function recordQuiz(
  s: LearningStore,
  id: string,
  answers: number[],
  correct: number[],
  at = new Date().toISOString(),
): LearningStore {
  if (answers.length !== correct.length)
    throw new Error("Bütün soruları cevapla.");
  const [next, p] = touch(s, id);
  const score = answers.filter((a, i) => a === correct[i]).length;
  const record: QuizRecord = {
    answers,
    score,
    total: correct.length,
    passed: score >= passMark(correct.length),
    at,
  };
  if (!p.quiz || record.score >= p.quiz.score) p.quiz = record;
  p.quizAttempts = (p.quizAttempts ?? 0) + 1;
  if (p.quiz.passed) p.steps.quiz ??= at;
  finishIfDone(p, at);
  return next;
}

/** Herhangi bir modda v9 öncesi tamamlanmış dersler. */
export function legacyCompleted(states: (Pick<LabState, "lessonProgress"> | null | undefined)[]) {
  const ids = new Set<string>();
  for (const s of states)
    for (const l of s?.lessonProgress ?? [])
      if (l.completedAt && (LEGACY_TOPIC_IDS as readonly string[]).includes(l.lessonId))
        ids.add(l.lessonId);
  return ids;
}

export type TopicStatus = "new" | "started" | "completed" | "legacy";
export function topicStatus(s: LearningStore, id: string, legacy: Set<string>): TopicStatus {
  const p = s.topics[id];
  if (p?.completedAt) return "completed";
  if (legacy.has(id)) return "legacy";
  return p && Object.keys(p.steps).length ? "started" : "new";
}
export const isDone = (status: TopicStatus) => status === "completed" || status === "legacy";

/** Gerçek tamamlanma durumundan: tamamlanan konu / toplam konu. */
export function progressSummary(s: LearningStore, ids: string[], legacy: Set<string>) {
  const done = ids.filter((id) => isDone(topicStatus(s, id, legacy))).length;
  return { done, total: ids.length, percent: ids.length ? Math.round((done / ids.length) * 100) : 0 };
}

/** Öneriyi gizler; aynı kural yeni bir kayıtta oluşursa yeni kimlikle yeniden görünür. */
export function dismissRecommendation(
  s: LearningStore,
  id: string,
  at = new Date().toISOString(),
): LearningStore {
  return { ...s, dismissed: { ...(s.dismissed ?? {}), [id]: at } };
}
