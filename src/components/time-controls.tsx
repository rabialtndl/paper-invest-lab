"use client";
import { useState } from "react";
import { useLab } from "@/lib/store";
import { addDays, addMonth, isReady } from "@/lib/engine";
import { dateLabel } from "@/lib/format";
import { ErrorMessage, Sheet } from "./ui";
import { END_DATE } from "@/lib/history/access";
import {
  FICTIONAL_END_DATE,
  fictionalSessions,
} from "@/lib/fictional-scenario";

export function TimeControls() {
  const { state, advanceTime } = useLab(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const fictional = state.dataMode === "fictional";
  const endDate = fictional ? FICTIONAL_END_DATE : END_DATE;
  const ended = state.account.simulationDate >= endDate;
  const advance = async (kind: string) => {
    let date = state.account.simulationDate;
    if (kind === "day") date = addDays(date, 1);
    if (kind === "week") date = addDays(date, 7);
    if (kind === "month") date = addMonth(date);
    if (kind === "review") {
      const next = state.decisions
        .filter((d) => d.side === "buy" && !isReady(state, d))
        .map((d) => d.reviewDate)
        .sort()[0];
      if (!next) {
        setError("Bekleyen bir alım değerlendirmesi yok.");
        return;
      }
      date = next;
    }
    setBusy(true);
    setError("");
    try {
      await advanceTime(date);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Zaman ilerletilemedi.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="time-bar">
      <Sheet
        heading="Zamanı ilerlet"
        label={
          fictional
            ? `Gün ${fictionalSessions().indexOf(state.account.simulationDate)} / 180 · İlerlet ›`
            : `${new Date(`${state.account.simulationDate}T12:00:00Z`).toLocaleDateString("tr-TR", { timeZone: "UTC" })} · İlerlet ›`
        }
      >
        <p>{dateLabel(state.account.simulationDate, state.dataMode)}</p>
        <div className="chips">
          {[
            ["day", "+1 gün"],
            ["week", "+1 hafta"],
            ["month", "+1 ay"],
            ["review", "Sıradaki değerlendirmeye git"],
          ].map(([kind, label]) => (
            <button
              key={kind}
              disabled={busy || ended}
              onClick={() => void advance(kind)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-3">
          {fictional
            ? "Kurgusal senaryo. Hafta sonları bir sonraki senaryo gününe ilerler."
            : "Tatil günleri bir sonraki işlem gününe ilerler."}{" "}
          {fictional ? "Senaryo sonu" : "Veri sonu"}:{" "}
          {dateLabel(endDate, state.dataMode)}.
        </p>
        {ended && (
          <p className="notice">
            {fictional ? "Senaryonun" : "Veri kopyasının"} sonuna ulaştın.
            Mevcut kararlarını değerlendirebilirsin.
          </p>
        )}
        <ErrorMessage>{error}</ErrorMessage>
      </Sheet>
    </div>
  );
}
