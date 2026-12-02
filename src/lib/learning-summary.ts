import type { DecisionRecord, LabState } from "./model";
import { lessons } from "./lessons";

export const conceptNames: Record<string, string> = {
  kaynak: "Haberi kaynağından doğrula",
  plan: "Çıkış planı yaz",
  pay: "Tek hisseye çok para koyma",
};
export const conceptMeanings: Record<string, string> = {
  kaynak: "Bir iddiayı asıl kaynağına kadar izleyip kontrol etmeyi öğrendin",
  plan: "Fikrini değiştirecek koşulu işlemden önce yazmayı öğrendin",
  pay: "Tek bir kararın portföyündeki ağırlığını kontrol etmeyi öğrendin",
};
export const ruleNames: Record<string, string> = {
  kaynak: "Kaynak ekle",
  plan: "Plan yaz",
  pay: "Payı izle",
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
    const earningDecision = applications.find((d) =>
      progress.some(
        (p) => Date.parse(p.completedAt!) < Date.parse(d.confirmedAt),
      ),
    );
    const completion =
      earningDecision &&
      progress.find(
        (p) =>
          Date.parse(p.completedAt!) < Date.parse(earningDecision.confirmedAt),
      );
    // A later checklist can be saved from another decision without changing
    // where this lesson was learned. Attribute only the completion's source.
    const sourceId = completion?.sourceDecisionId;
    return {
      lesson,
      name: conceptNames[lesson.id],
      rule: ruleNames[lesson.id],
      earned: Boolean(earningDecision),
      taughtBy: earningDecision && decisions.find((d) => d.id === sourceId),
      appliedIn: earningDecision,
      applications: applications.length,
      saved:
        state.activeChecklist?.lessonId === lesson.id ||
        decisions.some((d) => d.checklist?.lessonId === lesson.id),
    };
  });
}
