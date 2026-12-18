"use client";
import Link from "next/link";
import { useMemo } from "react";
import { useLab } from "@/lib/store";
import { useExperiments } from "@/lib/backtest/client-store";
import { updateLearning, useLearning } from "@/lib/learning/client-store";
import { dismissRecommendation, legacyCompleted } from "@/lib/learning/progress";
import {
  recommendations,
  type Recommendation,
} from "@/lib/explain/recommendations";
import type { ExperimentLedger } from "@/lib/backtest/model";

export const RULE_LABEL = "Kurallı öneri · AI değil";

/** Kullanıcının kayıtlarından kurallı öneriler; işlemleri veya testleri engellemez. */
export function useRecommendations({
  perTopic = true,
  ledger: only,
}: { perTopic?: boolean; ledger?: ExperimentLedger } = {}) {
  const { state, market } = useLab();
  const { ledger } = useExperiments();
  const { store, legacy } = useLearning();
  return useMemo(
    () =>
      recommendations(
        {
          state,
          market,
          ledger: only ?? ledger,
          learning: {
            store,
            legacy: new Set([...legacy, ...legacyCompleted([state])]),
          },
        },
        { perTopic },
      ),
    [state, market, ledger, only, store, legacy, perTopic],
  );
}

export function RecommendationRow({
  rec,
  dismissable = true,
}: {
  rec: Recommendation;
  dismissable?: boolean;
}) {
  return (
    <div className="rec" data-rule={rec.rule}>
      <Link
        className="rec-main"
        href={
          `/ogren/${rec.topicId}` +
          (rec.area === "decision"
            ? `?karar=${encodeURIComponent(rec.from.href.replace("/karar/", ""))}`
            : "")
        }
      >
        <strong>{rec.topicTitle}</strong>
        <small>{rec.reason}</small>
        {rec.repeat && <small className="rec-repeat">{rec.repeat}</small>}
      </Link>
      <details className="rec-why">
        <summary>Neden bu öneri?</summary>
        <dl>
          {rec.evidence.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p>
          Kayıt: <Link href={rec.from.href}>{rec.from.label}</Link> · Kural:{" "}
          {rec.rule}
        </p>
        <small className="source-label">{RULE_LABEL}</small>
      </details>
      <div className="rec-actions">
        {rec.demo && <small className="demo-label">Demo kaydı</small>}
        {dismissable && (
          <button
            type="button"
            className="text-link"
            onClick={() => updateLearning((s) => dismissRecommendation(s, rec.id))}
          >
            Şimdilik gizle
          </button>
        )}
      </div>
    </div>
  );
}
