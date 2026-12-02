import type { DecisionRecord, LabState } from "./model";
import { lessons } from "./lessons";

export const conceptNames: Record<string, string> = {
  kaynak: "Kaynak",
  plan: "Plan",
  pay: "Pozisyon",
};
export const ruleNames: Record<string, string> = {
  kaynak: "Kaynak ekle",
  plan: "Çıkış koşulu yaz",
  pay: "Pozisyon payını kontrol et",
};
/** Checklist evidence only: never scores investment correctness or performance. */
export function decisionChecks(decision: DecisionRecord) {
  return [
    { label: "Kaynak", yes: Boolean(decision.source?.trim()) },
    { label: "Vade", yes: [7, 30, 90].includes(decision.horizon) },
    { label: "Çıkış koşulu", yes: Boolean(decision.exitPlan?.trim()) },
  ];
}
export function learningSummary(state: LabState) {
  const decisions = state.decisions.filter(
    (d) => d.dataMode === state.dataMode,
  );
  return lessons.map((lesson) => {
    const progress = state.lessonProgress.filter(
      (p) =>
        p.lessonId === lesson.id &&
        p.completedAt &&
        (!p.sourceDecisionId ||
          decisions.some((d) => d.id === p.sourceDecisionId)),
    );
    const applications = decisions.filter(
      (d) =>
        d.checklist?.lessonId === lesson.id &&
        d.checklist.kind === lesson.kind &&
        d.checklist.status === "applied" &&
        (!d.checklist.sourceDecisionId ||
          (d.checklist.sourceDecisionId !== d.id &&
            decisions.some(
              (source) =>
                source.id === d.checklist!.sourceDecisionId &&
                Date.parse(source.confirmedAt) < Date.parse(d.confirmedAt),
            ))),
    );
    return {
      lesson,
      name: conceptNames[lesson.id],
      rule: ruleNames[lesson.id],
      earned: applications.some((d) =>
        progress.some(
          (p) => Date.parse(p.completedAt!) < Date.parse(d.confirmedAt),
        ),
      ),
      applications: applications.length,
      saved:
        state.activeChecklist?.lessonId === lesson.id ||
        decisions.some((d) => d.checklist?.lessonId === lesson.id),
    };
  });
}
