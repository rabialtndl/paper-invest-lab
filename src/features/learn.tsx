"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen, Check, ArrowRight, LockKeyhole } from "lucide-react";
import {
  Button,
  DataBadge,
  DataNote,
  Header,
  Row,
  Section,
  Sheet,
} from "@/components/ui";
import { useLab } from "@/lib/store";
import {
  openLesson,
  completeLesson,
  saveChecklist,
} from "@/lib/learning-actions";
import { lessons } from "@/lib/lessons";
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
      <Section title="Dersler">
        {lessons.map((lesson) => (
          <Row
            key={lesson.id}
            href={"/ogren/" + lesson.id}
            title={<span className="lesson-list-title">{lesson.title}</span>}
            detail={
              state.lessonProgress.some(
                (p) => p.lessonId === lesson.id && p.demo,
              ) ? (
                <small className="demo-label">Demo kaydı</small>
              ) : undefined
            }
            value={
              <span
                title={lesson.duration}
                aria-label={lesson.duration.replace("dk", "dakika")}
              >
                {lesson.duration}
              </span>
            }
            icon={
              state.lessonProgress.some(
                (p) => p.lessonId === lesson.id && p.completedAt,
              ) ? (
                <Check size={17} aria-label="Tamamlandı" />
              ) : (
                <BookOpen size={17} />
              )
            }
          />
        ))}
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
export function LessonScreen({ id }: { id: string }) {
  const { state, update } = useLab(),
    params = useSearchParams(),
    requestedSourceId = params.get("karar"),
    sourceId = state.decisions.find(
      (d) => d.id === requestedSourceId && d.dataMode === state.dataMode,
    )?.id;
  const lesson = lessons.find((l) => l.id === id),
    [saved, setSaved] = useState(false);
  const progress = state.lessonProgress.find((p) => p.lessonId === id);
  const complete = Boolean(progress?.completedAt);
  useEffect(() => {
    if (lesson && !progress)
      update((s) => {
        // Effects may replay in development; check the latest store, not the
        // render's captured progress, before appending a persistent record.
        if (s.lessonProgress.some((p) => p.lessonId === id)) return s;
        return openLesson(s, id, sourceId);
      });
  }, [id, lesson, progress, sourceId, update]);
  if (!lesson)
    return (
      <>
        <Header title="Ders bulunamadı" />
        <Link href="/ogren">Öğren’e dön</Link>
      </>
    );
  const finish = () =>
    update((s) => {
      return completeLesson(s, id);
    });
  const save = () => {
    update((s) => {
      return saveChecklist(s, id, sourceId);
    });
    setSaved(true);
  };
  return (
    <>
      <Header title="Kısa ders" eyebrow={lesson.duration} />
      <DataBadge />
      <h1 className="mt-2">{lesson.title}</h1>
      <div className="lesson-copy">
        <p>{lesson.intro}</p>
        <div className="lesson-diagram">
          <div>
            <strong>1</strong>
            <small>Bilgiyi fark et</small>
          </div>
          <ArrowRight className="muted mt-3" size={17} />
          <div>
            <strong>2</strong>
            <small>Kendi sözünle yaz</small>
          </div>
          <ArrowRight className="muted mt-3" size={17} />
          <div>
            <strong>3</strong>
            <small>Sonra geri dön</small>
          </div>
        </div>
        {lesson.paragraphs.map((p, i) => (
          <p key={i}>
            {state.dataMode === "history"
              ? p
                  .replaceAll(
                    "Kurgusal bir örnekte",
                    "Yalnız hesaplama örneği olarak",
                  )
                  .replaceAll("kurgusal bir şirketin", "hayalî bir şirketin")
                  .replaceAll("Kurgusal örnek:", "Yalnız öğretici örnek:")
              : p}
          </p>
        ))}
      </div>
      {!complete ? (
        <Button className="full" onClick={finish}>
          Dersi bitir
        </Button>
      ) : (
        <>
          <p className="notice">
            <strong>Dersi tamamladın.</strong>Öğrendiğini bir sonraki karara
            taşımak için bir kontrol maddesi kaydet.
          </p>
          <h2 className="mt-6">Bir sonraki kararın için</h2>
          <p className="mt-3 mb-5">{lesson.checklist}</p>
          <Button className="full" onClick={save}>
            {saved ? "Kontrol maddesi kaydedildi" : "Kontrol maddesini kaydet"}
          </Button>
        </>
      )}
      {sourceId && (
        <Link className="text-link block mt-6" href={`/karar/${sourceId}`}>
          Kaynak karara dön →
        </Link>
      )}
      <DataNote />
    </>
  );
}
