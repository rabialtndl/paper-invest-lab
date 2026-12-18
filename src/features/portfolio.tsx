"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, LockKeyhole } from "lucide-react";
import {
  Button,
  Change,
  Choices,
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
  Sheet,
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
  percent,
  timeLabel,
  quantityUnit,
} from "@/lib/format";
import { RecommendationRow, useRecommendations } from "@/components/recommendation";
import type { Evaluation } from "@/lib/model";
import { fictionalDate } from "@/lib/fictional-scenario";
import { decisionChecks } from "@/lib/learning-summary";

export function PortfolioScreen() {
  const portfolioRecs = useRecommendations({ perTopic: false }).filter(
    (r) => r.area === "portfolio",
  );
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
          {portfolioRecs.length > 0 && (
            <Section title="Risk notları">
              {portfolioRecs.map((r) => (
                <RecommendationRow key={r.id} rec={r} />
              ))}
            </Section>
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
                    {d.demo && <small className="demo-label">Demo kaydı</small>}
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
  const allRecs = useRecommendations({ perTopic: false });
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
  const decisionRecs = allRecs.filter((r) => r.from.href === `/karar/${id}`);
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
  const checks = decisionChecks(decision),
    score = checks.filter((c) => c.yes).length;
  return (
    <>
      <Header
        title="Karar detayı"
        eyebrow={
          decision.ticker +
          " · Sanal " +
          (decision.side === "buy" ? "alım" : "satış")
        }
      />
      <DataBadge />
      <p className="eyebrow">
        {decision.side === "sell"
          ? "Satış kaydı"
          : ready
            ? "Değerlendirme hazır"
            : "Değerlendirmeye " + remainingDays + " gün"}
      </p>
      <LockedReason reason={decision.reason} />
      <div className="decision-cards">
        <section className="decision-card" aria-label="Finansal sonuç">
          <div className="card-heading">
            <h2>Sonuç</h2>
            <Sheet label="Finansal sonucun ayrıntıları" icon>
              <p>
                {decision.side === "sell"
                  ? "Satışın gerçekleşen düzeltilmiş getirisi."
                  : sold.length === 0
                    ? "Henüz satış yok. Açık pozisyonun bugünkü düzeltilmiş değeri gösterilir."
                    : remaining === 0
                      ? "Tamamı satılan pozisyonun gerçekleşen düzeltilmiş sonucu gösterilir."
                      : "Satılan kısmın sonucu ile kalan kısmın bugünkü düzeltilmiş değeri birlikte gösterilir."}
              </p>
              <Row title="Değişim" value={money(pnl, state.dataMode)} />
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
                    Aynı dönemin karşılaştırmasıdır; bir başarı puanı değildir.
                  </p>
                </>
              )}
              <p>
                {dateLabel(trade.dataDate, state.dataMode)} —{" "}
                {dateLabel(state.account.simulationDate, state.dataMode)}
              </p>
            </Sheet>
          </div>
          <strong className="result-number">
            <Change value={returnPercent} />
          </strong>
          <small>{money(pnl, state.dataMode)}</small>
        </section>
        <section className="decision-card" aria-label="Karar kalitesi">
          <div className="card-heading">
            <h2>Karar</h2>
            <Sheet label="Karar kontrolleri" icon>
              <p>
                Kaynak, vade ve çıkış koşulu kaydını sayar. Kazancı veya
                gerekçenin doğruluğunu puanlamaz; bunu sen değerlendirirsin.
              </p>
              <Row
                title="İşlem sonrası pozisyon payı"
                value={percent(Math.max(0, decision.positionPercent), {
                  signed: false,
                })}
              />
              {decision.checklist && (
                <p>
                  {decision.checklist.text} ·{" "}
                  {decision.checklist.status === "applied"
                    ? "Uygulandı"
                    : "Geçerli değil"}
                </p>
              )}
            </Sheet>
          </div>
          <strong className="quality-number">
            {score}
            <span>/3</span>
          </strong>
          {checks.map((c) => (
            <div className="compact-check" key={c.label}>
              {c.yes ? (
                <CheckCircle2 size={14} />
              ) : (
                <span aria-label="Kaydedilmedi">×</span>
              )}
              <span>{c.label}</span>
            </div>
          ))}
        </section>
      </div>
      {ready ? (
        <form onSubmit={onAssessment}>
          <Choices
            label="Gerekçen tuttu mu?"
            value={assessment}
            options={
              [
                ["Gerçekleşti", "Evet"],
                ["Kısmen", "Kısmen"],
                ["Gerçekleşmedi", "Hayır"],
              ] as const
            }
            onChange={(value) => {
              setAssessment(value);
              setSaved(false);
            }}
          />
          <details className="optional-field">
            <summary>+ Düşünceni ekle</summary>
            <Field label="Bu karardan ne öğrendin?">
              <textarea
                value={reflection}
                maxLength={2000}
                onChange={(e) => {
                  setReflection(e.target.value);
                  setSaved(false);
                }}
              />
            </Field>
          </details>
          <Button type="submit" className="full">
            Değerlendirmemi kaydet
          </Button>
          {(saved || evaluation?.savedAt) &&
            assessment === evaluation?.selfAssessment &&
            reflection.trim() === (evaluation?.reflection ?? "") && (
              <p role="status" className="saved-status">
                Kaydedildi.
              </p>
            )}
        </form>
      ) : (
        decision.side === "buy" && (
          <p className="muted text-xs">
            <LockKeyhole size={14} className="inline" /> Değerlendirme için{" "}
            {remainingDays} gün.
          </p>
        )
      )}
      <div className="detail-tools">
        <Sheet label="Ayrıntılar">
          <Row
            title="İşlem"
            value={
              trade.quantity +
              " " +
              quantityUnit(state.dataMode) +
              " × " +
              money(trade.price, state.dataMode)
            }
            detail={dateLabel(decision.simulationDate, state.dataMode)}
          />
          <Row
            title="Değerlendirme tarihi"
            value={dateLabel(decision.reviewDate, state.dataMode)}
          />
          <Row title="Onay zamanı" value={timeLabel(decision.confirmedAt)} />
          <Row title="Gerekçe türü" value={decision.reasonType} />
          <Row title="Güven" value={decision.confidence + "/5"} />
          {decision.source && (
            <a
              className="text-link break-all"
              target="_blank"
              rel="noreferrer"
              href={decision.source}
            >
              Kaynağı aç ↗
            </a>
          )}
          {decision.exitPlan && <p>{decision.exitPlan}</p>}
          {evaluation?.selfAssessment && (
            <Row
              title="Kendi değerlendirmen"
              value={evaluation.selfAssessment}
            />
          )}
          {evaluation?.reflection && <p>{evaluation.reflection}</p>}
          {decision.side === "sell" && (
            <p>
              Satış kararının kendi değerlendirmesi P1 kapsamındadır.
              {trade.linkedBuys.map((l) => (
                <Link
                  className="text-link block"
                  key={l.decisionId}
                  href={"/karar/" + l.decisionId}
                >
                  Bağlı alım · {l.quantity} {quantityUnit(state.dataMode)}
                </Link>
              ))}
            </p>
          )}
        </Sheet>
        <Sheet
          label={
            "Notlar" +
            (decision.notes.length ? " (" + decision.notes.length + ")" : "")
          }
        >
          {decision.notes.map((n) => (
            <article className="note-entry" key={n.id}>
              <p>{n.text}</p>
              <small>{timeLabel(n.at)}</small>
            </article>
          ))}
          <form onSubmit={onNote}>
            <Field label="Tarihli not">
              <textarea
                value={note}
                maxLength={2000}
                onChange={(e) => setNote(e.target.value)}
              />
            </Field>
            <Button secondary type="submit">
              Notu ekle
            </Button>
            <ErrorMessage>{error}</ErrorMessage>
          </form>
        </Sheet>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      {decisionRecs.length > 0 && (
        <Section title="Bir sonraki adım">
          <p className="fine-print">
            Bu kararın kaydına göre kurallarla seçildi. Kararını değiştirmez.
          </p>
          {decisionRecs.map((r) => (
            <RecommendationRow key={r.id} rec={r} />
          ))}
        </Section>
      )}
      <Link
        className="text-link block mt-6"
        href={
          "/stratejiler?karar=" +
          encodeURIComponent(decision.id)
        }
      >
        Bu gerekçeyi bir kurala çevirip geçmişte dene
      </Link>
    </>
  );
}
