"use client";
import { useEffect, useRef, useState } from "react";
import { Button, ErrorMessage, Section } from "@/components/ui";
import { useLab } from "@/lib/store";
import { labAPI } from "@/lib/backtest/api";
import { buildLabDemo } from "@/lib/backtest/demo";
import { EMPTY_LEDGER } from "@/lib/backtest/experiments";
import { STORAGE_KEY } from "@/lib/backtest/model";
import { replaceExperiments } from "@/lib/backtest/client-store";

export function DemoControls({ lab = false }: { lab?: boolean }) {
  const { state, replaceWorkspace } = useLab();
  const [pending, setPending] = useState<"demo" | "reset" | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const title = lab
    ? "Strateji Laboratuvarı"
    : state.dataMode === "fictional"
      ? "Kurgusal çalışma alanı"
      : "Geçmiş veri çalışma alanı";
  const run = async () => {
    if (!pending) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (lab) {
        const raw = localStorage.getItem(STORAGE_KEY);
        const next =
          pending === "demo"
            ? await buildLabDemo(labAPI, state.dataMode)
            : EMPTY_LEDGER;
        if (!mounted.current) return;
        replaceExperiments(next, raw, true);
      } else await replaceWorkspace(pending === "demo", true);
      if (mounted.current) {
        setMessage(
          pending === "demo"
            ? "Demo kaydı yüklendi."
            : "Çalışma alanı sıfırlandı.",
        );
        setPending(null);
      }
    } catch (e) {
      if (mounted.current)
        setError(
          e instanceof Error
            ? e.message
            : "İşlem tamamlanamadı; mevcut kayıtlar korundu.",
        );
    } finally {
      if (mounted.current) setBusy(false);
    }
  };
  return (
    <Section title={title}>
      <div className="demo-controls">
        <Button
          secondary
          disabled={busy}
          onClick={() => {
            setPending("demo");
            setMessage("");
          }}
        >
          Demo kaydını yükle
        </Button>
        <Button
          secondary
          disabled={busy}
          onClick={() => {
            setPending("reset");
            setMessage("");
          }}
        >
          Bu çalışma alanını sıfırla
        </Button>
      </div>
      {pending && (
        <div
          className="notice"
          role="alertdialog"
          aria-label={title + " onayı"}
          aria-describedby={"demo-warning-" + (lab ? "lab" : state.dataMode)}
        >
          <p id={"demo-warning-" + (lab ? "lab" : state.dataMode)}>
            {title} önce sıfırlanacak. Mevcut kayıtların silinecek
            {pending === "demo" ? " ve yerlerine demo kaydı yüklenecek" : ""}.
            Diğer çalışma alanları değişmeyecek.
          </p>
          <div className="demo-controls">
            <Button disabled={busy} onClick={() => void run()}>
              {busy
                ? "Hazırlanıyor…"
                : pending === "demo"
                  ? "Sıfırla ve demo yükle"
                  : "Sıfırlamayı onayla"}
            </Button>
            <Button secondary disabled={busy} onClick={() => setPending(null)}>
              Vazgeç
            </Button>
          </div>
        </div>
      )}
      <ErrorMessage>{error}</ErrorMessage>
      {message && (
        <p role="status" className="muted text-sm mt-3">
          {message}
        </p>
      )}
    </Section>
  );
}
