import { runExploration, runTest } from "./engine";
import {
  EXAMPLE,
  lockRule,
  type BacktestData,
  type Metrics,
  type PeriodResult,
} from "./model";
import { percent, number } from "../format";
export const REPORT_SERIES = [
  "strategy",
  "strategyGross",
  "spy",
  "spyGross",
  "equalWeight",
  "equalWeightGross",
] as const;
const names = [
  "Kural net",
  "Kural brüt",
  "SPY net",
  "SPY brüt",
  "Eşit ağırlık net",
  "Eşit ağırlık brüt",
];
export function reportResults(data: BacktestData, version: string) {
  const exploration = runExploration(data, EXAMPLE);
  const lock = lockRule(
    EXAMPLE,
    "report-group-example",
    "2026-11-30T12:00:00.000Z",
    version,
  );
  return { exploration, test: runTest(data, lock), lock };
}
/** One rectangular, full-precision table for direct spreadsheet/Pandas import. */
export function monthlyReturnsCSV(result: ReturnType<typeof reportResults>) {
  return periodsCSV([
    ["discovery", result.exploration],
    ["test", result.test],
  ]);
}
/** Same table for any labelled periods (e.g. Rule 2, whose test may not exist). */
export function periodsCSV(periods: [label: string, period: PeriodResult][]) {
  const fields = [
    "strategy",
    "strategyGross",
    "equalWeight",
    "equalWeightGross",
    "spy",
    "spyGross",
    "turnover",
    "benchmarkTurnover",
    "costRate",
    "benchmarkCostRate",
    "eligible",
    "excludedEquity",
    "excludedRevenue",
  ] as const;
  const rows: (string | number)[][] = [["period", "month", ...fields]];
  for (const [label, p] of periods)
    for (const m of p.months)
      rows.push([label, m.month, ...fields.map((f) => m[f])]);
  return rows.map((r) => r.join(",")).join("\n") + "\n";
}
export function reportMarkdown(
  result: ReturnType<typeof reportResults>,
  version: string,
) {
  const metrics: (keyof Metrics)[] = [
    "cagr",
    "volatility",
    "sharpe",
    "maxDrawdown",
    "annualTurnover",
    "costDrag",
  ];
  let text = `# Grup örneği — Paper Invest Lab\n\nVeri sürümü: ${version}. Momentum 12–1 + kârlılık; tüm 503 üyelik evren; ilk 20; eşit ağırlık; üç aylık dengeleme; her yönde 10 bp. Yatırım tavsiyesi değildir.\n\n`;
  for (const [label, period] of [
    ["Keşif", result.exploration],
    ["Test", result.test],
  ] as const) {
    text += `## ${label}: ${period.start} → ${period.end}\n\n| Seri | CAGR | Yıllık oynaklık | Sharpe (T-bill) | Maksimum düşüş | Yıllık devir | Toplam maliyet kaybı |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: |\n`;
    REPORT_SERIES.forEach((key, i) => {
      text +=
        `| ${names[i]} | ` +
        metrics
          .map((metric) => {
            const value = period[key][metric];
            return value === null
              ? "Veri yok"
              : metric === "sharpe"
                ? new Intl.NumberFormat("tr-TR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                    .format(value)
                    .replaceAll("-", "−")
                : percent(value * 100, {
                    signed: false,
                    minimumFractionDigits: 2,
                  });
          })
          .join(" | ") +
        " |\n";
    });
    text += "\n";
  }
  return (
    text +
    "Net = maliyetli, brüt = maliyetsiz. Devir alış+satış toplamıdır. Maliyet kaybı başlangıç biriminin yüzdesi olarak brüt/net son birikim farkıdır; brüt seride sıfırdır. SPY ve eşit ağırlık aynı ayları kullanır. Sharpe gerçek aylıklaştırılmış 3 aylık T-bill ile hesaplanır.\n\nTablo uygulama gibi yuvarlanır; CSV tam hassasiyeti korur. 2026-11 veri kesimi 27 Kasım'dır. Son ayın veya bugünün hisse seçimleri raporda yoktur. Grafikler maliyetli serileri gösterir; başlangıç 1 birimdir.\n"
  );
}
export function reportBiasNotes(result: ReturnType<typeof reportResults>) {
  return `# Yanlılıklar ve sınırlar\n\n- **Bugünkü evren / hayatta kalma:** Ders verisindeki ölçüme göre yaklaşık 7 yüzde puan/yıl şişme bağlamdır: yaklaşık 5,9 puan üyelik ileri bakışı ve 1,1 puan çıkan/batan şirketler. Bu sayılar bu stratejiden düşülen kesin düzeltmeler değildir.\n- **Aşırı uyum:** Demo senaryosu 4 farklı yapılandırma ve 1 kilit içerir; gerçek kullanıcı araştırması sayacı değildir. Her keşif ve test kendi döneminde hesaplanır. Grup örneğinde keşif CAGR ${percent(result.exploration.strategy.cagr * 100)}, test CAGR ${percent(result.test.strategy.cagr * 100)}; fark ${number((result.test.strategy.cagr - result.exploration.strategy.cagr) * 100)} yüzde puandır (test − keşif). Çok sayıda kilitli kuralı test etmek test dönemini de aramaya çevirir. Sıralama/öneri yoktur.\n- **Maliyet:** Her alış ve satış yönünde 10 bp; alış+satış devir oranı × bp / 10.000. Aynı takvim ve maliyet eşit ağırlıklı karşılaştırmaya da uygulanır. CSV ve tabloda net/brüt ayrıdır.\n- **İleri bakış:** Yıllık finansal veri yalnız filed ayından sonraki ay kullanılabilir. t ay sonundaki sinyal en geç t verisini kullanır, t+1 getirisiyle işlem görür. Son ayın seçimleri UI/API/CSV/rapora verilmez.\n- **T-bill dolgu tuzağı:** Finansallar 2009'dan başlar. Eksik yılları T-bill getirisiyle doldurmak, finansal sinyali 2008 çöküşünden yalnız veri yokluğu sayesinde korur ve SPY'ye karşı sahte avantaj yaratırdı. Bunun yerine kuralın tüm sinyallerine uygun en az N+10 hisse bulunan ilk aydan başlanır. Bu örneğin keşfi ${result.exploration.start}'te başlar; SPY ve eşit ağırlık da tam aynı aylardadır. Eksik erken aylar doldurulmaz. T-bill yalnız Sharpe'ın risksiz getiri karşılaştırmasında kullanılır.\n- **Dönem sınırı:** Test 2017-01 → 2026-11 (27 Kasım kesimi). Kilitli grup örneği rapor amaçlı aynı saf motorla hesaplanır; rapor komutu tarayıcı defterine veya portföylere yazmaz.\n`;
}
