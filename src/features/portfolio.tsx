"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Circle, LockKeyhole } from "lucide-react";
import {
  Button,
  Change,
  DataBadge,
  DataNote,
  Empty,
  ErrorMessage,
  Field,
  Header,
  LockedReason,
  PillLink,
  Row,
  Section,
} from "@/components/ui";
import { useLab } from "@/lib/store";
import {
  isReady,
  newId,
  portfolioValue,
  positionValue,
  quantityHeld,
} from "@/lib/engine";
import {
  money,
  dateLabel,
  number,
  percent,
  timeLabel,
  quantityUnit,
} from "@/lib/format";
import { lessonForDecision } from "@/lib/lessons";
import type { Evaluation } from "@/lib/model";
import { fictionalDate } from "@/lib/fictional-scenario";

export function PortfolioScreen() {
  const { state, market } = useLab(),
    params = useSearchParams();
  const [filter, setFilter] = useState("Tümü");
  const decisions = params.get("sekme") === "kararlar",
    total = portfolioValue(state, market),
    pnl = total - state.account.startingBalance,
    adjustment = state.trades.reduce(
      (s, t) => s + (t.totalReturnAdjustment ?? 0),
      0,
    );
  const rows = state.decisions
    .filter(
      (d) =>
        filter === "Tümü" ||
        (filter === "Satışlar" && d.side === "sell") ||
        (filter === "Değerlendirme hazır" && isReady(state, d)) ||
        (filter === "Bekleyen" && d.side === "buy" && !isReady(state, d)),
    )
    .toReversed();
  return (
    <>
      <Header title="Portföy" back={false} />
      <DataBadge />
      <div className="hero">
        <p className="hero-label">Sanal portföy değeri</p>
        <div className="hero-value">{money(total, state.dataMode)}</div>
        <p className="hero-sub">
          <Change
            value={(pnl / state.account.startingBalance) * 100}
            amount={money(pnl, state.dataMode)}
          />{" "}
          · başlangıçtan beri
        </p>
        {state.dataMode === "history" && (
          <p className="muted text-xs mt-2">
            Temettüler getiriye dahil, nakit olarak eklenmez.
          </p>
        )}
      </div>
      <div className="segmented">
        <Link className={!decisions ? "selected" : ""} href="/portfoy">
          Pozisyonlar
        </Link>
        <Link
          className={decisions ? "selected" : ""}
          href="/portfoy?sekme=kararlar"
        >
          Kararlar
        </Link>
      </div>
      {!decisions ? (
        <>
          <Row
            title="Sanal nakit"
            value={money(state.account.cash, state.dataMode)}
          />
          {Math.abs(adjustment) >= 0.005 && (
            <Row
              title="Düzeltilmiş getiri farkı"
              detail="Toplam değere dahil; harcanabilir nakit değil"
              value={money(adjustment, state.dataMode)}
            />
          )}
          {state.positions.length ? (
            <Section title="Yatırımların">
              {state.positions.map((p) => {
                const q = quantityHeld(state, p.ticker),
                  v = positionValue(state, market, p.ticker),
                  cost = p.lots.reduce((s, l) => s + l.price * l.quantity, 0);
                return (
                  <Row
                    key={p.ticker}
                    href={`/hisse/${p.ticker}`}
                    title={p.ticker}
                    detail={`${q} ${quantityUnit(state.dataMode)} · Ort. ${money(cost / q, state.dataMode)}`}
                    value={money(v, state.dataMode)}
                    subvalue={<Change value={(v / cost - 1) * 100} />}
                    icon={p.ticker.slice(0, 2)}
                  />
                );
              })}
            </Section>
          ) : (
            <div className="mt-7">
              <Empty
                title="İlk kararın için yer var"
                action={
                  <PillLink href="/piyasalar">Şirketleri keşfet</PillLink>
                }
              >
                Henüz sanal pozisyonun yok. Önce bir şirketi inceleyebilirsin.
              </Empty>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="chips">
            {["Tümü", "Değerlendirme hazır", "Bekleyen", "Satışlar"].map(
              (f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={filter === f ? "selected" : ""}
                >
                  {f}
                </button>
              ),
            )}
          </div>
          {rows.length ? (
            rows.map((d) => (
              <Row
                key={d.id}
                href={`/karar/${d.id}`}
                title={`${d.ticker} · ${d.side === "buy" ? "Sanal alım" : "Sanal satış"}`}
                detail={
                  <>
                    <span className="truncate block">{d.reason}</span>
                    <span>
                      {dateLabel(d.simulationDate, state.dataMode)} ·{" "}
                      {d.side === "sell"
                        ? "Satış gerekçesi kayıtlı"
                        : isReady(state, d)
                          ? "Değerlendirme hazır"
                          : "Bekliyor"}
                    </span>
                  </>
                }
              />
            ))
          ) : (
            <Empty title="Burada henüz karar yok">
              Seçtiğin filtreye uygun kayıt bulunmuyor.
            </Empty>
          )}
        </>
      )}
      <DataNote />
    </>
  );
}
export function DecisionScreen({ id }: { id: string }) {
  const { state, market, update } = useLab(),
    decision = state.decisions.find((d) => d.id === id);
  const evaluation = state.evaluations.find((e) => e.decisionId === id);
  const [note, setNote] = useState(""),
    [error, setError] = useState(""),
    [assessment, setAssessment] = useState<Evaluation["selfAssessment"]>(
      evaluation?.selfAssessment,
    ),
    [reflection, setReflection] = useState(evaluation?.reflection ?? ""),
    [saved, setSaved] = useState(false);
  const ready = decision ? isReady(state, decision) : false;
  useEffect(() => {
    if (ready && !evaluation) {
      update((s) => {
        if (!s.evaluations.some((e) => e.decisionId === id))
          s.evaluations.push({
            decisionId: id,
            dataMode: s.dataMode,
            seenAt: new Date().toISOString(),
          });
        return s;
      });
    }
  }, [ready, id, evaluation, update]);
  if (!decision)
    return (
      <>
        <Header title="Karar bulunamadı" />
        <p className="notice">Karar bu veri modunda yer almıyor.</p>
        <PillLink href="/portfoy?sekme=kararlar">Kararlara dön</PillLink>
      </>
    );
  const trade = state.trades.find((t) => t.id === decision.tradeId)!,
    company = market.companies.find((c) => c.ticker === decision.ticker);
  const sold = state.trades
    .flatMap((t) => t.linkedBuys)
    .filter((l) => l.decisionId === id);
  const remaining = trade.quantity - sold.reduce((s, l) => s + l.quantity, 0);
  const cost = trade.quantity * trade.price;
  const currentValue =
    sold.reduce((s, l) => s + l.proceeds, 0) +
    (remaining *
      trade.price *
      (company?.quote.adjustedClose ?? trade.adjustedPrice)) /
      trade.adjustedPrice;
  const pnl =
      decision.side === "sell" ? trade.realizedPnl : currentValue - cost,
    returnPercent =
      decision.side === "sell"
        ? trade.linkedBuys.reduce((s, l) => s + l.cost, 0)
          ? (pnl / trade.linkedBuys.reduce((s, l) => s + l.cost, 0)) * 100
          : 0
        : (pnl / cost) * 100;
  const comparison = market.companies
    .map((c) => {
      const start = c.series.find((q) => q.date >= trade.dataDate);
      return start
        ? (c.quote.adjustedClose / start.adjustedClose - 1) * 100
        : null;
    })
    .filter((x): x is number => x !== null);
  const average =
    market.comparisonByDate?.[trade.dataDate] ??
    (state.dataMode === "history" && comparison.length === 40
      ? comparison.reduce((s, x) => s + x, 0) / 40
      : null);
  const lesson = lessonForDecision(decision);
  const reviewDate =
    state.dataMode === "fictional"
      ? fictionalDate(decision.reviewDate)
      : decision.reviewDate;
  const remainingDays = Math.max(
    0,
    Math.ceil(
      (Date.parse(reviewDate) - Date.parse(state.account.simulationDate)) /
        86400000,
    ),
  );
  const onNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) {
      setError("Bir not yaz.");
      return;
    }
    update((s) => {
      s.decisions
        .find((d) => d.id === id)!
        .notes.push({
          id: newId(),
          text: note.trim(),
          at: new Date().toISOString(),
        });
      return s;
    });
    setNote("");
    setError("");
  };
  const onAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessment) {
      setError("Kendi değerlendirmeni seç.");
      return;
    }
    update((s) => {
      const ev = s.evaluations.find((e) => e.decisionId === id);
      if (ev) {
        ev.selfAssessment = assessment;
        ev.reflection = reflection.trim();
        ev.savedAt = new Date().toISOString();
      }
      return s;
    });
    setSaved(true);
    setError("");
  };
  return (
    <>
      <Header
        title="Karar detayı"
        eyebrow={`${decision.ticker} · ${decision.side === "buy" ? "Sanal alım" : "Sanal satış"}`}
      />
      <DataBadge />
      <p className="eyebrow">
        {decision.side === "sell"
          ? "Satış gerekçesi kayıtlı"
          : ready
            ? "Değerlendirme hazır"
            : `Değerlendirmeye ${remainingDays} gün`}
      </p>
      <LockedReason reason={decision.reason} />
      <Link
        className="text-link block my-5"
        href={`/ogren/strateji-laboratuvari?karar=${encodeURIComponent(decision.id)}`}
      >
        Bu gerekçeyi bir kurala çevirip geçmişte dene
      </Link>
      {state.dataMode === "fictional" && (
        <p className="muted text-sm">
          Strateji Laboratuvarı kurgusal modda kullanılamaz; yalnız gerçek
          geçmiş ABD verisiyle çalışır.
        </p>
      )}
      <Row
        title="İşlem"
        value={`${trade.quantity} ${quantityUnit(state.dataMode)} × ${money(trade.price, state.dataMode)}`}
        detail={dateLabel(decision.simulationDate, state.dataMode)}
      />
      <Row
        title="Fiyat verisinin tarihi"
        value={dateLabel(trade.dataDate, state.dataMode)}
      />
      <Row title="Onay zamanı" value={timeLabel(decision.confirmedAt)} />
      <Row title="Gerekçe türü" value={decision.reasonType} />
      <Row
        title="Vade / değerlendirme tarihi"
        value={`${decision.horizon} gün`}
        detail={dateLabel(decision.reviewDate, state.dataMode)}
      />
      <Row title="Güven düzeyi" value={`${decision.confidence}/5`} />
      {decision.source && (
        <a
          className="text-link inline-block mt-4 break-all"
          target="_blank"
          rel="noreferrer"
          href={decision.source}
        >
          Kaynağı aç ↗
        </a>
      )}
      {decision.exitPlan && (
        <p className="notice">
          <strong>Fikrini değiştirecek durum</strong>
          {decision.exitPlan}
        </p>
      )}
      {decision.side === "sell" && (
        <p className="notice">
          Satış kararının kendi değerlendirmesi P1 kapsamındadır. Bağlı
          alımların değerlendirmesini açabilirsin.
          {trade.linkedBuys.map((l) => (
            <Link
              key={l.decisionId}
              className="text-link block mt-2"
              href={`/karar/${l.decisionId}`}
            >
              Bağlı alım · {l.quantity} {quantityUnit(state.dataMode)} →
            </Link>
          ))}
        </p>
      )}
      <section className="evaluation-block financial">
        <span className="eyebrow">01 · NE OLDU?</span>
        <h2>Finansal sonuç</h2>
        <div className="big-number">
          <Change value={returnPercent} amount={money(pnl, state.dataMode)} />
        </div>
        <p>
          {decision.side === "sell"
            ? state.dataMode === "history"
              ? "Satılan hisselerin gerçekleşen düzeltilmiş getirisi."
              : "Satılan lotların gerçekleşen düzeltilmiş getirisi."
            : state.dataMode === "history"
              ? "Satılan hisselerin sonucu ile kalan hisselerin bugünkü düzeltilmiş değeri birlikte gösterilir."
              : "Satılan lotların sonucu ile kalan lotların bugünkü düzeltilmiş değeri birlikte gösterilir."}
        </p>
        {decision.side === "buy" && (
          <>
            <Row
              title={
                state.dataMode === "fictional"
                  ? "Kurgusal karşılaştırma endeksi"
                  : "40 hisse · eşit ağırlıklı karşılaştırma"
              }
              value={average === null ? "Veri yok" : percent(average)}
            />
            <p>
              {state.dataMode === "fictional"
                ? "Aynı dönemin kurgusal senaryo endeksi; bir gerçek endeksi temsil etmez."
                : "Aynı dönemin düzeltilmiş fiyat değişimlerinin basit ortalaması. Bir yatırım önerisi değildir."}{" "}
              {dateLabel(trade.dataDate, state.dataMode)} –{" "}
              {dateLabel(state.account.simulationDate, state.dataMode)}
            </p>
          </>
        )}
      </section>
      <section className="evaluation-block quality">
        <span className="eyebrow">02 · NASIL KARAR VERDİM?</span>
        <h2>Karar kalitesi</h2>
        <p>
          Sonuç bir puan değildir. Yalnız karar anında kaydettiğin, kontrol
          edilebilir bilgiler gösterilir.
        </p>
        {[
          [Boolean(decision.source), "Kaynak bağlantısı eklendi"],
          [true, `${decision.horizon} günlük vade belirlendi`],
          [
            Boolean(decision.exitPlan),
            "Çıkış / yeniden düşünme koşulu yazıldı",
          ],
        ].map(([yes, label]) => (
          <div className="check-row" key={String(label)}>
            {yes ? (
              <CheckCircle2 size={17} />
            ) : (
              <Circle size={17} className="muted" />
            )}
            <span>
              {label}
              {!yes ? " · eklenmedi" : ""}
            </span>
          </div>
        ))}
        <div className="check-row">
          <CheckCircle2 size={17} />
          <span>
            İşlem sonrası pozisyon payı: %
            {number(Math.max(0, decision.positionPercent))}
          </span>
        </div>
        {decision.checklist && (
          <div className="notice">
            <strong>Önceki dersin kontrol maddesi</strong>
            {decision.checklist.text}
            <p>
              {decision.checklist.status === "applied"
                ? "Uygulandı olarak kaydedildi"
                : "Bu karar için geçerli değil olarak kaydedildi"}
            </p>
          </div>
        )}
        <p>Gerekçenin doğru olup olmadığına uygulama karar vermez.</p>
      </section>
      {ready ? (
        <form onSubmit={onAssessment}>
          <Section title="Kendi değerlendirmen">
            <Field label="Gerekçende beklediğin şey gerçekleşti mi?">
              <select
                value={assessment ?? ""}
                onChange={(e) => {
                  setAssessment(e.target.value as Evaluation["selfAssessment"]);
                  setSaved(false);
                }}
              >
                <option value="" disabled>
                  Sen değerlendir
                </option>
                {[
                  "Gerçekleşti",
                  "Kısmen",
                  "Gerçekleşmedi",
                  "Henüz bilmiyorum",
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </Field>
            <Field label="Bu karardan ne öğrendin? (isteğe bağlı)">
              <textarea
                value={reflection}
                maxLength={2000}
                onChange={(e) => {
                  setReflection(e.target.value);
                  setSaved(false);
                }}
              />
            </Field>
            <Button type="submit" className="full">
              Değerlendirmemi kaydet
            </Button>
            {saved && (
              <p role="status" className="notice">
                Değerlendirmen kaydedildi.
              </p>
            )}
          </Section>
        </form>
      ) : (
        decision.side === "buy" && (
          <p className="notice">
            <LockKeyhole size={16} className="mb-2" />
            Öz değerlendirme {dateLabel(
              decision.reviewDate,
              state.dataMode,
            )}{" "}
            tarihinde veya bağlı{" "}
            {state.dataMode === "history" ? "hisseleri" : "lotları"} sattığında
            açılır. Gerekçene şimdi not ekleyebilirsin.
          </p>
        )
      )}
      {ready && (evaluation?.selfAssessment || saved) && (
        <Section title="Sonuç ve düşüncen">
          <Row
            title="Finansal sonuç"
            value={pnl >= 0 ? "Pozitif / değişmedi" : "Negatif"}
          />
          <Row title="Senin değerlendirmen" value={assessment} />
          <p className="muted text-xs mt-3">
            Fiyat sonucu ile kendi gerekçene verdiğin yanıt ayrı bilgilerdir;
            biri diğerini doğrulamaz.
          </p>
        </Section>
      )}
      {ready && (
        <Section title="Bu karardan bir konu">
          <Link className="list-row" href={`/ogren/${lesson.id}?karar=${id}`}>
            <span className="grow">
              <strong>{lesson.title}</strong>
              <small className="block mt-2">
                Eksik kontrol maddene göre · {lesson.duration}
              </small>
            </span>
            <span className="text-link">Derse git →</span>
          </Link>
        </Section>
      )}
      <Section title="Zaman damgalı notların">
        {decision.notes.map((n) => (
          <article className="note-entry" key={n.id}>
            <p>{n.text}</p>
            <small>{timeLabel(n.at)}</small>
          </article>
        ))}
        <form onSubmit={onNote}>
          <Field label="Yeni not ekle">
            <textarea
              placeholder="Bugün düşünceme ne eklemek istiyorum?"
              value={note}
              maxLength={2000}
              onChange={(e) => setNote(e.target.value)}
            />
          </Field>
          <Button secondary type="submit">
            Notu ekle
          </Button>
        </form>
      </Section>
      <ErrorMessage>{error}</ErrorMessage>
      <DataNote />
    </>
  );
}
