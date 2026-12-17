import { describe, expect, it } from "vitest";
import {
  decodeLearning,
  EMPTY_LEARNING,
  legacyCompleted,
  markStep,
  passMark,
  progressSummary,
  recordExercise,
  recordQuiz,
  topicStatus,
} from "./progress";
import { emptyState } from "../engine";

const all = (id = "pay") => {
  let s = markStep(EMPTY_LEARNING, id, "explain", "t1");
  s = markStep(s, id, "example", "t2");
  s = recordExercise(s, id, true, "t3");
  s = recordQuiz(s, id, [1, 0, 0], [1, 0, 0], "t4");
  return markStep(s, id, "apply", "t5");
};

describe("konu ilerlemesi", () => {
  it("beş adımın hepsi yapılınca tamamlanır, tarih saklanır", () => {
    const s = all();
    expect(s.topics.pay.completedAt).toBe("t5");
    expect(Object.keys(s.topics.pay.steps).sort()).toEqual(["apply", "example", "exercise", "explain", "quiz"]);
  });
  it("uygulamaya dönüş, egzersiz ve test yapılmadan işaretlenemez", () => {
    const s = markStep(EMPTY_LEARNING, "pay", "explain");
    expect(() => markStep(s, "pay", "apply")).toThrow("Önce egzersizi ve testi tamamla.");
  });
  it("testi geçmek için üçte iki doğru gerekir; kalınca adım açılmaz ama sonuç kaydedilir", () => {
    expect(passMark(3)).toBe(2);
    const fail = recordQuiz(EMPTY_LEARNING, "pay", [0, 1, 1], [1, 0, 0], "t");
    expect(fail.topics.pay.quiz).toMatchObject({ score: 0, total: 3, passed: false });
    expect(fail.topics.pay.steps.quiz).toBeUndefined();
    const pass = recordQuiz(fail, "pay", [1, 0, 1], [1, 0, 0], "t2");
    expect(pass.topics.pay.quiz).toMatchObject({ score: 2, passed: true });
    expect(pass.topics.pay.steps.quiz).toBe("t2");
    expect(pass.topics.pay.quizAttempts).toBe(2);
  });
  it("daha düşük bir deneme en iyi sonucu silmez", () => {
    let s = recordQuiz(EMPTY_LEARNING, "pay", [1, 0, 0], [1, 0, 0], "t1");
    s = recordQuiz(s, "pay", [0, 1, 1], [1, 0, 0], "t2");
    expect(s.topics.pay.quiz?.score).toBe(3);
    expect(s.topics.pay.steps.quiz).toBe("t1");
  });
  it("yanlış egzersiz de adımı geçer, doğru olup olmadığı ve deneme sayısı saklanır", () => {
    let s = recordExercise(EMPTY_LEARNING, "pay", false, "t1");
    expect(s.topics.pay.exercise).toMatchObject({ correct: false, attempts: 1 });
    s = recordExercise(s, "pay", true, "t2");
    expect(s.topics.pay.exercise).toMatchObject({ correct: true, attempts: 2 });
  });
  it("yüzde gerçek tamamlanmadan hesaplanır", () => {
    const ids = Array.from({ length: 12 }, (_, i) => "k" + i);
    expect(progressSummary(EMPTY_LEARNING, ids, new Set()).percent).toBe(0);
    let s = all("k0");
    s = markStep(s, "k1", "explain");
    expect(progressSummary(s, ids, new Set())).toEqual({ done: 1, total: 12, percent: 8 });
    expect(progressSummary(s, ids, new Set(["k2"]))).toEqual({ done: 2, total: 12, percent: 17 });
  });
  it("okunamayan kayıt üzerine yazılmaz", () => {
    expect(() => decodeLearning('{"version":2}')).toThrow();
    expect(decodeLearning(null)).toEqual(EMPTY_LEARNING);
  });
});

describe("v9 öncesi tamamlanan dersler korunur", () => {
  it("herhangi bir moddaki tamamlanmış kaynak/plan/pay dersi 'legacy' sayılır", () => {
    const f = emptyState("fictional"), h = emptyState("history");
    f.lessonProgress.push({ lessonId: "kaynak", openedAt: "a", completedAt: "b" });
    f.lessonProgress.push({ lessonId: "plan", openedAt: "a" });
    h.lessonProgress.push({ lessonId: "pay", openedAt: "a", completedAt: "b" });
    const legacy = legacyCompleted([f, h, null]);
    expect([...legacy].sort()).toEqual(["kaynak", "pay"]);
    expect(topicStatus(EMPTY_LEARNING, "kaynak", legacy)).toBe("legacy");
    expect(topicStatus(EMPTY_LEARNING, "plan", legacy)).toBe("new");
    expect(topicStatus(all("kaynak"), "kaynak", legacy)).toBe("completed");
  });
});
