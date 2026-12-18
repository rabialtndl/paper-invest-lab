"use client";
import Link from "next/link";
import { BookOpen, Check, Clock3, LockKeyhole } from "lucide-react";
import {
  DataBadge,
  Header,
  Row,
  Section,
  Sheet,
} from "@/components/ui";
import { useLab } from "@/lib/store";
import { TOPICS } from "@/lib/learning/topics";
import { STEPS, TRACKS } from "@/lib/learning/types";
import {
  isDone,
  legacyCompleted,
  progressSummary,
  topicStatus,
} from "@/lib/learning/progress";
import { useLearning } from "@/lib/learning/client-store";
import { TopicScreen } from "./topic";
import {
  conceptMeanings,
  decisionChecks,
  learningSummary,
} from "@/lib/learning-summary";

export function ConceptBadge({
  concept,
}: {
  concept: ReturnType<typeof learningSummary>[number];
}) {
  const source = concept.taughtBy ?? concept.appliedIn;
  const date =
    source &&
    new Date(source.simulationDate + "T12:00:00Z").toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    });
  return (
    <Sheet
      label={concept.name}
      className={"concept-badge " + (concept.earned ? "earned" : "locked")}
      triggerIcon={
        concept.earned ? (
          <Check size={16} aria-label="Kazanıldı" />
        ) : (
          <LockKeyhole size={16} aria-label="Kilitli" />
        )
      }
    >
      {source ? (
        <p>
          {conceptMeanings[concept.lesson.id]} ·{" "}
          {!concept.taughtBy && "dersin ardından "}
          <Link className="text-link" href={"/karar/" + source.id}>
            {source.ticker} · {date}{" "}
            {concept.taughtBy ? "kararından" : "kararında uyguladın"}
          </Link>
          .
        </p>
      ) : (
        <p>Bir derste öğrenip sonraki kararında uygula</p>
      )}
      <Link
        className="text-link block mt-6"
        href={"/ogren/" + concept.lesson.id}
      >
        Dersi aç
      </Link>
    </Sheet>
  );
}

export function LearnScreen() {
  const { state } = useLab();
  const { store, legacy: storedLegacy } = useLearning();
  const legacy = new Set([...storedLegacy, ...legacyCompleted([state])]);
  const summary = progressSummary(
    store,
    TOPICS.map((t) => t.id),
    legacy,
  );
  const concepts = learningSummary(state);
  const recent = state.decisions
    .filter((d) => d.dataMode === state.dataMode)
    .slice(-4);
  const rules = concepts.filter((c) => c.saved);
  const ruleRow = (c: (typeof rules)[number]) => (
    <Row
      key={c.lesson.id}
      href={"/ogren/" + c.lesson.id}
      title={c.rule}
      value={c.applications + " ×"}
    />
  );
  return (
    <>
      <Header title="Öğren" back={false} />
      <DataBadge />
      <Section
        title="Öğrendiklerin"
        action={
          <Sheet label="Kavramlar nasıl açılır?" icon>
            <p>
              Bir dersi bitirip kontrol maddesini daha sonraki bir kararda
              uyguladığında kavramın açılır. Okumak tek başına yetmez. Kilitler
              bir puan veya sıralama değildir.
            </p>
          </Sheet>
        }
      >
        <div className="concept-badges">
          {concepts.map((c) => (
            <ConceptBadge key={c.lesson.id} concept={c} />
          ))}
        </div>
      </Section>
      <Section
        title="Kurallarım"
        action={
          rules.length > 1 ? (
            <Sheet label="Diğer kurallarım" icon>
              {rules.slice(1).map(ruleRow)}
            </Sheet>
          ) : undefined
        }
      >
        {rules.length ? (
          rules.slice(0, 1).map(ruleRow)
        ) : (
          <p className="muted text-sm">Henüz yok.</p>
        )}
      </Section>
      <Section
        title="Konular"
        action={<span className="learn-percent">%{summary.percent}</span>}
      >
        <div
          className="learn-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={summary.percent}
          aria-label={`${summary.done}/${summary.total} konu tamamlandı`}
        >
          <i style={{ width: summary.percent + "%" }} />
        </div>
        {TRACKS.map((track) => {
          const list = TOPICS.filter((t) => t.track === track.id);
          if (!list.length) return null;
          return (
            <div key={track.id} className="track">
              <span className="track-label">{track.title}</span>
              {list.map((topic) => {
                const st = topicStatus(store, topic.id, legacy);
                const steps = STEPS.filter((k) => store.topics[topic.id]?.steps[k]).length;
                return (
                  <Row
                    key={topic.id}
                    href={"/ogren/" + topic.id}
                    title={<span className="lesson-list-title">{topic.title}</span>}
                    detail={
                      <>
                        <span
                          className="step-dots"
                          aria-label={
                            st === "legacy"
                              ? "v9 öncesi tamamlandı"
                              : `${steps}/5 adım`
                          }
                        >
                          {STEPS.map((k, i) => (
                            <i key={k} className={st === "legacy" || i < steps ? "on" : ""} />
                          ))}
                        </span>
                        {state.lessonProgress.some(
                          (p) => p.lessonId === topic.id && p.demo,
                        ) && <small className="demo-label">Demo kaydı</small>}
                      </>
                    }
                    value={
                      <span
                        className="topic-minutes"
                        title={topic.minutes + " dakika"}
                        aria-label={topic.minutes + " dakika"}
                      >
                        <Clock3 size={13} aria-hidden="true" />
                        {topic.minutes}
                      </span>
                    }
                    icon={
                      isDone(st) ? (
                        <Check size={17} aria-label="Tamamlandı" />
                      ) : (
                        <BookOpen size={17} />
                      )
                    }
                  />
                );
              })}
            </div>
          );
        })}
      </Section>
      <Section
        title="Karar kalitem"
        action={
          <Sheet label="Karar kalitem nasıl okunur?" icon>
            <p>
              Son dört kararında kaynak, vade ve çıkış koşulundan kaçını
              kaydettin? Bu sayım kazancı veya gerekçenin doğruluğunu
              değerlendirmez. Her karar kendi içinde 3 kontrol üzerinden
              gösterilir.
            </p>
          </Sheet>
        }
      >
        {recent.length >= 2 ? (
          <>
            <p className="muted text-xs mb-3">
              Her karar için 3 kontrolden kaçı tamamdı
            </p>
            <div
              className="quality-chart"
              role="group"
              aria-label="Son kararların kontrol sayıları"
            >
              <div className="quality-axis" aria-hidden="true">
                <span>3</span>
                <span>2</span>
                <span>1</span>
                <span>0</span>
              </div>
              <div className="quality-bars">
                {recent.map((d) => {
                  const score = decisionChecks(d).filter((c) => c.yes).length;
                  return (
                    <Link
                      href={"/karar/" + d.id}
                      key={d.id}
                      aria-label={d.ticker + " · " + score + "/3 kontrol"}
                    >
                      <span className="quality-bar-track">
                        <i style={{ height: (score / 3) * 100 + "%" }} />
                      </span>
                      <small>{d.ticker}</small>
                    </Link>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <p className="muted text-sm">
            İki karar sonra burada gelişimini göreceksin.
          </p>
        )}
      </Section>
      <div className="mt-6 flex items-center gap-2">
        <Link className="text-link" href="/stratejiler">
          Strateji Laboratuvarı
        </Link>
        {state.dataMode === "fictional" && (
          <Sheet label="Strateji Laboratuvarı hakkında" icon>
            <p>
              Strateji Laboratuvarı her modda gerçek aylık ABD verisini
              kullanır; kurgusal şirketler test edilmez ve portföyün değişmez.
            </p>
          </Sheet>
        )}
      </div>
    </>
  );
}
/** /ogren/:id — v9'da beş adımlı konu ekranı. */
export function LessonScreen({ id }: { id: string }) {
  return <TopicScreen id={id} />;
}
