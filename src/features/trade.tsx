"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import {
  Button,
  Choices,
  DataBadge,
  ErrorMessage,
  Field,
  Header,
  LockedReason,
  PillLink,
  Row,
  Sheet,
} from "@/components/ui";
import { useLab } from "@/lib/store";
import {
  orderError,
  reasonError,
  quantityHeld,
  portfolioValue,
  positionValue,
  reviewDateFor,
} from "@/lib/engine";
import { money, dateLabel, number, quantityUnit } from "@/lib/format";
import type { Horizon, ReasonDraft, ReasonType, Side } from "@/lib/model";

type ReasonForm = Omit<ReasonDraft, "reasonType"> & { reasonType?: ReasonType };
export const blankReason = (): ReasonForm => ({
  reason: "",
  source: "",
  confidence: 0,
  exitPlan: "",
});
const reasonOptions: readonly (readonly [ReasonType, string])[] = [
  ["Haber", "Haber"],
  ["Şirket verisi", "Şirket verisi"],
  ["Fiyat hareketi", "Fiyat hareketi"],
  ["Duyum", "Duyum"],
  ["Diğer", "Diğer"],
];
const horizonOptions: readonly (readonly [Horizon, string])[] = [
  [7, "1 hafta"],
  [30, "1 ay"],
  [90, "3 ay"],
];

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
  const [reason, setReason] = useState<ReasonForm>(() =>
    draft && state.reasonDraft ? state.reasonDraft : blankReason(),
  );
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const patch = (value: Partial<ReasonForm>) =>
    setReason((previous) => ({ ...previous, ...value }));
  const base = `/islem/${ticker}/${side}`,
    mode = state.dataMode;
  if (!company)
    return (
      <>
        <Header title="Sanal İşlem" />
        <p>Bu hissede veri yok.</p>
        <PillLink href="/piyasalar">Piyasalara dön</PillLink>
      </>
    );
  const amount = Number(quantity) * company.quote.close;
  const total = portfolioValue(state, market);
  const share =
    total > 0
      ? Math.max(
          0,
          ((positionValue(state, market, ticker) +
            (side === "buy" ? amount : -amount)) /
            total) *
            100,
        )
      : 0;
  const onOrder = (event: React.FormEvent) => {
    event.preventDefault();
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
  const onReason = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reason.reasonType) {
      setError("Bir gerekçe türü seç.");
      return;
    }
    const complete: ReasonDraft = { ...reason, reasonType: reason.reasonType };
    const problem = reasonError(complete, Boolean(state.activeChecklist));
    if (problem) {
      setError(problem);
      return;
    }
    if (
      reason.checklistStatus === "applied" &&
      state.activeChecklist?.kind === "source" &&
      !reason.source.trim()
    ) {
      setError("Uyguladım demek için kaynak ekle.");
      return;
    }
    if (
      reason.checklistStatus === "applied" &&
      state.activeChecklist?.kind === "exit" &&
      !reason.exitPlan.trim()
    ) {
      setError("Uyguladım demek için çıkış planı ekle.");
      return;
    }
    update((s) => {
      s.reasonDraft = complete;
      return s;
    });
    router.push(`${base}/onay`);
  };
  const onConfirm = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const id = await confirm();
      router.replace(`/islem/tamam/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "İşlem tamamlanamadı.");
      setBusy(false);
    }
  };
  return (
    <>
      <Header
        title={
          step === "emir"
            ? "Emir"
            : step === "gerekce"
              ? "Gerekçe"
              : "Onay ve Özet"
        }
        eyebrow={`${ticker} · Sanal ${side === "buy" ? "alım" : "satış"}`}
      />
      <DataBadge />
      <div className="steps">
        {["Emir", "Gerekçe", "Onay"].map((label, index) => (
          <span
            key={label}
            className={
              ["emir", "gerekce", "onay"].indexOf(step) >= index
                ? "current"
                : ""
            }
          >
            {index + 1} · {label}
          </span>
        ))}
      </div>
      {step === "emir" && (
        <form onSubmit={onOrder}>
          <div className="order-amount">
            <label htmlFor="quantity">{quantityUnit(mode)}</label>
            <input
              id="quantity"
              aria-label={mode === "history" ? "Hisse adedi" : "Lot adedi"}
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
            <strong>{money(amount || 0, mode)}</strong>
          </div>
          <div className="chips quantity-chips">
            {[10, 50, 100].map((n) => (
              <button
                type="button"
                key={n}
                onClick={() => setQuantity(String(n))}
              >
                {n} {quantityUnit(mode)}
              </button>
            ))}
          </div>
          <p className="order-context">
            Nakit {money(state.account.cash, mode)} · Pozisyon %{number(share)}
          </p>
          <Sheet label="İşlem ayrıntıları">
            <Row
              title="Kapanış"
              value={money(company.quote.close, mode)}
              detail={dateLabel(company.quote.date, mode)}
            />
            <Row
              title="Eldeki"
              value={`${quantityHeld(state, ticker)} ${quantityUnit(mode)}`}
            />
            <p>
              İşlemler seçili günün kapanışından yapılır. Yalnız tam{" "}
              {quantityUnit(mode)} kullanılır.
            </p>
          </Sheet>
          <ErrorMessage>{error}</ErrorMessage>
          <div className="flow-cta">
            <Button className="full" type="submit">
              Gerekçeye devam et
            </Button>
          </div>
        </form>
      )}
      {step === "gerekce" &&
        (!draft ? (
          <MissingDraft />
        ) : (
          <form onSubmit={onReason}>
            <Choices
              label="Gerekçe türü"
              value={reason.reasonType}
              options={reasonOptions}
              onChange={(reasonType) => patch({ reasonType })}
            />
            <Field label="Gerekçen">
              <textarea
                value={reason.reason}
                placeholder="Çünkü…"
                maxLength={2000}
                onChange={(e) => patch({ reason: e.target.value })}
              />
            </Field>
            <Choices
              label="Vade"
              value={reason.horizon}
              options={horizonOptions}
              onChange={(horizon) => patch({ horizon })}
            />
            <details className="optional-field">
              <summary>+ Kaynak ekle</summary>
              <Field label="Kaynak bağlantısı">
                <input
                  type="text"
                  inputMode="url"
                  placeholder="https://…"
                  value={reason.source}
                  onChange={(e) => patch({ source: e.target.value })}
                />
              </Field>
            </details>
            <details className="optional-field">
              <summary>+ Çıkış planı ekle</summary>
              <Field label="Fikrini değiştirecek koşul">
                <textarea
                  value={reason.exitPlan}
                  maxLength={1000}
                  onChange={(e) => patch({ exitPlan: e.target.value })}
                />
              </Field>
            </details>
            <fieldset className="choice-field">
              <legend>Güvenin</legend>
              <div
                className="confidence-dots"
                role="group"
                aria-label="Güven düzeyi"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    aria-label={`${n} / 5`}
                    aria-pressed={reason.confidence === n}
                    className={n <= reason.confidence ? "filled" : ""}
                    onClick={() => patch({ confidence: n })}
                  >
                    <span />
                  </button>
                ))}
              </div>
            </fieldset>
            {state.activeChecklist && (
              <div className="carried-rule">
                <p>{state.activeChecklist.text}</p>
                <Choices
                  label="Kontrol madden"
                  value={reason.checklistStatus}
                  options={
                    [
                      ["applied", "Uyguladım"],
                      ["skipped", "Geçerli değil"],
                    ] as const
                  }
                  onChange={(checklistStatus) => patch({ checklistStatus })}
                />
              </div>
            )}
            {side === "sell" && (
              <Sheet label="Bağlı alımlar">
                <p>
                  En eski açık alımdan başlanır (FIFO). Bağlı alımlar
                  değerlendirmeye açılır; satışın kendi değerlendirmesi bu
                  prototipte yoktur.
                </p>
              </Sheet>
            )}
            <ErrorMessage>{error}</ErrorMessage>
            <Button className="full" type="submit">
              Özeti kontrol et
            </Button>
          </form>
        ))}
      {step === "onay" &&
        (!draft || !state.reasonDraft ? (
          <MissingDraft />
        ) : (
          <>
            <Row
              title={ticker}
              detail={`${draft.quantity} ${quantityUnit(mode)} × ${money(company.quote.close, mode)}`}
              value={money(draft.quantity * company.quote.close, mode)}
            />
            <LockedReason reason={state.reasonDraft.reason} locked={false} />
            <Row
              title="Değerlendirme"
              value={dateLabel(
                reviewDateFor(
                  mode,
                  state.account.simulationDate,
                  state.reasonDraft.horizon!,
                ),
                mode,
              )}
            />
            <Sheet label="Ayrıntılar">
              <Row title="Gerekçe türü" value={state.reasonDraft.reasonType} />
              <Row title="Güven" value={`${state.reasonDraft.confidence}/5`} />
              <Row
                title="Kaynak"
                value={state.reasonDraft.source || "Eklenmedi"}
              />
              <Row
                title="Çıkış planı"
                value={state.reasonDraft.exitPlan || "Eklenmedi"}
              />
            </Sheet>
            <p className="confirmation-note">
              Onaydan sonra gerekçen kilitlenir; yalnız tarihli not eklenir.
            </p>
            <p className="muted text-xs">Yatırım tavsiyesi değildir.</p>
            <ErrorMessage>{error}</ErrorMessage>
            <div className="flow-cta">
              <Button className="full" disabled={busy} onClick={onConfirm}>
                {busy
                  ? "Kaydediliyor…"
                  : `Sanal ${side === "buy" ? "alımı" : "satışı"} onayla`}
              </Button>
              <PillLink href={`${base}/gerekce`} secondary>
                Gerekçeye dön
              </PillLink>
            </div>
          </>
        ))}
    </>
  );
}
function MissingDraft() {
  return (
    <>
      <p className="notice">Önce emir ve gerekçeyi tamamla.</p>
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
        <p>Gerekçen kilitli.</p>
      </div>
      <Row
        title={decision.ticker}
        value={decision.side === "buy" ? "Sanal alım" : "Sanal satış"}
      />
      <Row
        title="Değerlendirme"
        value={dateLabel(decision.reviewDate, state.dataMode)}
      />
      {decision.side === "sell" && (
        <p className="notice">
          Bağlı alımlar değerlendirmeye açıldı. Satışın kendi değerlendirmesi bu
          prototipte yoktur.
        </p>
      )}
      <PillLink
        href={
          decision.side === "buy"
            ? `/hisse/${decision.ticker}`
            : "/portfoy?sekme=kararlar"
        }
      >
        {decision.side === "buy" ? "Hisseye dön" : "Kararlarıma git"}
      </PillLink>
    </>
  );
}
