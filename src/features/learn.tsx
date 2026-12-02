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
import { newId } from "@/lib/engine";
import { lessons } from "@/lib/lessons";
import { decisionChecks, learningSummary } from "@/lib/learning-summary";

export function LearnScreen() {
  const { state } = useLab();
  const concepts = learningSummary(state);
  const recent = state.decisions
    .filter((d) => d.dataMode === state.dataMode)
    .slice(-8);
  const rules = concepts.filter((c) => c.saved);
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
            <Link
              key={c.lesson.id}
              href={"/ogren/" + c.lesson.id}
              className={"concept-badge " + (c.earned ? "earned" : "locked")}
              aria-label={c.name + (c.earned ? " · kazanıldı" : " · kilitli")}
            >
              {c.earned ? <Check size={16} /> : <LockKeyhole size={16} />}
              {c.name}
            </Link>
          ))}
        </div>
      </Section>
      <Section title="Kurallarım">
        {rules.length ? (
          rules.map((c) => (
            <Row
              key={c.lesson.id}
              href={"/ogren/" + c.lesson.id}
              title={c.rule}
              value={c.applications + " ×"}
            />
          ))
        ) : (
          <p className="muted text-sm">Henüz yok.</p>
        )}
      </Section>
      <Section
        title="Kontrol izi"
        action={
          <Sheet label="Kontrol izi nedir?" icon>
            <p>
              Son sekiz kararında kaynak, vade ve çıkış koşulundan kaçını
              kaydettin? Bu sayım kazancı veya gerekçenin doğruluğunu
              değerlendirmez. Her karar kendi içinde 3 kontrol üzerinden
              gösterilir.
            </p>
          </Sheet>
        }
      >
        {recent.length ? (
          <div
            className="quality-bars"
            role="img"
            aria-label="Son kararların kontrol sayıları"
          >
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
                  <small>{score}/3</small>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="muted text-sm">İlk kararınla başlar.</p>
        )}
      </Section>
      <Section title="Strateji Laboratuvarı">
        <Row
          href="/ogren/strateji-laboratuvari"
          title="Kuralını dene"
          detail={
            state.dataMode === "fictional"
              ? "Kurgusal modda kullanılamaz."
              : undefined
          }
          icon={<BookOpen size={17} />}
        />
      </Section>
    </>
  );
}
export function LessonScreen({ id }: { id: string }) {
  const { state, update } = useLab(),
    params = useSearchParams(),
    sourceId = params.get("karar") ?? undefined;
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
        s.lessonProgress.push({
          lessonId: id,
          openedAt: new Date().toISOString(),
          sourceDecisionId: sourceId,
        });
        return s;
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
      const p = s.lessonProgress.find((p) => p.lessonId === id);
      if (p) p.completedAt ??= new Date().toISOString();
      return s;
    });
  const save = () => {
    update((s) => {
      s.activeChecklist = {
        id: newId(),
        kind: lesson.kind,
        text: lesson.checklist,
        lessonId: id,
        sourceDecisionId: sourceId,
        savedAt: new Date().toISOString(),
      };
      return s;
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
