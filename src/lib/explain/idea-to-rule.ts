/**
 * Fikirden kurala: kullanıcının cümlesindeki anahtar kelimeleri sabit bir
 * sözlükle sinyallere, sektöre, hisse sayısına ve dengelemeye eşler.
 * Yapay zekâ değildir; önerilen kural kullanıcı onaylamadan uygulanmaz.
 */
import { EXAMPLE, SECTORS, SIGNALS, type Rule, type Signal } from "../backtest/model";
import type { ExplanationSource } from "./types";

const norm = (s: string) =>
  s
    .toLocaleLowerCase("tr-TR")
    .replace(/[âà]/g, "a")
    .replace(/[îì]/g, "i")
    .replace(/[ûù]/g, "u")
    .replace(/[’']/g, " ");

const SIGNAL_WORDS: [Signal, string[]][] = [
  ["momentum", ["momentum", "yükselen", "yükseliş", "trend", "ivme", "kazanan", "son bir yıl", "son 1 yıl", "çok artan", "en çok artan"]],
  ["lowVolatility", ["oynaklık", "oynak", "volatil", "dalgalanma", "sakin", "istikrarlı fiyat", "düşük risk", "az riskli"]],
  ["profitability", ["kârlı", "karlı", "kârlılık", "karlılık", "kar marjı", "kâr marjı", "marjı yüksek", "marj"]],
  ["roe", ["özkaynak kârlılığı", "özkaynak karlılığı", "roe", "sermaye getirisi"]],
  ["lowLeverage", ["borç", "borc", "borçsuz", "kaldıraç", "borcu az", "borcu düşük"]],
];
const VALUE_WORDS = ["ucuz", "f/k", "fk oranı", "pd/dd", "değerinin altında", "iskonto", "value"];
const SECTOR_LIST: [string, string[]][] = [
  ["Information Technology", ["teknoloji", "yazılım", "çip", "yarı iletken"]],
  ["Health Care", ["sağlık", "ilaç", "hastane"]],
  ["Energy", ["enerji", "petrol", "doğalgaz"]],
  ["Financials", ["finans", "banka", "sigorta"]],
  ["Consumer Staples", ["temel tüketim", "gıda", "market"]],
  ["Consumer Discretionary", ["perakende", "otomotiv", "döngüsel"]],
  ["Industrials", ["sanayi", "savunma", "havacılık"]],
  ["Communication Services", ["iletişim", "medya", "telekom"]],
  ["Utilities", ["elektrik", "kamu hizmet"]],
  ["Real Estate", ["gayrimenkul", "emlak"]],
  ["Materials", ["madencilik", "kimya", "malzeme"]],
];
const SECTOR_WORDS = SECTOR_LIST.filter(([id]) => Object.hasOwn(SECTORS, id));

export interface IdeaMatch {
  word: string;
  meaning: string;
}
export interface IdeaToRuleResult {
  source: ExplanationSource;
  /** null: hiçbir sinyal eşleşmedi; kural önerilmez. */
  rule: Rule | null;
  matches: IdeaMatch[];
  notes: string[];
}

const signalTitle = (s: Signal) => SIGNALS.find((x) => x.id === s)!.title;

export function ideaToRule(text: string): IdeaToRuleResult {
  const t = norm(text);
  const matches: IdeaMatch[] = [];
  const notes: string[] = [];
  const found: { signal: Signal; at: number }[] = [];
  // "özkaynak kârlılığı" ROE'dir; içindeki "kârlı" ayrıca Kârlılık sayılmasın.
  const roeWords = SIGNAL_WORDS.find(([s]) => s === "roe")![1].map(norm);
  const withoutRoe = roeWords.reduce((x, w) => x.replaceAll(w, " ".repeat(w.length)), t);
  for (const [signal, words] of SIGNAL_WORDS) {
    const haystack = signal === "roe" ? t : withoutRoe;
    const hit = words
      .map((w) => ({ w, at: haystack.indexOf(norm(w)) }))
      .filter((h) => h.at >= 0)
      // Aynı yerden başlayanlarda en uzun eşleşme: "borcu az" > "borc".
      .sort((a, b) => a.at - b.at || b.w.length - a.w.length)[0];
    if (hit) {
      found.push({ signal, at: hit.at });
      matches.push({ word: hit.w, meaning: signalTitle(signal) });
    }
  }
  found.sort((a, b) => a.at - b.at);
  const valueHit = VALUE_WORDS.find((w) => t.includes(norm(w)));
  if (valueHit)
    notes.push(
      `"${valueHit}" bir Value (ucuzluk) fikri. Bu veri setinde Value hesaplanamıyor, bu yüzden kurala eklenmedi.`,
    );
  let signals = found.map((f) => f.signal);
  if (signals.length > 2) {
    notes.push(
      `Bir kural en fazla 2 sinyal alır. İlk geçen ikisi kullanıldı: ${signals
        .slice(0, 2)
        .map(signalTitle)
        .join(", ")}. Dışarıda kalan: ${signals.slice(2).map(signalTitle).join(", ")}.`,
    );
    signals = signals.slice(0, 2);
  }
  const sector = SECTOR_WORDS.find(([, words]) => words.some((w) => t.includes(norm(w))));
  if (sector) {
    const w = sector[1].find((x) => t.includes(norm(x)))!;
    matches.push({ word: w, meaning: `Evren: ${SECTORS[sector[0]]}` });
  }
  const count = t.match(/(\d{1,3})\s*(hisse|şirket)/);
  let topN = EXAMPLE.topN;
  if (count) {
    const n = Number(count[1]);
    topN = Math.min(50, Math.max(5, n));
    matches.push({ word: count[0], meaning: `${topN} hisse` });
    if (n !== topN) notes.push(`Hisse sayısı 5–50 arasında olmalı; ${n} yerine ${topN} kullanıldı.`);
  }
  let rebalance = EXAMPLE.rebalance;
  const monthly = ["her ay", "aylık"].find((w) => t.includes(w));
  const quarterly = ["üç ay", "3 ay", "çeyrek"].find((w) => t.includes(w));
  if (monthly) {
    rebalance = "monthly";
    matches.push({ word: monthly, meaning: "Aylık dengeleme" });
  } else if (quarterly) {
    rebalance = "quarterly";
    matches.push({ word: quarterly, meaning: "Üç aylık dengeleme" });
  }
  if (!signals.length) {
    notes.push(
      "Ölçülebilir bir sinyal bulunamadı. Fiyat eğilimi (momentum), oynaklık, kârlılık, ROE ya da borçluluk gibi bir ölçüt yaz veya sinyali kendin seç.",
    );
    return { source: "rule-based", rule: null, matches, notes };
  }
  if (!sector) notes.push("Sektör belirtilmedi; tüm evren kullanıldı.");
  return {
    source: "rule-based",
    rule: {
      sector: sector?.[0] ?? "all",
      signals,
      topN,
      rebalance,
      costBps: EXAMPLE.costBps,
    },
    matches,
    notes,
  };
}
