"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  confirmTrade,
  decodeStored,
  emptyState,
  storageKey,
  syncFictionalDate,
} from "./engine";
import { fictionalSnapshot } from "./fictional";
import { END_DATE, forwardTarget, validateStartDate } from "./history/access";
import type { DataMode, LabState, MarketSnapshot } from "./model";

interface ContextValue {
  state: LabState;
  market: MarketSnapshot;
  ready: boolean;
  loading: boolean;
  editingBlocked: boolean;
  error: string;
  update: (fn: (state: LabState) => LabState) => void;
  switchMode: (mode: DataMode) => void;
  confirm: () => Promise<string>;
  advanceTime: (target: string) => Promise<void>;
  setStartDate: (date: string) => Promise<void>;
}
const StoreContext = createContext<ContextValue | null>(null);
async function fetchSnapshot(
  state: LabState,
  date = state.account.simulationDate,
  start = false,
  signal?: AbortSignal,
): Promise<MarketSnapshot> {
  if (state.dataMode === "fictional") return fictionalSnapshot(date);
  const references = [...new Set(state.trades.map((t) => t.dataDate))].join(
    ",",
  );
  const response = await fetch(
    `/api/history?date=${date}&start=${start ? "1" : "0"}&references=${encodeURIComponent(references)}`,
    { signal },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Geçmiş veri okunamadı.");
  return data;
}
export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LabState>(() => emptyState("fictional"));
  const [ready, setReady] = useState(false),
    [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  const [market, setMarket] = useState<MarketSnapshot>(() =>
    fictionalSnapshot(new Date().toISOString().slice(0, 10)),
  );
  const [writable, setWritable] = useState(false),
    [editingBlocked, setEditingBlocked] = useState(false);
  // This ref is changed only in events/async callbacks, never while rendering.
  // It makes confirmation atomic even if navigation happens during its request.
  const current = useRef(state),
    epoch = useRef(0);
  const replace = useCallback((next: LabState) => {
    // Fictional quotes are synchronous. Publish the matching date and market
    // together so clock rollover never unmounts a form holding unsaved text.
    if (next.dataMode === "fictional") {
      setMarket(fictionalSnapshot(next.account.simulationDate));
      setLoading(false);
    }
    current.current = next;
    setState(next);
  }, []);
  const load = useCallback(
    (mode: DataMode) => {
      epoch.current++;
      try {
        const raw = localStorage.getItem(storageKey(mode));
        replace(
          syncFictionalDate(raw ? decodeStored(raw, mode) : emptyState(mode)),
        );
        setWritable(true);
        setError("");
        localStorage.setItem("paper-invest-lab:mode", mode);
      } catch {
        setWritable(false);
        setError(
          "Tarayıcı kaydı okunamadı. Verilerini korumak için kayıt değiştirilmedi. Başka bir mod seçebilir veya tarayıcı depolama ayarlarını kontrol edebilirsin.",
        );
      }
    },
    [replace],
  );
  useEffect(() => {
    // Hold a single origin-wide editor lock. A stale second tab must never
    // write its full snapshot over trades saved by the first tab.
    let active = true;
    let release: (() => void) | undefined;
    const initialize = () => {
      try {
        load(
          localStorage.getItem("paper-invest-lab:mode") === "history"
            ? "history"
            : "fictional",
        );
      } catch {
        setWritable(false);
        setError("Tarayıcı depolamasına erişilemiyor.");
      }
      setReady(true);
    };
    const block = (message: string) => {
      setWritable(false);
      setEditingBlocked(true);
      setError(message);
      setReady(true);
    };
    queueMicrotask(() => {
      if (!active) return;
      if (!navigator.locks) {
        block(
          "Güvenli sekme sahipliği için güncel bir tarayıcı ve HTTPS veya localhost adresi gerekiyor. Bu sekmede kayıt değiştirilmiyor.",
        );
        return;
      }
      void navigator.locks
        .request(
          "paper-invest-lab:editor",
          { ifAvailable: true },
          async (lock) => {
            if (!active) return;
            if (!lock) {
              block(
                "Deneme alanın başka bir sekmede açık. Kayıt kaybını önlemek için bu sekmede düzenleme kapalı. Diğer sekmeyi kapatıp burayı yenileyebilirsin.",
              );
              return;
            }
            initialize();
            await new Promise<void>((resolve) => {
              release = resolve;
            });
          },
        )
        .catch(() => {
          if (active)
            block(
              "Sekme sahipliği alınamadı. Bu sekmede kayıt değiştirilmiyor; sayfayı yenileyebilirsin.",
            );
        });
    });
    return () => {
      active = false;
      release?.();
    };
  }, [load]);
  useEffect(() => {
    if (!ready || !writable) return;
    const tick = () => {
      const next = syncFictionalDate(current.current);
      if (next !== current.current) replace(next);
    };
    const timer = window.setInterval(tick, 60000);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", tick);
    };
  }, [ready, writable, replace]);
  useEffect(() => {
    if (!ready || !writable) return;
    try {
      localStorage.setItem(storageKey(state.dataMode), JSON.stringify(state));
    } catch {
      queueMicrotask(() =>
        setError(
          "Tarayıcıya kayıt yapılamadı. Bu oturumun değişiklikleri sayfa kapanınca kaybolabilir.",
        ),
      );
    }
  }, [state, ready, writable]);
  const references = state.trades.map((t) => t.dataDate).join(",");
  useEffect(() => {
    if (!ready || state.dataMode === "fictional") return;
    const abort = new AbortController(),
      before = current.current;
    queueMicrotask(() => {
      if (!abort.signal.aborted) setLoading(true);
    });
    void fetchSnapshot(before, undefined, false, abort.signal)
      .then((data) => {
        if (abort.signal.aborted) return;
        setMarket(data);
        setLoading(false);
        if (data.asOf !== current.current.account.simulationDate)
          replace({
            ...current.current,
            account: { ...current.current.account, simulationDate: data.asOf },
          });
      })
      .catch((e) => {
        if (!abort.signal.aborted) {
          setLoading(false);
          setError(e instanceof Error ? e.message : "Veri okunamadı.");
        }
      });
    return () => abort.abort();
  }, [
    ready,
    state.dataMode,
    state.account.simulationDate,
    references,
    replace,
  ]);
  const update = useCallback(
    (fn: (state: LabState) => LabState) => {
      if (writable) replace(fn(structuredClone(current.current)));
    },
    [writable, replace],
  );
  const confirm = async () => {
    if (!writable)
      throw new Error("Tarayıcı kaydı korunuyor; işlem kaydedilemiyor.");
    const before = current.current,
      requestEpoch = epoch.current;
    const data = await fetchSnapshot(before);
    const latest = current.current;
    if (
      epoch.current !== requestEpoch ||
      latest.account.simulationDate !== before.account.simulationDate ||
      JSON.stringify([latest.orderDraft, latest.reasonDraft]) !==
        JSON.stringify([before.orderDraft, before.reasonDraft])
    )
      throw new Error(
        "İşlem bağlamı değişti. Emir adımından tekrar kontrol et.",
      );
    const result = confirmTrade(latest, data);
    setMarket(data);
    replace(result.state);
    return result.decisionId;
  };
  const advanceTime = async (target: string) => {
    const before = current.current,
      requestEpoch = ++epoch.current;
    target = forwardTarget(
      before.account.simulationDate,
      target,
      before.dataMode === "history" ? END_DATE : undefined,
    );
    const data = await fetchSnapshot(before, target);
    if (epoch.current !== requestEpoch) return;
    if (data.asOf <= current.current.account.simulationDate)
      throw new Error("Zaman yalnız ileri alınabilir.");
    setMarket(data);
    update((s) => {
      s.account.simulationDate = data.asOf;
      return s;
    });
  };
  const setStartDate = async (date: string) => {
    validateStartDate(date);
    const before = current.current,
      requestEpoch = ++epoch.current;
    if (
      before.dataMode !== "history" ||
      before.trades.length ||
      before.user?.onboardingComplete
    )
      throw new Error(
        "Başlamış hesabın tarihi değiştirilemez; zamanı yalnız ileri alabilirsin.",
      );
    const data = await fetchSnapshot(before, date, true);
    if (epoch.current !== requestEpoch)
      throw new Error("Veri modu değişti; başlangıcı yeniden seç.");
    setMarket(data);
    update((s) => {
      s.account.simulationDate = data.asOf;
      s.account.initialDate = data.asOf;
      return s;
    });
  };
  return (
    <StoreContext.Provider
      value={{
        state,
        market,
        ready,
        loading,
        editingBlocked,
        error,
        update,
        switchMode: load,
        confirm,
        advanceTime,
        setStartDate,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
export function useLab() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("StoreProvider eksik");
  return value;
}
