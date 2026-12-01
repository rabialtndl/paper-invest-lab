"use client";
import { useState } from "react";
import { Clock3 } from "lucide-react";
import { useLab } from "@/lib/store";
import { addDays, addMonth, isReady } from "@/lib/engine";
import { dateLabel } from "@/lib/format";
import { ErrorMessage } from "./ui";

export function TimeControls() {
  const { state, advanceTime } = useLab(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  if (state.dataMode === "fictional" && process.env.NODE_ENV === "production")
    return null;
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
    <div className="timeline-controls">
      <p className="flex items-center gap-2">
        <Clock3 size={13} />
        {state.dataMode === "fictional"
          ? "Geliştirici aracı · kurgusal zamanı ilerlet"
          : "Simülasyon tarihi"}{" "}
        · {dateLabel(state.account.simulationDate)}
      </p>
      <div className="chips">
        {[
          ["day", "+1 gün"],
          ["week", "+1 hafta"],
          ["month", "+1 ay"],
          ["review", "Sıradaki değerlendirmeye git"],
        ].map(([kind, label]) => (
          <button key={kind} disabled={busy} onClick={() => void advance(kind)}>
            {label}
          </button>
        ))}
      </div>
      {state.dataMode === "history" && (
        <p className="mt-3">
          Tatil günleri bir sonraki işlem gününe ilerler. Veri sonu: 27 Kasım
          2026.
        </p>
      )}
      <ErrorMessage>{error}</ErrorMessage>
    </div>
  );
}
