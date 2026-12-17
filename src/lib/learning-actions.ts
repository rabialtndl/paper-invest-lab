import { newId } from "./engine";
import { lessons } from "./lessons";
import type { LabState } from "./model";

/** Shared by the lesson UI and demo replay; no manufactured completion/checklist. */
export function openLesson(
  s: LabState,
  id: string,
  sourceDecisionId?: string,
  at = new Date().toISOString(),
) {
  if (!lessons.some((l) => l.id === id)) throw new Error("Ders bulunamadı.");
  // A bookmarked decision link can outlive a confirmed workspace reset.
  if (!s.decisions.some((d) => d.id === sourceDecisionId))
    sourceDecisionId = undefined;
  if (!s.lessonProgress.some((p) => p.lessonId === id))
    s.lessonProgress.push({
      lessonId: id,
      openedAt: at,
      sourceDecisionId,
      ...(s.demo ? { demo: true as const } : {}),
    });
  return s;
}
export function completeLesson(
  s: LabState,
  id: string,
  at = new Date().toISOString(),
) {
  const p = s.lessonProgress.find((p) => p.lessonId === id);
  if (!p) throw new Error("Önce dersi aç.");
  p.completedAt ??= at;
  return s;
}
export function saveChecklist(
  s: LabState,
  id: string,
  sourceDecisionId?: string,
  at = new Date().toISOString(),
) {
  const lesson = lessons.find((l) => l.id === id);
  if (
    !lesson ||
    !s.lessonProgress.some((p) => p.lessonId === id && p.completedAt)
  )
    throw new Error("Önce dersi tamamla.");
  if (!s.decisions.some((d) => d.id === sourceDecisionId))
    sourceDecisionId = undefined;
  s.activeChecklist = {
    id: newId(),
    kind: lesson.kind,
    text: lesson.checklist,
    lessonId: id,
    sourceDecisionId,
    savedAt: at,
  };
  return s;
}
