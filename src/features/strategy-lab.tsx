"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Button,
  ErrorMessage,
  Field,
  Header,
  PillLink,
  Row,
  Section,
} from "@/components/ui";
import { useLab } from "@/lib/store";
import {
  addLocked,
  appendNote,
  attachResult,
} from "@/lib/backtest/experiments";
import { updateExperiments, useExperiments } from "@/lib/backtest/client-store";
import {
  configuration,
  EXAMPLE,
  recordVariation,
  SECTORS,
  SIGNALS,
  type LabMetadata,
  type LockedExperiment,
  type LockedRule,
  type Metrics,
  type PeriodResult,
  type Rule,
} from "@/lib/backtest/model";
import { resultsCSV } from "@/lib/backtest/export";
import { percent } from "@/lib/format";

const fmt = (n: number | null, ratio = true) =>
  n === null
    ? "Veri yok"
    : ratio
      ? percent(n * 100, { signed: false, minimumFractionDigits: 2 })
      : new Intl.NumberFormat("tr-TR", {
          style: "decimal",
          maximumFractionDigits: 2,
          minimumFractionDigits: 2,
        })
          .format(n)
          .replaceAll("-", "−");
const ruleName = (r: Rule) =>
  r.signals.map((s) => SIGNALS.find((x) => x.id === s)!.title).join(" + ");
function RuleSummary({ rule }: { rule: Rule }) {
  return (
    <dl className="lab-rule-summary">
      <div>
        <dt>Sinyaller</dt>
        <dd>{ruleName(rule)}</dd>
      </div>
      <div>
        <dt>Evren</dt>
        <dd>{SECTORS[rule.sector] ?? "Tüm evren · 503 hisse"}</dd>
      </div>
      <div>
        <dt>Uygulama</dt>
        <dd>
          {rule.topN} hisse · eşit ağırlık ·{" "}
          {rule.rebalance === "monthly" ? "aylık" : "üç aylık"}
        </dd>
      </div>
      <div>
        <dt>Maliyet</dt>
        <dd>Her alış ve satış yönünde {rule.costBps} baz puan</dd>
      </div>
    </dl>
  );
}
async function api<T>(body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(
      "/api/strategy-lab",
      body
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ dataMode: "history", ...(body as object) }),
          }
        : { cache: "no-store" },
    );
  } catch {
    throw new Error(
      "Bağlantı kurulamadı. Kaydını koruyarak yeniden deneyebilirsin.",
    );
  }
  let value;
  try {
    value = await response.json();
  } catch {
    throw new Error("Laboratuvar yanıtı okunamadı. Yeniden dene.");
  }
  if (!response.ok) throw new Error(value.error ?? "İşlem tamamlanamadı.");
  return value as T;
}
const explainError = (e: unknown) =>
  e instanceof DOMException
    ? "Tarayıcı kaydı yazılamadı. Önceki kayıtların korundu."
    : e instanceof Error
      ? e.message
      : "İşlem tamamlanamadı.";

function EquityCurve({
  result,
  gross,
}: {
  result: PeriodResult;
  gross: boolean;
}) {
  const paths = (
    [
      ["strategy", "strategyGross", "Kural", "#4b57e8", ""],
      ["spy", "spyGross", "SPY", "#6b7178", "5 4"],
      ["equalWeight", "equalWeightGross", "Eşit ağırlık", "#111315", "2 3"],
    ] as const
  ).map(([net, brut, label, color, dash]) => {
    let wealth = 1;
    const values = [
      1,
      ...result.months.map((m) => (wealth *= 1 + m[gross ? brut : net])),
    ];
    return { label, color, dash, values };
  });
  const values = paths.flatMap((p) => p.values),
    min = Math.min(...values) * 0.95,
    max = Math.max(...values) * 1.05;
  const y = (v: number) => 168 - ((v - min) / (max - min || 1)) * 148;
  return (
    <figure className="lab-chart">
      <svg
        viewBox="0 0 350 190"
        role="img"
        aria-label={`${result.start} – ${result.end} birikimli getiri: kural, SPY ve eşit ağırlık. Başlangıç 1 birim.`}
      >
        <line x1="0" x2="350" y1={y(1)} y2={y(1)} stroke="#eeeff1" />
        {paths.map((p) => (
          <polyline
            key={p.label}
            fill="none"
            stroke={p.color}
            strokeWidth="2"
            strokeDasharray={p.dash}
            points={p.values
              .map((v, i) => `${(i / (p.values.length - 1)) * 350},${y(v)}`)
              .join(" ")}
          />
        ))}
      </svg>
      <figcaption>
        <span>{result.start}</span>
        <span>{result.end}</span>
      </figcaption>
      <div className="lab-legend">
        {paths.map((p) => (
          <span key={p.label}>
            <i style={{ background: p.color }} />
            {p.label} <strong>{fmt(p.values.at(-1)!, false)}×</strong>
          </span>
        ))}
      </div>
    </figure>
  );
}
const METRICS: {
  key: keyof Metrics;
  title: string;
  explanation: string;
  ratio?: boolean;
}[] = [
  {
    key: "cagr",
    title: "Yıllık bileşik getiri (CAGR)",
    explanation: "Birikimin aynı hızla büyüseydi yıllık getiri oranı.",
  },
  {
    key: "volatility",
    title: "Yıllık oynaklık",
    explanation:
      "Aylık getirilerin yıllığa çevrilmiş dalgalanması; riskin tek ölçüsü değildir.",
  },
  {
    key: "sharpe",
    title: "Sharpe",
    explanation:
      "Gerçek T-bill getirisi üzerindeki getirinin dalgalanmaya oranı.",
    ratio: false,
  },
  {
    key: "maxDrawdown",
    title: "Maksimum düşüş",
    explanation: "Birikimin önceki zirvesinden gördüğü en büyük kayıp.",
  },
  {
    key: "annualTurnover",
    title: "Yıllık devir oranı",
    explanation:
      "Alış ve satış ağırlık değişimlerinin yıllık toplamı; iki yön birlikte.",
  },
  {
    key: "costDrag",
    title: "Toplam maliyet kaybı",
    explanation: "Brüt ve net son birikim farkı; başlangıç tutarının yüzdesi.",
  },
];
export function BiasPanel({
  variations,
  locks,
  exploration,
  test,
}: {
  variations: number;
  locks: number;
  exploration: PeriodResult;
  test?: PeriodResult;
}) {
  return (
    <section className="lab-bias" aria-label="Yanlılıklar ve sınırlar">
      <p className="eyebrow">SONUCU OKURKEN</p>
      <h2>Bu test neyi söylemez?</h2>
      <h3>Bugünkü evrene geçmişten bakıyoruz</h3>
      <p>
        Evren bugünkü S&P 500 üyelerinden oluşur; geçmişte çıkan veya batan
        şirketler tam temsil edilmez. Ders verisindeki ölçüme göre sonuçlar
        yılda yaklaşık <strong>7 yüzde puan</strong> şişebilir: yaklaşık 5,9
        puan üyelik ileri bakışı, 1,1 puan batan şirketler. Bunlar bağlamdır; bu
        sonuçtan çıkarılacak kesin düzeltmeler değildir.
      </p>
      <h3>Çok deneme, aşırı uyum riski</h3>
      <p>
        Denediğin varyasyon: {variations}. Kilitlediğin kural sayısı: {locks}.
        Çok sayıda kilitli kuralı test etmek, test dönemini de bir arama alanına
        dönüştürür. Hiçbir sonuç sıralanmaz.
      </p>
      <p>
        {test
          ? `Keşiften teste yıllık bileşik getiri farkı: ${fmt((test.strategy.cagr - exploration.strategy.cagr) * 100, false)} yüzde puan. Dönemlerin uzunlukları ve piyasa koşulları farklıdır.`
          : "Keşif–test farkı, yalnız kural kilitlendikten sonra görünür."}
      </p>
      <h3>Maliyetleri saklamıyoruz</h3>
      <p>
        Grafik ve tabloda maliyetli/maliyetsiz görünümü değiştir. Alış+satış
        devir oranı × baz puan / 10.000 her dengelemede düşülür; eşit ağırlık da
        aynı takvim ve maliyeti kullanır.
      </p>
      <h3>Bilgiyi açıklanmadan kullanmıyoruz</h3>
      <p>
        Finansallar açıklanma ayı hariç, sonraki sinyal ayından itibaren
        kullanılabilir; t ayı sinyali t+1 ayının getirisini taşır.
      </p>
      <h3>Veri kapsamı</h3>
      <p>
        512 fiyat serisinden evren listesinde bulunan 503 hisse kullanılır.
        Kazanç verimi veri kalitesi nedeniyle çıkarıldı. Temel finansallar
        2009’dan itibaren var; eksik aylar T-bill ile doldurulmaz.
      </p>
      <p>
        2026-11, 27 Kasım’a kadar kısmi aydır; tam ay gibi yıllıklaştırma
        yaklaşık sonuç verir. Son ayın hisse seçimleri, güncel/gelecek seçimler
        ve hisse isimli taşıma dökümü gösterilmez veya CSV/API ile verilmez.
        Vergi, piyasa etkisi ve gün içi işlem modellenmez.
      </p>
      <p>
        Yerel kayıtlar ve kilit normal akışı korur; kimlik doğrulamalı, hileye
        kapalı bir deney sistemi değildir. Yatırım tavsiyesi değildir.
      </p>
    </section>
  );
}

function Results({
  rule,
  exploration,
  experiment,
  variations,
  locks,
  onLock,
  onEdit,
}: {
  rule: Rule;
  exploration: PeriodResult;
  experiment?: LockedExperiment;
  variations: number;
  locks: number;
  onLock?: () => void;
  onEdit: () => void;
}) {
  const [gross, setGross] = useState(false),
    [period, setPeriod] = useState<"explore" | "test">(
      experiment?.test ? "test" : "explore",
    );
  const test = experiment?.test,
    result = period === "test" && test ? test : exploration;
  const metricKey = gross ? "strategyGross" : "strategy";
  const download = () => {
    const url = URL.createObjectURL(
      new Blob([resultsCSV(exploration, experiment)], {
        type: "text/csv;charset=utf-8;",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "strateji-laboratuvari-sonuclar.csv";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <div className="lab-counters">
        <span>
          Denediğin varyasyon: <strong>{variations}</strong>
        </span>
        <span>
          Kilitlediğin kural sayısı: <strong>{locks}</strong>
        </span>
      </div>
      <p className="notice">
        Bu kuralın keşif dönemi <strong>{exploration.start}</strong>’te başlıyor
        {rule.signals.some((s) => s === "profitability" || s === "lowLeverage")
          ? " (finansal veri 2009’dan itibaren var)"
          : ""}
        . İlk sinyal ayında en az N + 10 uygun hisse gerekir. SPY ve eşit
        ağırlık tam aynı {exploration.start}–{exploration.end} aylarını
        kullanır.
      </p>
      {experiment && (
        <p className="lab-locked">
          Kural kilitli ·{" "}
          {new Date(experiment.lock.lockedAt).toLocaleString("tr-TR")}
          <br />
          Kural değiştirilemez; yalnız zaman damgalı not eklenebilir.
        </p>
      )}
      <div className="lab-mode-control">
        <Button
          secondary={!gross}
          onClick={() => setGross(true)}
          aria-pressed={gross}
        >
          Maliyetsiz
        </Button>
        <Button
          secondary={gross}
          onClick={() => setGross(false)}
          aria-pressed={!gross}
        >
          Maliyetli
        </Button>
      </div>
      <div
        className="lab-comparison"
        role="table"
        aria-label="Keşif ve test karşılaştırması"
      >
        <div className="lab-metric-head" role="row">
          <strong role="columnheader">
            {gross ? "Brüt sonuçlar" : "Net sonuçlar"}
          </strong>
          <span role="columnheader">
            Keşif
            <br />
            <small>
              {exploration.start}
              <br />
              {exploration.end}
            </small>
          </span>
          <span role="columnheader">
            Test
            <br />
            <small>
              2017-01
              <br />
              2026-11
            </small>
          </span>
        </div>
        {METRICS.map((m) => (
          <div className="lab-metric" role="row" key={m.key}>
            <div role="cell">
              <strong>{m.title}</strong>
              <small>{m.explanation}</small>
            </div>
            <span role="cell">
              {fmt(exploration[metricKey][m.key], m.ratio !== false)}
            </span>
            <span role="cell">
              {test
                ? fmt(test[metricKey][m.key], m.ratio !== false)
                : "Kilitli"}
            </span>
          </div>
        ))}
      </div>
      {!test && (
        <p className="muted text-sm mt-3">
          Test sonucu henüz hesaplanmadı. Keşif sonucunu iyileştirmek testte
          başarı garantisi vermez.
        </p>
      )}
      {test && (
        <div className="lab-mode-control">
          <Button
            secondary={period !== "explore"}
            onClick={() => setPeriod("explore")}
          >
            Keşif eğrisi
          </Button>
          <Button
            secondary={period !== "test"}
            onClick={() => setPeriod("test")}
          >
            Test eğrisi
          </Button>
        </div>
      )}
      <Section
        title={`${period === "test" && test ? "Test" : "Keşif"} · 1 birim başlangıç`}
      >
        <EquityCurve result={result} gross={gross} />
        <p className="muted text-sm">
          {gross ? "İşlem maliyeti hariç." : "Seçilen işlem maliyeti dahil."}{" "}
          Temettüler düzeltilmiş fiyatlarda, ayrıca nakit eklenmez.
        </p>
      </Section>
      <Section title="Aynı aylar, aynı varsayımlar">
        <div className="lab-small-table">
          <div>
            <strong>Yıllık bileşik getiri</strong>
            <strong>Maliyetli</strong>
            <strong>Maliyetsiz</strong>
          </div>
          {(
            [
              ["Kural", "strategy", "strategyGross"],
              ["Eşit ağırlık", "equalWeight", "equalWeightGross"],
              ["SPY", "spy", "spyGross"],
            ] as const
          ).map(([label, net, brut]) => (
            <div key={label}>
              <span>{label}</span>
              <span>{fmt(result[net].cagr)}</span>
              <span>{fmt(result[brut].cagr)}</span>
            </div>
          ))}
        </div>
        <p className="muted text-sm mt-3">
          Eşit ağırlık: seçilen evrende aynı sinyalleri hesaplanabilen tüm
          hisseler; kural ile aynı dengeleme takvimi ve baz puan. SPY al–tut;
          ilk alış maliyeti dahil. Dönem sonunda zorunlu satış yoktur.
        </p>
        <details className="info">
          <summary>Karşılaştırmaların tüm ölçütleri</summary>
          <div className="lab-benchmark-metrics">
            {(["equalWeight", "spy"] as const).map((key) => (
              <div key={key}>
                <h3>{key === "spy" ? "SPY" : "Eşit ağırlık"}</h3>
                {METRICS.map((m) => (
                  <div className="lab-detail-metric" key={m.key}>
                    <span>{m.title}</span>
                    <strong>
                      {fmt(
                        result[
                          gross
                            ? key === "spy"
                              ? "spyGross"
                              : "equalWeightGross"
                            : key
                        ][m.key],
                        m.ratio !== false,
                      )}
                    </strong>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </details>
      </Section>
      <p className="notice">
        En az uygun hisse: {result.minEligible}. Bir sinyal ayında en fazla
        özkaynak eksik/sıfır/negatif olduğu için dışlanan:{" "}
        {result.maxExcludedEquity}; gelir eksik/sıfır/negatif olduğu için:{" "}
        {result.maxExcludedRevenue}. Sayılar bu görünümün dönemine aittir.
      </p>
      <BiasPanel
        variations={variations}
        locks={locks}
        exploration={exploration}
        test={test}
      />
      <div className="lab-actions">
        {onLock && <Button onClick={onLock}>Kilitle ve test et</Button>}
        <Button secondary onClick={download}>
          Sonuçları CSV indir
        </Button>
        <Button secondary onClick={onEdit}>
          {experiment ? "Yeni bir kural kur" : "Kuralı düzenle"}
        </Button>
      </div>
      <Section title="Testten derse">
        <p>
          Geçmişe iyi uyan bir kural, gelecekte aynı sonucu vermeyebilir.
          Sonucun kaynağını, maliyetini ve hangi bilginin ne zaman mevcut
          olduğunu kontrol et.
        </p>
        <Link className="text-link block mt-3" href="/ogren/kaynak">
          Bir iddiayı kaynağına kadar izle →
        </Link>
      </Section>
    </>
  );
}

export function StrategyLabScreen() {
  const { state } = useLab(),
    params = useSearchParams(),
    { ledger, error: storageError } = useExperiments();
  const [metadata, setMetadata] = useState<LabMetadata>(),
    [rule, setRule] = useState<Rule>({
      ...EXAMPLE,
      signals: [...EXAMPLE.signals],
    }),
    [example, setExample] = useState(false),
    [view, setView] = useState<"builder" | "explore" | "lock" | "test">(
      "builder",
    ),
    [explored, setExplored] = useState<{ rule: Rule; result: PeriodResult }>(),
    [selectedId, setSelectedId] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [note, setNote] = useState("");
  const source =
    state.dataMode === "history"
      ? state.decisions.find((d) => d.id === params.get("karar"))
      : undefined;
  const selected = ledger.experiments.find((e) => e.lock.id === selectedId);
  useEffect(() => {
    if (state.dataMode !== "history") return;
    let active = true;
    api<LabMetadata>()
      .then((m) => {
        if (active) setMetadata(m);
      })
      .catch((e) => {
        if (active) setError(explainError(e));
      });
    return () => {
      active = false;
    };
  }, [state.dataMode]);
  if (state.dataMode !== "history")
    return (
      <>
        <Header title="Strateji Laboratuvarı" />
        <p className="notice">
          Strateji Laboratuvarı kurgusal modda kullanılamaz. Yalnız gerçek
          geçmiş ABD verisiyle, portföylerden ayrı çalışır.
        </p>
        <PillLink href="/ayarlar">Veri modu ayarlarına git</PillLink>
      </>
    );
  const edit = (next: Rule) => {
    setRule(next);
    setExample(false);
    setError("");
  };
  const explore = async () => {
    setBusy(true);
    setError("");
    try {
      updateExperiments((l) => recordVariation(l, rule));
      const response = await api<{ result: PeriodResult }>({
        phase: "explore",
        rule,
      });
      setExplored({ rule: structuredClone(rule), result: response.result });
      setView("explore");
      window.scrollTo(0, 0);
    } catch (e) {
      setError(explainError(e));
    } finally {
      setBusy(false);
    }
  };
  const computeLocked = async (record: LockedExperiment) => {
    const response = await api<{ lock: LockedRule; result: PeriodResult }>({
      phase: "test",
      receipt: record.receipt,
    });
    updateExperiments((l) => attachResult(l, record.lock.id, response.result));
  };
  const confirmLock = async () => {
    if (!explored) return;
    setBusy(true);
    setError("");
    try {
      const response = await api<{
        lock: LockedRule;
        receipt: string;
        exploration: PeriodResult;
      }>({ phase: "lock", rule: explored.rule });
      const record: LockedExperiment = {
        ...response,
        variationCount: ledger.configurations.length,
        sourceReason: source?.reason,
        notes: [],
      };
      updateExperiments((l) => addLocked(l, record));
      setSelectedId(record.lock.id);
      setView("test");
      window.scrollTo(0, 0);
      await computeLocked(record);
    } catch (e) {
      setError(explainError(e));
    } finally {
      setBusy(false);
    }
  };
  const newRule = () => {
    setView("builder");
    setSelectedId("");
    setError("");
    setNote("");
    window.scrollTo(0, 0);
  };
  const title =
    view === "lock"
      ? "Kuralını kilitle"
      : view === "test"
        ? "Test dönemi"
        : view === "explore"
          ? "Keşif sonucu"
          : "Strateji Laboratuvarı";
  return (
    <>
      <Header
        title={title}
        eyebrow={
          view === "builder" ? "FİKİRDEN KURALA" : "STRATEJİ LABORATUVARI"
        }
      />
      <div className="data-badge historical">
        <span className="status-dot" />
        Gerçek geçmiş veri (ABD) · canlı değil
      </div>
      <ErrorMessage>{error || storageError}</ErrorMessage>
      {busy && (
        <p className="notice" role="status">
          {view === "test"
            ? "Kilitli kuralın test sonucu hesaplanıyor…"
            : "Kural işleniyor…"}
        </p>
      )}
      {view === "builder" && (
        <>
          <p className="eyebrow">KARAR → KURAL → TEST → DERS</p>
          <h2 className="mt-2">Bir fikri sınanabilir kurala çevir.</h2>
          <p className="muted text-sm mt-3">
            Geçmişi test etmek bir öneri üretmez. Burada işlem veya bakiye yok;
            iki portföyün ve simülasyon tarihin değişmez.
          </p>
          <div className="lab-counters">
            <span>
              Denediğin varyasyon:{" "}
              <strong>{ledger.configurations.length}</strong>
            </span>
            <span>
              Kilitlediğin kural sayısı:{" "}
              <strong>{ledger.experiments.length}</strong>
            </span>
          </div>
          <Button
            secondary
            className="full mt-4"
            disabled={busy}
            onClick={() => {
              setRule(structuredClone(EXAMPLE));
              setExample(true);
              setError("");
            }}
          >
            Örnek strateji (grup)
          </Button>
          {example && (
            <div className="notice mt-3">
              <strong>
                Grubun örnek stratejisi · yatırım tavsiyesi değildir
              </strong>
              <p>
                Momentum 12–1 + kârlılık · 20 hisse · üç aylık · her yönde 10
                baz puan. Bu yalnız değiştirilebilir bir örnektir.
              </p>
            </div>
          )}
          {source && (
            <div className="locked-reason">
              <span className="eyebrow">KAYNAK GEREKÇEN</span>
              <blockquote>“{source.reason}”</blockquote>
              <p>
                Bu metin otomatik sinyal seçmez. Fikrinin hangi ölçülebilir
                kuralla sınanacağını sen belirle.
              </p>
            </div>
          )}
          <form
            className="lab-builder"
            onSubmit={(e) => {
              e.preventDefault();
              void explore();
            }}
          >
            <Field label="Evren">
              <select
                value={rule.sector}
                disabled={busy}
                onChange={(e) => edit({ ...rule, sector: e.target.value })}
              >
                <option value="all">
                  Tüm evren · {metadata?.universeCount ?? 503} hisse
                </option>
                {(
                  metadata?.sectors ??
                  Object.entries(SECTORS).map(([id, title]) => ({
                    id,
                    title,
                    count: 0,
                  }))
                ).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                    {s.count ? ` · ${s.count} hisse` : ""}
                  </option>
                ))}
              </select>
            </Field>
            <fieldset className="lab-signals" disabled={busy}>
              <legend>Sinyaller · 1 veya 2 seç</legend>
              {SIGNALS.map((s) => (
                <label key={s.id}>
                  <input
                    type="checkbox"
                    checked={rule.signals.includes(s.id)}
                    disabled={
                      !rule.signals.includes(s.id) && rule.signals.length === 2
                    }
                    onChange={() =>
                      edit({
                        ...rule,
                        signals: rule.signals.includes(s.id)
                          ? rule.signals.filter((x) => x !== s.id)
                          : [...rule.signals, s.id],
                      })
                    }
                  />
                  <span>
                    <strong>{s.title}</strong>
                    <small>{s.detail}</small>
                  </span>
                </label>
              ))}
            </fieldset>
            <p className="muted text-sm">
              İki sinyal seçersen sıralamalarının ortalaması kullanılır.
              Finansallar açıklanma ayından sonraki sinyal ayında
              kullanılabilir; gelecek ayın getirisi taşınır.
            </p>
            <div className="lab-form-grid">
              <Field label="Tutulacak hisse sayısı" hint="5–50 · eşit ağırlık">
                <input
                  type="number"
                  disabled={busy}
                  min="5"
                  max="50"
                  step="1"
                  required
                  value={rule.topN}
                  onChange={(e) =>
                    edit({ ...rule, topN: Number(e.target.value) })
                  }
                />
              </Field>
              <Field label="Dengeleme">
                <select
                  disabled={busy}
                  value={rule.rebalance}
                  onChange={(e) =>
                    edit({
                      ...rule,
                      rebalance: e.target.value as Rule["rebalance"],
                    })
                  }
                >
                  <option value="monthly">Aylık</option>
                  <option value="quarterly">Üç aylık</option>
                </select>
              </Field>
            </div>
            <Field
              label="İşlem maliyeti · her yön için baz puan"
              hint="0–50 baz puan · 10 baz puan = %0,10. Alış ve satış ayrı sayılır."
            >
              <input
                type="number"
                disabled={busy}
                min="0"
                max="50"
                step="1"
                required
                value={rule.costBps}
                onChange={(e) =>
                  edit({ ...rule, costBps: Number(e.target.value) })
                }
              />
            </Field>
            <p className="notice">
              Keşif penceresi 2005-01–2016-12. Bu kural için başlangıç, tüm
              sinyallerin en az{" "}
              <strong>
                {Number.isFinite(rule.topN) ? rule.topN + 10 : "N + 10"} hissede
              </strong>{" "}
              hesaplanabildiği ilk getiri ayıdır. Yeterli veri yoksa sonuç
              üretilmez; T-bill ile doldurulmaz.
            </p>
            <Button
              type="submit"
              className="full"
              disabled={busy || !!storageError || rule.signals.length === 0}
            >
              Keşif dönemini çalıştır
            </Button>
          </form>
          <p className="data-note">
            Kazanç verimi veri kalitesi nedeniyle çıkarıldı. Test dönemi yalnız
            “Kilitle ve test et” onayından sonra hesaplanır. Bu laboratuvar
            sabit tarih aralıkları kullanır; portföy simülasyon saatinden
            bağımsızdır.
          </p>
          {ledger.experiments.length > 0 && (
            <Section title="Kilitli kuralların">
              <p className="muted text-sm">
                Kilitlenme sırasıyla; başarı sıralaması yapılmaz.
              </p>
              {ledger.experiments.map((e, i) => (
                <Row
                  key={e.lock.id}
                  title={`Kilitli kural ${i + 1}`}
                  detail={`${ruleName(e.lock.rule)} · ${e.lock.rule.topN} hisse`}
                  value={e.test ? "Sonucu aç" : "Testi tamamla"}
                  onClick={() => {
                    setSelectedId(e.lock.id);
                    setView("test");
                    setError("");
                    window.scrollTo(0, 0);
                  }}
                />
              ))}
            </Section>
          )}
        </>
      )}
      {view === "explore" && explored && (
        <>
          <RuleSummary rule={explored.rule} />
          <Results
            rule={explored.rule}
            key={configuration(explored.rule)}
            exploration={explored.result}
            variations={ledger.configurations.length}
            locks={ledger.experiments.length}
            onLock={() => {
              setView("lock");
              setError("");
              window.scrollTo(0, 0);
            }}
            onEdit={newRule}
          />
        </>
      )}
      {view === "lock" && explored && (
        <>
          <p className="eyebrow">TESTİ GÖRMEDEN ÖNCE</p>
          <h2 className="mt-2">Bu kural aynı kalacak.</h2>
          <RuleSummary rule={explored.rule} />
          <p className="notice">
            Keşif: {explored.result.start}–{explored.result.end}. Test:
            2017-01–2026-11. Henüz test sonucu hesaplanmadı.
          </p>
          <div className="locked-reason">
            <h3>Onayladığında</h3>
            <p>
              Evren, sinyaller, hisse sayısı, dengeleme ve maliyet kilitlenir.
              Bu kaydı düzenleyemezsin; yalnız zaman damgalı not ekleyebilirsin.
              Yeni fikir ayrı bir kilitli kural olur.
            </p>
          </div>
          <p className="muted text-sm">
            Denediğin varyasyon: {ledger.configurations.length}. Kilitlediğin
            kural sayısı: {ledger.experiments.length}. Çok sayıda kilitli kuralı
            test etmek test dönemini de aramaya dönüştürür; kayıtların hiçbiri
            sıralanmaz.
          </p>
          <div className="lab-actions">
            <Button
              disabled={busy || !!storageError}
              onClick={() => void confirmLock()}
            >
              Onayla, kilitle ve test et
            </Button>
            <Button
              secondary
              disabled={busy}
              onClick={() => setView("explore")}
            >
              Keşfe geri dön
            </Button>
          </div>
        </>
      )}
      {view === "test" && selected && (
        <>
          <RuleSummary rule={selected.lock.rule} />
          {selected.test ? (
            <>
              <Results
                rule={selected.lock.rule}
                key={selected.lock.id}
                exploration={selected.exploration}
                experiment={selected}
                variations={ledger.configurations.length}
                locks={ledger.experiments.length}
                onEdit={newRule}
              />
              <Section title="Kilitli kurala ek notlar">
                {selected.sourceReason && (
                  <p className="notice">
                    Kaynak gerekçe: {selected.sourceReason}
                  </p>
                )}
                {selected.notes.map((n, i) => (
                  <div className="lab-note" key={i}>
                    <small>{new Date(n.at).toLocaleString("tr-TR")}</small>
                    <p>{n.text}</p>
                  </div>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    try {
                      updateExperiments((l) =>
                        appendNote(
                          l,
                          selected.lock.id,
                          note,
                          new Date().toISOString(),
                        ),
                      );
                      setNote("");
                      setError("");
                    } catch (e) {
                      setError(explainError(e));
                    }
                  }}
                >
                  <Field label="Yeni not">
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      required
                      maxLength={4000}
                      placeholder="Testten ne öğrendin?"
                    />
                  </Field>
                  <Button secondary type="submit">
                    Zaman damgalı not ekle
                  </Button>
                </form>
              </Section>
            </>
          ) : (
            <>
              <p className="notice">
                Kuralın kaydedildi ve kilitli. Test sonucu henüz kayda
                eklenmedi; aynı kuralı değiştirmeden yeniden deneyebilirsin.
              </p>
              <p className="lab-counters">
                Kilitlediğin kural sayısı: {ledger.experiments.length}
              </p>
              <Button
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setError("");
                  try {
                    await computeLocked(selected);
                  } catch (e) {
                    setError(explainError(e));
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                Kilitli kuralın testini tamamla
              </Button>
              <Button
                secondary
                className="mt-3"
                disabled={busy}
                onClick={newRule}
              >
                Kural listesine dön
              </Button>
            </>
          )}
        </>
      )}
    </>
  );
}
