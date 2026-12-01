"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, LockKeyhole, Minus, Plus } from "lucide-react";
import {
  Button,
  DataBadge,
  DataNote,
  ErrorMessage,
  Field,
  Header,
  LockedReason,
  PillLink,
  Row,
} from "@/components/ui";
import { useLab } from "@/lib/store";
import {
  orderError,
  reasonError,
  quantityHeld,
  portfolioValue,
  reviewDateFor,
} from "@/lib/engine";
import { money, dateLabel, number, quantityUnit } from "@/lib/format";
import type { Horizon, ReasonDraft, ReasonType, Side } from "@/lib/model";

const blankReason = (): ReasonDraft => ({
  reasonType: "Şirket verisi",
  reason: "",
  source: "",
  confidence: 3,
  exitPlan: "",
});
export function TradeScreen({
  ticker,
  side,
  step,
}: {
  ticker: string;
  side: Side;
  step: string;
}) {
  const { state, market, update, confirm } = useLab(),
    router = useRouter();
  const draft =
    state.orderDraft?.ticker === ticker && state.orderDraft.side === side
      ? state.orderDraft
      : undefined;
  const company = market.companies.find((c) => c.ticker === ticker);
  const [quantity, setQuantity] = useState(String(draft?.quantity ?? 1));
  const [reason, setReason] = useState<ReasonDraft>(() =>
    draft && state.reasonDraft ? state.reasonDraft : blankReason(),
  );
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const base = `/islem/${ticker}/${side}`;
  const patchReason = (patch: Partial<ReasonDraft>) =>
    setReason((prev) => ({ ...prev, ...patch }));
  if (!company)
    return (
      <>
        <Header title="Sanal İşlem" />
        <p>Bu hisse için kullanılabilir veri yok.</p>
        <PillLink href="/piyasalar">Piyasalara dön</PillLink>
      </>
    );
  const mode = state.dataMode,
    amount = Number(quantity) * company.quote.close;
  const onOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const order = {
      ticker,
      side,
      quantity: Number(quantity),
      price: company.quote.close,
      dataDate: company.quote.date,
    };
    const problem = orderError(state, market, order);
    if (problem) {
      setError(problem);
      return;
    }
    update((s) => {
      s.orderDraft = order;
      if (!draft) delete s.reasonDraft;
      return s;
    });
    router.push(`${base}/gerekce`);
  };
  const onReason = (e: React.FormEvent) => {
    e.preventDefault();
    const problem = reasonError(reason, Boolean(state.activeChecklist));
    if (problem) {
      setError(problem);
      return;
    }
    if (
      reason.checklistStatus === "applied" &&
      state.activeChecklist?.kind === "source" &&
      !reason.source.trim()
    ) {
      setError(
        "Bu kontrol maddesini uygulamak için kaynak bağlantısı ekle veya geçerli değil seç.",
      );
      return;
    }
    if (
      reason.checklistStatus === "applied" &&
      state.activeChecklist?.kind === "exit" &&
      !reason.exitPlan.trim()
    ) {
      setError(
        "Bu kontrol maddesini uygulamak için çıkış planını yaz veya geçerli değil seç.",
      );
      return;
    }
    update((s) => {
      s.reasonDraft = reason;
      return s;
    });
    router.push(`${base}/onay`);
  };
  const onConfirm = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const decisionId = await confirm();
      router.replace(`/islem/tamam/${decisionId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "İşlem tamamlanamadı.");
      setBusy(false);
    }
  };
  const reasonToShow = state.reasonDraft;
  return (
    <>
      <Header
        title="Sanal İşlem"
        eyebrow={`${ticker} · ${side === "buy" ? "Sanal alım" : "Sanal satış"}`}
      />
      <DataBadge />
      <div className="steps">
        {["Emir", "Gerekçe", "Onay ve Özet"].map((s, i) => (
          <span
            key={s}
            className={
              ["emir", "gerekce", "onay"].indexOf(step) >= i ? "current" : ""
            }
          >
            {i + 1} · {s}
          </span>
        ))}
      </div>
      {step === "emir" && (
        <form onSubmit={onOrder}>
          <h2>
            Kaç {quantityUnit(mode)} {side === "buy" ? "almak" : "satmak"}{" "}
            istiyorsun?
          </h2>
          <p className="muted mt-2 text-xs">
            {company.name} · yalnız tam {quantityUnit(mode)}
          </p>
          <div className="quantity-input">
            <button
              type="button"
              className="icon-button"
              aria-label="Adedi azalt"
              onClick={() =>
                setQuantity(String(Math.max(1, Number(quantity) - 1)))
              }
            >
              <Minus size={20} />
            </button>
            <input
              aria-label={mode === "history" ? "Hisse adedi" : "Lot adedi"}
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
            <button
              type="button"
              className="icon-button"
              aria-label="Adedi artır"
              onClick={() => setQuantity(String(Number(quantity) + 1))}
            >
              <Plus size={20} />
            </button>
          </div>
          <p className="text-center muted text-sm mb-6">
            {money(amount || 0, mode)} işlem tutarı
          </p>
          <Row
            title="Son kapanış fiyatı"
            value={money(company.quote.close, mode)}
            detail={dateLabel(company.quote.date, state.dataMode)}
          />
          <Row
            title="Kullanılabilir sanal nakit"
            value={money(state.account.cash, mode)}
          />
          <Row
            title="Eldeki pozisyon"
            value={`${number(quantityHeld(state, ticker), 0)} ${quantityUnit(mode)}`}
          />
          <Row
            title="Portföye oranı"
            value={`%${number((amount / portfolioValue(state, market)) * 100)}`}
            detail="Bu işlem tutarının toplam sanal değere oranı"
          />
          <p className="notice">
            İşlem son kullanılabilir kapanış fiyatından gerçekleşir. Komisyon ve
            vergi bu prototipte uygulanmaz.
          </p>
          <ErrorMessage>{error}</ErrorMessage>
          <Button type="submit" className="full">
            Gerekçeye devam et
          </Button>
        </form>
      )}
      {step === "gerekce" &&
        (!draft ? (
          <MissingDraft />
        ) : (
          <form onSubmit={onReason}>
            <h2>Bu kararı neden alıyorsun?</h2>
            <p className="muted text-xs mt-2">
              Sonuca dönüp baktığında kendi düşünceni hatırla.
            </p>
            {side === "sell" && (
              <div className="notice">
                <strong>Bağlı alımlar · FIFO</strong>En eski açık alımdan
                başlanır. Satılan{" "}
                {mode === "history" ? "hisselerle" : "lotlarla"} bağlı alımların
                değerlendirmesi erken açılır.
                {state.positions
                  .find((p) => p.ticker === ticker)
                  ?.lots.map((l) => (
                    <p key={l.decisionId}>
                      {dateLabel(l.date, state.dataMode)} · {l.quantity} açık{" "}
                      {quantityUnit(mode)}
                    </p>
                  ))}
              </div>
            )}
            <Field
              label={
                side === "sell" ? "Satış nedeni / gerekçe türü" : "Gerekçe türü"
              }
            >
              <select
                value={reason.reasonType}
                onChange={(e) =>
                  patchReason({ reasonType: e.target.value as ReasonType })
                }
              >
                {[
                  "Haber",
                  "Şirket verisi",
                  "Fiyat hareketi",
                  "Duyum",
                  "Diğer",
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </Field>
            <Field label="Kendi cümlenle gerekçen (zorunlu)">
              <textarea
                placeholder="Bu kararı alıyorum çünkü…"
                value={reason.reason}
                maxLength={2000}
                onChange={(e) => patchReason({ reason: e.target.value })}
              />
            </Field>
            <Field label="Kaynak bağlantısı (isteğe bağlı)">
              <input
                type="url"
                placeholder="https://…"
                value={reason.source}
                onChange={(e) => patchReason({ source: e.target.value })}
              />
            </Field>
            <Field
              label="Değerlendirme vadesi (zorunlu)"
              hint={
                mode === "fictional"
                  ? "Vade senaryonun sonunu aşarsa değerlendirme son işlem gününde açılır."
                  : undefined
              }
            >
              <select
                value={reason.horizon ?? ""}
                onChange={(e) =>
                  patchReason({ horizon: Number(e.target.value) as Horizon })
                }
              >
                <option value="" disabled>
                  Vade seç
                </option>
                <option value="7">1 hafta</option>
                <option value="30">1 ay (30 gün)</option>
                <option value="90">3 ay (90 gün)</option>
              </select>
            </Field>
            <Field
              label={`Güven düzeyin · ${reason.confidence}/5`}
              hint="1: Kararsızım · 5: Çok eminim"
            >
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={reason.confidence}
                onChange={(e) =>
                  patchReason({ confidence: Number(e.target.value) })
                }
              />
            </Field>
            <Field label="Fikrini değiştirecek durum / çıkış planı (isteğe bağlı)">
              <textarea
                placeholder="Hangi durumda kararımı yeniden ele alırım?"
                value={reason.exitPlan}
                maxLength={1000}
                onChange={(e) => patchReason({ exitPlan: e.target.value })}
              />
            </Field>
            {state.activeChecklist && (
              <div className="notice">
                <strong>Önceki dersinden kontrol maddesi</strong>
                <p>{state.activeChecklist.text}</p>
                <Field label="Bu karar için">
                  <select
                    value={reason.checklistStatus ?? ""}
                    onChange={(e) =>
                      patchReason({
                        checklistStatus: e.target.value as
                          "applied" | "skipped",
                      })
                    }
                  >
                    <option value="" disabled>
                      Seçim yap
                    </option>
                    <option value="applied">Uyguladım</option>
                    <option value="skipped">Bu karar için geçerli değil</option>
                  </select>
                </Field>
              </div>
            )}
            <ErrorMessage>{error}</ErrorMessage>
            <Button type="submit" className="full">
              Özeti kontrol et
            </Button>
          </form>
        ))}
      {step === "onay" &&
        (!draft || !reasonToShow ? (
          <MissingDraft />
        ) : (
          <>
            <h2>Kararına son bir bakış</h2>
            <Row
              title={`${ticker} · ${side === "buy" ? "Sanal alım" : "Sanal satış"}`}
              detail={`${draft.quantity} ${quantityUnit(mode)} × ${money(company.quote.close, mode)}`}
              value={money(draft.quantity * company.quote.close, mode)}
            />
            <LockedReason reason={reasonToShow.reason} locked={false} />
            <Row title="Gerekçe türü" value={reasonToShow.reasonType} />
            <Row
              title="Değerlendirme tarihi"
              value={dateLabel(
                reviewDateFor(
                  mode,
                  state.account.simulationDate,
                  reasonToShow.horizon!,
                ),
                mode,
              )}
            />
            <Row title="Güven düzeyi" value={`${reasonToShow.confidence}/5`} />
            {reasonToShow.source && <Row title="Kaynak" value="Eklendi" />}
            <p className="notice">
              <LockKeyhole size={15} className="mb-2" />
              Onayladığında gerekçen kilitlenir. Yalnız zaman damgalı not
              ekleyebilirsin.{" "}
              {side === "sell" &&
                "Bağlı alım kararların değerlendirmeye açılır; satışın kendi değerlendirmesi P1 kapsamındadır."}
            </p>
            <ErrorMessage>{error}</ErrorMessage>
            <Button className="full" disabled={busy} onClick={onConfirm}>
              {busy
                ? "Kaydediliyor…"
                : `Sanal ${side === "buy" ? "alımı" : "satışı"} onayla`}
            </Button>
            <PillLink href={`${base}/gerekce`} secondary>
              Gerekçeye dön
            </PillLink>
          </>
        ))}
      <DataNote />
    </>
  );
}
function MissingDraft() {
  return (
    <>
      <p className="notice">Önce emir ve gerekçe adımlarını tamamla.</p>
      <PillLink href="/piyasalar">Piyasalara dön</PillLink>
    </>
  );
}
export function TradeDone({ id }: { id: string }) {
  const { state } = useLab(),
    decision = state.decisions.find((d) => d.id === id);
  if (!decision) return <MissingDraft />;
  return (
    <>
      <Header title="İşlem özeti" />
      <DataBadge />
      <div className="success">
        <span className="success-icon">
          <Check size={30} />
        </span>
        <h1>Sanal işlemin kaydedildi.</h1>
        <p>
          Gerekçen kilitlendi. Bu kararını daha sonra kendi sözlerinle
          değerlendireceksin.
        </p>
      </div>
      <Row
        title={decision.ticker}
        value={decision.side === "buy" ? "Sanal alım" : "Sanal satış"}
      />
      <Row
        title="Değerlendirme tarihi"
        value={dateLabel(decision.reviewDate, state.dataMode)}
      />
      {decision.side === "sell" && (
        <p className="notice">
          Bağlı alımlar değerlendirmeye açıldı. Satış kararının kendi
          değerlendirmesi P1 kapsamındadır; satış gerekçen kaydedildi.
        </p>
      )}
      <div className="mt-7">
        <PillLink
          href={
            decision.side === "buy"
              ? `/hisse/${decision.ticker}`
              : "/portfoy?sekme=kararlar"
          }
        >
          {decision.side === "buy" ? "Hisseye dön" : "Kararlarıma git"}
        </PillLink>
      </div>
      <DataNote />
    </>
  );
}
