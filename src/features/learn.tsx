"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen, Check, ArrowRight } from "lucide-react";
import {
  Button,
  DataBadge,
  DataNote,
  Header,
  Row,
  Section,
} from "@/components/ui";
import { useLab } from "@/lib/store";
import { newId } from "@/lib/engine";
import { lessons, lessonForDecision } from "@/lib/lessons";

export function LearnScreen() {
  const { state } = useLab(),
    completed = state.lessonProgress.filter((p) => p.completedAt).length;
  const suggested = [
    ...new Map(
      state.decisions
        .filter((d) => d.side === "buy")
        .map((d) => [
          lessonForDecision(d).id,
          { lesson: lessonForDecision(d), decision: d },
        ]),
    ).values(),
  ];
  return (
    <>
      <Header title="Öğren" back={false} />
      <DataBadge />
      <p className="eyebrow">KENDİ KARARLARINDAN ÖĞREN</p>
      <h2 className="mt-2">Bir sonraki kararına bir şey taşı.</h2>
      <p className="muted text-sm mt-3">
        Amaç daha çok işlem yapmak değil; nasıl düşündüğünü fark etmek.
      </p>
      <div className="progress-track">
        <span style={{ width: `${(completed / lessons.length) * 100}%` }} />
      </div>
      <small>
        {completed} / {lessons.length} konu tamamlandı
      </small>
      <Section title="Fikrini bir kuralla sına">
        <Row
          href="/ogren/strateji-laboratuvari"
          title="Strateji Laboratuvarı"
          detail={
            state.dataMode === "history"
              ? "Karar → kural → test → ders · portföylerden ayrı"
              : "Kurgusal modda kullanılamaz · yalnız gerçek geçmiş ABD verisi"
          }
          icon={<BookOpen size={17} />}
        />
      </Section>
      {suggested.length > 0 && (
        <Section title="Kararlarından çıkan konular">
          {suggested.map(({ lesson, decision }) => (
            <Row
              key={lesson.id}
              href={`/ogren/${lesson.id}?karar=${decision.id}`}
              title={lesson.title}
              detail={`${decision.ticker} kararından · ${lesson.duration}`}
              icon={<BookOpen size={17} />}
            />
          ))}
        </Section>
      )}
      <Section title="Tüm konular">
        {lessons.map((l) => (
          <Row
            key={l.id}
            href={`/ogren/${l.id}`}
            title={l.title}
            detail={`${l.duration} · kısa okuma`}
            value={
              state.lessonProgress.find((p) => p.lessonId === l.id)
                ?.completedAt ? (
                <Check size={17} />
              ) : undefined
            }
            icon={<BookOpen size={17} />}
          />
        ))}
      </Section>
      {state.activeChecklist && (
        <Section title="Aktif kontrol madden">
          <p className="notice">{state.activeChecklist.text}</p>
          <small>Bir sonraki işleminin Gerekçe adımında görünecek.</small>
        </Section>
      )}
      <DataNote />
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
