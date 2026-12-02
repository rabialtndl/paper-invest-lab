import {
  confirmTrade,
  decodeStored,
  emptyState,
  forwardSimulationDate,
} from "./engine";
import { createProfile, finishProfile } from "./profile-actions";
import { fictionalSessions } from "./fictional-scenario";
import { completeLesson, openLesson, saveChecklist } from "./learning-actions";
import type { DataMode, LabState, MarketSnapshot } from "./model";

type Snapshot = (state: LabState, date: string) => Promise<MarketSnapshot>;
export function validateWorkspace(s: LabState) {
  const next = decodeStored(JSON.stringify(s), s.dataMode);
  if (
    [...next.trades, ...next.decisions, ...next.lessonProgress].some(
      (r) => Boolean(r.demo) !== Boolean(next.demo),
    )
  )
    throw new Error(
      "Demo ve kişisel kayıtlar aynı çalışma alanında bulunamaz.",
    );
  return next;
}
export function replaceWorkspace(
  current: LabState,
  next: LabState,
  confirmed: boolean,
) {
  if (!confirmed)
    throw new Error("Çalışma alanını sıfırlamak için onay gerekli.");
  if (current.dataMode !== next.dataMode)
    throw new Error("Çalışma alanları karıştırılamaz.");
  return validateWorkspace(next); // Replacement, NEVER a merge with current records.
}
/** Replays available actions with real as-of snapshots and the ordinary trade validator. */
export async function buildDemo(
  mode: DataMode,
  snapshot: Snapshot,
  now = Date.now(),
): Promise<LabState> {
  let s = emptyState(mode, mode === "history" ? "2022-01-03" : undefined);
  s = finishProfile(
    createProfile(s, "Sunum", true, new Date(now - 61_000).toISOString()),
  );
  s.welcomeDismissed = true;
  s.demo = true;
  let tick = 0;
  const at = () => new Date(now - 60_000 + tick++ * 1000).toISOString();
  const advance = async (date: string) => {
    const target = forwardSimulationDate(s, date);
    const data = await snapshot(s, target);
    s.account.simulationDate = data.asOf;
  };
  const buy = async (
    ticker: string,
    source: string,
    exitPlan: string,
    horizon: 7 | 30 | 90,
  ) => {
    const market = await snapshot(s, s.account.simulationDate);
    const quote = market.companies.find((c) => c.ticker === ticker)!.quote;
    s.orderDraft = {
      ticker,
      side: "buy",
      quantity: mode === "fictional" ? 10 : 2,
      price: quote.close,
      dataDate: quote.date,
    };
    s.reasonDraft = {
      reasonType: "Haber",
      reason: source
        ? "Kaynağı kontrol ettim; varsayımımı değerlendirme tarihinde yeniden inceleyeceğim."
        : "Haberdeki büyümenin sürmesini bekliyorum; henüz kaynağı doğrulamadım.",
      source,
      exitPlan,
      horizon,
      confidence: 3,
      ...(s.activeChecklist ? { checklistStatus: "applied" as const } : {}),
    };
    const result = confirmTrade(s, market, at());
    s = result.state;
    return result.decisionId;
  };
  const teaching = await buy(
    mode === "fictional" ? "ANDMK" : "AAPL",
    "",
    "",
    7,
  );
  if (mode === "fictional") {
    await buy(
      "KRDEN",
      "https://github.com/rabialtndl/paper-invest-lab/blob/main/src/lib/fictional-scenario.json",
      "Finansman maliyetleri artarsa gerekçemi yeniden incele.",
      7,
    );
    await advance(fictionalSessions()[15]);
    s = openLesson(s, "kaynak", teaching, at());
    s = completeLesson(s, "kaynak", at());
    s = saveChecklist(s, "kaynak", teaching, at());
    await advance(fictionalSessions()[29]);
    await buy(
      "BGZSW",
      "https://github.com/rabialtndl/paper-invest-lab/blob/main/src/lib/fictional-scenario.json",
      "Proje takvimi değişirse gerekçemi yeniden incele.",
      30,
    );
    await advance(fictionalSessions()[30]);
  } else {
    await advance("2022-01-24");
    await buy(
      "MSFT",
      "https://www.microsoft.com/en-us/Investor/",
      "Sonraki açıklanan sonuçlarda varsayımımı yeniden incele.",
      30,
    );
    await advance("2022-01-25");
  }
  return validateWorkspace(s);
}
