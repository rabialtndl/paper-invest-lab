"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, LockKeyhole, X } from "lucide-react";
import { Button, DataBadge, Header } from "@/components/ui";
import { useLab } from "@/lib/store";
import {
  completeLesson,
  openLesson,
  saveChecklist,
} from "@/lib/learning-actions";
import { lessons } from "@/lib/lessons";
import { topicById } from "@/lib/learning/topics";
import {
  legacyCompleted,
  markStep,
  passMark,
  recordExercise,
  recordQuiz,
  topicStatus,
  type TopicProgress,
} from "@/lib/learning/progress";
import { updateLearning, useLearning } from "@/lib/learning/client-store";
import {
  STEP_TITLES,
  STEPS,
  type Example,
  type Exercise,
  type StepId,
  type Topic,
} from "@/lib/learning/types";

const KIND_LABEL: Record<Example["kind"], string> = {
  real: "Gerçek veri · ders veri kopyası",
  fictional: "Kurgusal örnek · uydurma rakamlar",
  user: "Senin kaydından",
};

/** Karışık ama her çizimde aynı sıra (sunucu ve tarayıcı aynı HTML'i üretir). */
function shuffled<T>(items: T[], seed: string): { item: T; index: number }[] {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return items
    .map((item, index) => ({ item, index, k: ((index + 1) * 2654435761 + h) >>> 0 }))
    .sort((a, b) => a.k - b.k)
    .map(({ item, index }) => ({ item, index }));
}

function StepHeading({
  step,
  n,
  done,
  locked,
}: {
  step: StepId;
  n: number;
  done: boolean;
  locked: boolean;
}) {
  return (
    <h2 className={"topic-step-title" + (done ? " done" : "")} id={"adim-" + step}>
      <span className="topic-step-num" aria-hidden="true">
        {done ? <Check size={14} /> : locked ? <LockKeyhole size={13} /> : n}
      </span>
      {STEP_TITLES[step]}
      {done && <span className="sr-only"> · tamamlandı</span>}
    </h2>
  );
}

export function ExerciseView({
  exercise,
  seed,
  onCheck,
}: {
  exercise: Exercise;
  seed: string;
  onCheck: (correct: boolean) => void;
}) {
  const [picked, setPicked] = useState<number[]>([]),
    [value, setValue] = useState(""),
    [checked, setChecked] = useState<boolean | null>(null);
  const check = (correct: boolean) => {
    setChecked(correct);
    onCheck(correct);
  };
  const reset = () => {
    setChecked(null);
    setPicked([]);
  };
  if (exercise.type === "choice") {
    const opts = shuffled(exercise.options, seed);
    const chosen = picked[0];
    return (
      <div className="exercise">
        <p className="exercise-prompt">{exercise.prompt}</p>
        <div className="choice-list" role="radiogroup" aria-label={exercise.prompt}>
          {opts.map(({ item, index }) => (
            <button
              key={index}
              type="button"
              role="radio"
              aria-checked={chosen === index}
              className={
                "choice-option" +
                (checked !== null && chosen === index ? (item.correct ? " right" : " wrong") : "")
              }
              disabled={checked !== null}
              onClick={() => setPicked([index])}
            >
              {item.text}
            </button>
          ))}
        </div>
        {checked === null ? (
          <Button disabled={chosen === undefined} onClick={() => check(exercise.options[chosen].correct)}>
            Kontrol et
          </Button>
        ) : (
          <Feedback correct={checked} text={exercise.options[chosen].why} onRetry={checked ? undefined : reset} />
        )}
      </div>
    );
  }
  if (exercise.type === "classify") {
    const items = shuffled(exercise.items, seed);
    const all = exercise.items.every((_, i) => picked[i] !== undefined);
    const right = exercise.items.every((it, i) => picked[i] === it.bucket);
    return (
      <div className="exercise">
        <p className="exercise-prompt">{exercise.prompt}</p>
        {items.map(({ item, index }) => (
          <div className="classify-item" key={index}>
            <p>{item.text}</p>
            <div className="classify-buckets" role="radiogroup" aria-label={item.text}>
              {exercise.buckets.map((b, bi) => (
                <button
                  key={bi}
                  type="button"
                  role="radio"
                  aria-checked={picked[index] === bi}
                  disabled={checked !== null}
                  className={
                    "bucket" +
                    (picked[index] === bi ? " picked" : "") +
                    (checked !== null && picked[index] === bi ? (bi === item.bucket ? " right" : " wrong") : "")
                  }
                  onClick={() => {
                    const next = [...picked];
                    next[index] = bi;
                    setPicked(next);
                  }}
                >
                  {b}
                </button>
              ))}
            </div>
            {checked !== null && (
              <small className={picked[index] === item.bucket ? "gain" : "loss"}>
                {picked[index] === item.bucket ? "Doğru · " : `Doğrusu ${exercise.buckets[item.bucket]} · `}
                {item.why}
              </small>
            )}
          </div>
        ))}
        {checked === null ? (
          <Button disabled={!all} onClick={() => check(right)}>
            Kontrol et
          </Button>
        ) : (
          <Feedback
            correct={checked}
            text={`${exercise.items.filter((it, i) => picked[i] === it.bucket).length}/${exercise.items.length} doğru.`}
            onRetry={checked ? undefined : reset}
          />
        )}
      </div>
    );
  }
  if (exercise.type === "numeric") {
    const n = Number(value.replace(",", "."));
    return (
      <div className="exercise">
        <p className="exercise-prompt">{exercise.prompt}</p>
        <dl className="given">
          {exercise.given.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <label className="numeric-answer">
          <span>Cevabın</span>
          <input
            inputMode="decimal"
            value={value}
            disabled={checked !== null}
            onChange={(e) => setValue(e.target.value)}
            aria-label="Cevabın"
          />
          <span>{exercise.unit}</span>
        </label>
        {checked === null ? (
          <Button
            disabled={!value.trim() || !Number.isFinite(n)}
            onClick={() => check(Math.abs(n - exercise.answer) <= exercise.tolerance)}
          >
            Kontrol et
          </Button>
        ) : (
          <Feedback
            correct={checked}
            text={exercise.solution}
            onRetry={
              checked
                ? undefined
                : () => {
                    setChecked(null);
                    setValue("");
                  }
            }
          />
        )}
      </div>
    );
  }
  // order: kullanıcı adımlara doğru sırayla dokunur
  const steps = shuffled(exercise.steps, seed);
  return (
    <div className="exercise">
      <p className="exercise-prompt">{exercise.prompt}</p>
      <ol className="order-picked" aria-label="Senin sıran">
        {picked.map((i, pos) => (
          <li key={i} className={checked !== null ? (i === pos ? "right" : "wrong") : ""}>
            {exercise.steps[i]}
          </li>
        ))}
      </ol>
      <div className="choice-list">
        {steps
          .filter(({ index }) => !picked.includes(index))
          .map(({ item, index }) => (
            <button
              key={index}
              type="button"
              className="choice-option"
              disabled={checked !== null}
              onClick={() => setPicked([...picked, index])}
            >
              {item}
            </button>
          ))}
      </div>
      {checked === null ? (
        <div className="flex gap-2">
          <Button
            disabled={picked.length !== exercise.steps.length}
            onClick={() => check(picked.every((p, i) => p === i))}
          >
            Kontrol et
          </Button>
          {picked.length > 0 && (
            <Button secondary onClick={() => setPicked([])}>
              Baştan
            </Button>
          )}
        </div>
      ) : (
        <Feedback
          correct={checked}
          text={`Doğru sıra: ${exercise.steps.map((s, i) => `${i + 1}. ${s}`).join(" · ")}. ${exercise.why}`}
          onRetry={checked ? undefined : reset}
        />
      )}
    </div>
  );
}

function Feedback({
  correct,
  text,
  onRetry,
}: {
  correct: boolean;
  text: string;
  onRetry?: () => void;
}) {
  return (
    <div className={"feedback " + (correct ? "right" : "wrong")} role="status">
      <strong>
        {correct ? <Check size={16} /> : <X size={16} />} {correct ? "Doğru" : "Tam olmadı"}
      </strong>
      <p>{text}</p>
      {onRetry && (
        <button type="button" className="text-link" onClick={onRetry}>
          Tekrar dene
        </button>
      )}
    </div>
  );
}

export function QuizView({
  topic,
  progress,
  onSubmit,
}: {
  topic: Topic;
  progress?: TopicProgress;
  onSubmit: (answers: number[]) => void;
}) {
  const [answers, setAnswers] = useState<number[]>([]),
    [submitted, setSubmitted] = useState(false);
  const total = topic.quiz.length;
  const score = topic.quiz.filter((q, i) => answers[i] === q.correct).length;
  return (
    <div className="quiz">
      {topic.quiz.map((q, qi) => (
        <fieldset key={qi} className="quiz-q" disabled={submitted}>
          <legend>
            {qi + 1}. {q.q}
          </legend>
          {q.options.map((o, oi) => (
            <label
              key={oi}
              className={
                "quiz-option" +
                (submitted && answers[qi] === oi ? (oi === q.correct ? " right" : " wrong") : "") +
                (submitted && oi === q.correct && answers[qi] !== oi ? " missed" : "")
              }
            >
              <input
                type="radio"
                name={`${topic.id}-q${qi}`}
                checked={answers[qi] === oi}
                onChange={() => {
                  const next = [...answers];
                  next[qi] = oi;
                  setAnswers(next);
                }}
              />
              {o}
            </label>
          ))}
          {submitted && (
            <small className={answers[qi] === q.correct ? "gain" : "loss"}>
              {answers[qi] === q.correct ? "Doğru · " : "Yanlış · "}
              {q.why}
            </small>
          )}
        </fieldset>
      ))}
      {!submitted ? (
        <Button
          disabled={answers.filter((a) => a !== undefined).length !== total}
          onClick={() => {
            setSubmitted(true);
            onSubmit(answers);
          }}
        >
          Cevapları gönder
        </Button>
      ) : (
        <div className={"feedback " + (score >= passMark(total) ? "right" : "wrong")} role="status">
          <strong>
            {score}/{total} doğru · {score >= passMark(total) ? "geçtin" : `geçmek için en az ${passMark(total)} doğru gerekir`}
          </strong>
          {score < passMark(total) && (
            <button
              type="button"
              className="text-link"
              onClick={() => {
                setSubmitted(false);
                setAnswers([]);
              }}
            >
              Tekrar dene
            </button>
          )}
        </div>
      )}
      {progress?.quiz && !submitted && (
        <p className="muted text-sm">
          Kayıtlı en iyi sonucun: {progress.quiz.score}/{progress.quiz.total}
          {progress.quizAttempts ? ` · ${progress.quizAttempts} deneme` : ""}
        </p>
      )}
    </div>
  );
}

export function TopicScreen({ id }: { id: string }) {
  const { state, update } = useLab(),
    router = useRouter(),
    params = useSearchParams(),
    requestedSourceId = params.get("karar"),
    sourceId = state.decisions.find(
      (d) => d.id === requestedSourceId && d.dataMode === state.dataMode,
    )?.id;
  const topic = topicById(id);
  const { store, legacy: storedLegacy, error } = useLearning();
  const legacy = useMemo(
    () => new Set([...storedLegacy, ...legacyCompleted([state])]),
    [storedLegacy, state],
  );
  const isLegacyLesson = lessons.some((l) => l.id === id);
  const modeProgress = state.lessonProgress.find((p) => p.lessonId === id);
  const [saved, setSaved] = useState(false),
    [actionError, setActionError] = useState("");
  // v9 öncesi 3 ders: kararlara bağlı kavramlar için mod kaydında da açılır.
  useEffect(() => {
    if (isLegacyLesson && !modeProgress)
      update((s) => {
        if (s.lessonProgress.some((p) => p.lessonId === id)) return s;
        return openLesson(s, id, sourceId);
      });
  }, [id, isLegacyLesson, modeProgress, sourceId, update]);
  if (!topic)
    return (
      <>
        <Header title="Konu bulunamadı" />
        <Link href="/ogren">Öğren’e dön</Link>
      </>
    );
  const p = store.topics[id];
  const status = topicStatus(store, id, legacy);
  const done = (s: StepId) => Boolean(p?.steps[s]);
  const open = (s: StepId) => {
    const i = STEPS.indexOf(s);
    return i === 0 || STEPS.slice(0, i).every(done);
  };
  const run = (f: () => void) => {
    try {
      setActionError("");
      f();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Kaydedilemedi.");
    }
  };
  const applyNow = () =>
    run(() => {
      if (topic.apply.checklist && isLegacyLesson) {
        update((s) => {
          if (!s.lessonProgress.some((l) => l.lessonId === id)) openLesson(s, id, sourceId);
          completeLesson(s, id);
          return saveChecklist(s, id, sourceId);
        });
        setSaved(true);
      }
      updateLearning((s) => markStep(s, id, "apply"));
      if (!topic.apply.checklist) router.push(topic.apply.href);
    });
  const n = (s: StepId) => STEPS.indexOf(s) + 1;
  const completedSteps = STEPS.filter(done).length;
  return (
    <>
      <Header title="Konu" eyebrow={`${topic.minutes} dk · ${completedSteps}/5 adım`} />
      <DataBadge />
      <h1 className="mt-2">{topic.title}</h1>
      <p className="topic-intro">{topic.intro}</p>
      {status === "legacy" && (
        <p className="notice">
          Bu dersi v9 öncesinde tamamladın. Kaydın korunuyor; yeni adımları
          istersen tekrar yapabilirsin.
        </p>
      )}
      {status === "completed" && (
        <p className="notice topic-complete">
          <Check size={16} /> Bu konuyu tamamladın
          {p?.quiz ? ` · test ${p.quiz.score}/${p.quiz.total}` : ""}.
        </p>
      )}
      {(error || actionError) && <p className="error">{error || actionError}</p>}
      <ol className="topic-steps" aria-label="Konunun beş adımı">
        {STEPS.map((s) => (
          <li key={s} className={done(s) ? "done" : open(s) ? "current" : "locked"}>
            <a href={"#adim-" + s}>{STEP_TITLES[s]}</a>
          </li>
        ))}
      </ol>

      <section className="topic-step">
        <StepHeading step="explain" n={1} done={done("explain")} locked={false} />
        <div className="explain-cards">
          {topic.explain.map((c) => (
            <div className="explain-card" key={c.title}>
              <strong>{c.title}</strong>
              <p>{c.text}</p>
            </div>
          ))}
        </div>
        {!done("explain") && (
          <Button onClick={() => run(() => updateLearning((s) => markStep(s, id, "explain")))}>
            Anladım, örneğe geç
          </Button>
        )}
      </section>

      <section className={"topic-step" + (open("example") ? "" : " locked")}>
        <StepHeading step="example" n={n("example")} done={done("example")} locked={!open("example")} />
        {open("example") ? (
          <>
            <div className={"example-card " + topic.example.kind}>
              <small className="example-kind">{KIND_LABEL[topic.example.kind]}</small>
              <strong>{topic.example.title}</strong>
              {topic.example.rows && (
                <dl>
                  {topic.example.rows.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <p>{topic.example.text}</p>
              {topic.example.source && <small className="muted">Kaynak: {topic.example.source}</small>}
            </div>
            {!done("example") && (
              <Button onClick={() => run(() => updateLearning((s) => markStep(s, id, "example")))}>
                Örneği inceledim
              </Button>
            )}
          </>
        ) : (
          <p className="muted text-sm">Önce anlatımı bitir.</p>
        )}
      </section>

      <section className={"topic-step" + (open("exercise") ? "" : " locked")}>
        <StepHeading step="exercise" n={n("exercise")} done={done("exercise")} locked={!open("exercise")} />
        {open("exercise") ? (
          <>
            {p?.exercise && (
              <p className="muted text-sm">
                {p.exercise.correct ? "Doğru cevapladın" : "Cevapladın, henüz doğru değil"} ·{" "}
                {p.exercise.attempts} deneme
              </p>
            )}
            <ExerciseView
              exercise={topic.exercise}
              seed={topic.id}
              onCheck={(correct) => run(() => updateLearning((s) => recordExercise(s, id, correct)))}
            />
          </>
        ) : (
          <p className="muted text-sm">Önce örneği incele.</p>
        )}
      </section>

      <section className={"topic-step" + (open("quiz") ? "" : " locked")}>
        <StepHeading step="quiz" n={n("quiz")} done={done("quiz")} locked={!open("quiz")} />
        {open("quiz") ? (
          <QuizView
            topic={topic}
            progress={p}
            onSubmit={(answers) =>
              run(() =>
                updateLearning((s) =>
                  recordQuiz(s, id, answers, topic.quiz.map((q) => q.correct)),
                ),
              )
            }
          />
        ) : (
          <p className="muted text-sm">Önce egzersizi cevapla.</p>
        )}
      </section>

      <section className={"topic-step" + (open("apply") ? "" : " locked")}>
        <StepHeading step="apply" n={n("apply")} done={done("apply")} locked={!open("apply")} />
        {open("apply") ? (
          <>
            <p>{topic.apply.text}</p>
            {topic.apply.checklist && (
              <p className="checklist-preview">“{topic.apply.checklist.text}”</p>
            )}
            <Button className="full" onClick={applyNow}>
              {saved ? "Kontrol maddesi kaydedildi" : topic.apply.cta}
            </Button>
            {topic.apply.checklist && (saved || done("apply")) && (
              <Link className="text-link block mt-4" href={topic.apply.href}>
                Şimdi uygula →
              </Link>
            )}
          </>
        ) : (
          <p className="muted text-sm">Testi geçince açılır.</p>
        )}
      </section>

      {sourceId && (
        <Link className="text-link block mt-6" href={`/karar/${sourceId}`}>
          Kaynak karara dön →
        </Link>
      )}
      <Link className="text-link block mt-4" href="/ogren">
        Bütün konular
      </Link>
    </>
  );
}
