import type { ChecklistKind } from "../model";

export type TrackId = "karar" | "analiz" | "strateji" | "test" | "risk";
export const TRACKS: { id: TrackId; title: string }[] = [
  { id: "karar", title: "Karar disiplini" },
  { id: "analiz", title: "Analiz" },
  { id: "strateji", title: "Strateji" },
  { id: "test", title: "Test ve performans" },
  { id: "risk", title: "Risk" },
];

export const STEPS = ["explain", "example", "exercise", "quiz", "apply"] as const;
export type StepId = (typeof STEPS)[number];
export const STEP_TITLES: Record<StepId, string> = {
  explain: "Anlatım",
  example: "Örnek",
  exercise: "Mini egzersiz",
  quiz: "Kısa test",
  apply: "Uygulamaya dön",
};

/** Ekranda kart olarak gösterilen kısa anlatım parçası. */
export interface ExplainCard {
  title: string;
  text: string;
}

/**
 * Örneğin türü her zaman görünür:
 * real: ders veri kopyasından hesaplanmış (testle doğrulanır),
 * fictional: açıkça uydurma, user: kullanıcının kendi kaydından.
 */
export interface Example {
  kind: "real" | "fictional" | "user";
  title: string;
  rows?: [label: string, value: string][];
  text: string;
  source?: string;
}

export type Exercise =
  | {
      type: "choice";
      prompt: string;
      options: { text: string; correct: boolean; why: string }[];
    }
  | {
      type: "classify";
      prompt: string;
      buckets: string[];
      items: { text: string; bucket: number; why: string }[];
    }
  | {
      type: "numeric";
      prompt: string;
      given: [label: string, value: string][];
      answer: number;
      tolerance: number;
      unit: string;
      solution: string;
    }
  | {
      type: "order";
      prompt: string;
      /** Doğru sırada; ekranda karışık gösterilir. */
      steps: string[];
      why: string;
    };

export interface QuizQuestion {
  q: string;
  options: string[];
  correct: number;
  why: string;
}

export interface ApplyStep {
  text: string;
  href: string;
  cta: string;
  /** v9 öncesi 3 ders: kontrol maddesi bir sonraki karara taşınır. */
  checklist?: { kind: ChecklistKind; text: string };
}

export interface Topic {
  id: string;
  track: TrackId;
  title: string;
  minutes: number;
  intro: string;
  explain: ExplainCard[];
  example: Example;
  exercise: Exercise;
  quiz: QuizQuestion[];
  apply: ApplyStep;
}
