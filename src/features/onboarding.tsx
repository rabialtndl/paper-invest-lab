"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button, DataBadge, ErrorMessage, Field, Logo } from "@/components/ui";
import { useLab } from "@/lib/store";
import { newId } from "@/lib/engine";
import { START_MIN, START_MAX } from "@/lib/history/access";
import type { DataMode } from "@/lib/model";
import { dateLabel } from "@/lib/format";
import { FICTIONAL_START_DATE } from "@/lib/fictional-scenario";

export function OnboardingScreen() {
  const { state, update, switchMode, setStartDate } = useLab(),
    router = useRouter();
  const [step, setStep] = useState(state.user ? 3 : 1),
    [name, setName] = useState(state.user?.name ?? ""),
    [consent, setConsent] = useState(false),
    [experience, setExperience] = useState(""),
    [goal, setGoal] = useState(""),
    [start, setStart] = useState(state.account.initialDate),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const choose = (mode: DataMode) => {
    if (mode !== state.dataMode) {
      switchMode(mode);
    }
  };
  useEffect(() => {
    if (state.user?.onboardingComplete) router.replace("/");
  }, [state.user?.onboardingComplete, router]);
  const create = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Bir takma ad yaz.");
      return;
    }
    if (!consent) {
      setError("Devam etmek için prototip açıklamasını onayla.");
      return;
    }
    update((s) => {
      if (s.user) return s;
      s.user = {
        id: newId(),
        name: name.trim(),
        consentAt: new Date().toISOString(),
        consentVersion: "prototip-v1",
        onboardingComplete: false,
      };
      return s;
    });
    setError("");
    setStep(3);
  };
  const finish = async (skip = false) => {
    setBusy(true);
    setError("");
    try {
      if (state.dataMode === "history") await setStartDate(start);
      update((s) => {
        if (s.user && !s.user.onboardingComplete) {
          s.user.onboardingComplete = true;
          s.user.experience = skip ? undefined : experience || undefined;
          s.user.goal = skip ? undefined : goal || undefined;
        }
        return s;
      });
      router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Başlangıç kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  };
  if (state.user?.onboardingComplete)
    return (
      <Link href="/" className="button mt-8">
        Deneme alanına dön
      </Link>
    );
  return (
    <div className="onboarding">
      <div className="top">
        <Logo />
        <small>{step} / 3</small>
      </div>
      <div className="mt-6">
        <DataBadge />
      </div>
      {step === 1 ? (
        <>
          <h1>
            Kararını kaydet.
            <br />
            Kendinden öğren.
          </h1>
          <p>
            Önce keşfet, sanal paranla dene. Nedenini yaz; zamanı gelince dönüp
            kendi kararına bak.
          </p>
          <div className="onboarding-art">
            <div className="loop-art">
              <span>
                <b>1</b>Keşfet
              </span>
              <span>
                <b>2</b>Gerekçeni yaz
              </span>
              <span>
                <b>4</b>Öğrendiğini uygula
              </span>
              <span>
                <b>3</b>Değerlendir
              </span>
            </div>
          </div>
          <Field label="Nasıl denemek istersin?">
            <select
              value={state.dataMode}
              onChange={(e) => choose(e.target.value as DataMode)}
            >
              <option value="fictional">Kurgusal piyasa</option>
              <option value="history">Gerçek geçmiş veriyle dene</option>
            </select>
          </Field>
          <p className="text-xs muted">
            {state.dataMode === "fictional"
              ? "Tamamı kurgusal şirket ve fiyatlar; ₺100.000 sanal bakiye."
              : "ABD ders veri kopyası; canlı değil. $10.000 sanal bakiye."}{" "}
            Gerçek para kullanılmaz. Yatırım tavsiyesi değildir.
          </p>
          {state.dataMode === "fictional" && (
            <p className="notice mt-4">
              Kurgusal senaryo {dateLabel(FICTIONAL_START_DATE, "fictional")}{" "}
              tarihinden başlar. Zamanı kendin ilerletirsin. Önceki sabit
              fiyatlı denemelerin tarayıcıda korunur; bu ayrı senaryoya
              taşınmaz.
            </p>
          )}
          <div className="bottom">
            <Button className="full" onClick={() => setStep(2)}>
              Başla <ArrowRight size={17} />
            </Button>
          </div>
        </>
      ) : step === 2 ? (
        <>
          <h1>
            Sana ait bir
            <br />
            deneme alanı.
          </h1>
          <p>
            Gerçek hesap açmıyorsun. Bu cihazda saklanan yerel bir demo profili
            oluşturacağız.
          </p>
          <form onSubmit={create}>
            <Field label="Takma adın">
              <input
                value={name}
                maxLength={40}
                placeholder="Sana nasıl seslenelim?"
                autoComplete="nickname"
                onChange={(e) => setName(e.target.value)}
              />
            </Field>
            <div className="notice">
              <strong>Prototip açıklaması</strong>İşlemler sanaldır.
              Gerekçelerin ve öğrenme kayıtların yalnız bu tarayıcıda tutulur.
              Tarayıcı verilerini silersen kayıtların silinir; cihazlar arası
              eşitleme ve gerçek kimlik doğrulaması yoktur. Bu metin doğrulanmış
              bir hukuki aydınlatma metni değildir.
            </div>
            <Link href="/hakkinda" className="text-link">
              Hakkında ve veri kaynağı →
            </Link>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>Yerel demo hesabını ve prototip açıklamasını anladım.</span>
            </label>
            <ErrorMessage>{error}</ErrorMessage>
            <Button className="full" type="submit">
              Demo profilimi oluştur
            </Button>
          </form>
          <button className="text-link mt-5" onClick={() => setStep(1)}>
            Geri
          </button>
        </>
      ) : (
        <>
          <h1>
            Burada neyi
            <br />
            denemek istersin?
          </h1>
          <p>Bu iki soruyu istersen atlayabilirsin.</p>
          <Field label="Yatırım deneyimin">
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
            >
              <option value="">Seçebilirsin</option>
              <option>Hiç deneyimim yok</option>
              <option>Biraz deneyimim var</option>
              <option>Düzenli takip ediyorum</option>
            </select>
          </Field>
          <Field label="Öğrenme hedefin">
            <select value={goal} onChange={(e) => setGoal(e.target.value)}>
              <option value="">Seçebilirsin</option>
              <option>Temel kavramları anlamak</option>
              <option>Kendi kararlarımı gözlemlemek</option>
              <option>Bir düşünceyi sanal parayla denemek</option>
            </select>
          </Field>
          {state.dataMode === "history" && (
            <Field
              label="Simülasyon başlangıç tarihi"
              hint="04.01.2016–28.11.2025. Tatilse bir sonraki işlem gününe ilerler."
            >
              <input
                type="date"
                min={START_MIN}
                max={START_MAX}
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </Field>
          )}
          <ErrorMessage>{error}</ErrorMessage>
          <div className="bottom">
            <Button
              disabled={busy}
              className="full"
              onClick={() => void finish()}
            >
              Deneme alanımı aç
            </Button>
            <button
              disabled={busy}
              className="text-link block mx-auto mt-5"
              onClick={() => void finish(true)}
            >
              Soruları atla ve başla
            </button>
          </div>
        </>
      )}
    </div>
  );
}
