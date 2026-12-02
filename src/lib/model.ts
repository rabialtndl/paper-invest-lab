export type DataMode = "fictional" | "history";
export type Side = "buy" | "sell";
export type Horizon = 7 | 30 | 90;
export type ReasonType =
  | "Haber"
  | "Şirket verisi"
  | "Fiyat hareketi"
  | "Duyum"
  | "Diğer";
export type ChecklistKind = "source" | "exit" | "size";
export interface User {
  id: string;
  name: string;
  consentAt: string;
  consentVersion: string;
  experience?: string;
  goal?: string;
  onboardingComplete: boolean;
}
export interface VirtualAccount {
  id: string;
  dataMode: DataMode;
  currency: "TRY" | "USD";
  startingBalance: number;
  cash: number;
  openedAt: string;
  simulationDate: string;
  initialDate: string;
}
export interface Lot {
  decisionId: string;
  quantity: number;
  price: number;
  adjustedPrice: number;
  date: string;
}
export interface Position {
  ticker: string;
  lots: Lot[];
}
export interface Trade {
  demo?: true;
  id: string;
  dataMode: DataMode;
  decisionId: string;
  ticker: string;
  side: Side;
  quantity: number;
  price: number;
  adjustedPrice: number;
  dataDate: string;
  confirmedAt: string;
  simulationDate: string;
  realizedPnl: number;
  totalReturnAdjustment?: number;
  linkedBuys: {
    decisionId: string;
    quantity: number;
    cost: number;
    proceeds: number;
  }[];
}
export interface DecisionRecord {
  demo?: true;
  id: string;
  dataMode: DataMode;
  tradeId: string;
  ticker: string;
  side: Side;
  reasonType: ReasonType;
  reason: string;
  source?: string;
  horizon: Horizon;
  confidence: number;
  exitPlan?: string;
  positionPercent: number;
  confirmedAt: string;
  simulationDate: string;
  reviewDate: string;
  locked: true;
  earlyReadyAt?: string;
  notes: { id: string; text: string; at: string }[];
  checklist?: {
    itemId: string;
    kind: ChecklistKind;
    text: string;
    status: "applied" | "skipped";
    lessonId: string;
    sourceDecisionId?: string;
  };
}
export interface Evaluation {
  decisionId: string;
  dataMode: DataMode;
  seenAt: string;
  selfAssessment?:
    | "Gerçekleşti"
    | "Kısmen"
    | "Gerçekleşmedi"
    | "Henüz bilmiyorum";
  reflection?: string;
  savedAt?: string;
}
export interface LessonProgress {
  demo?: true;
  lessonId: string;
  openedAt: string;
  completedAt?: string;
  sourceDecisionId?: string;
}
export interface ActiveChecklistItem {
  id: string;
  kind: ChecklistKind;
  text: string;
  lessonId: string;
  sourceDecisionId?: string;
  savedAt: string;
}
export interface OrderDraft {
  ticker: string;
  side: Side;
  quantity: number;
  price: number;
  dataDate: string;
}
export interface ReasonDraft {
  reasonType: ReasonType;
  reason: string;
  source: string;
  horizon?: Horizon;
  confidence: number;
  exitPlan: string;
  checklistStatus?: "applied" | "skipped";
}
export interface LabState {
  demo?: true;
  version: 1;
  dataMode: DataMode;
  user?: User;
  account: VirtualAccount;
  positions: Position[];
  trades: Trade[];
  decisions: DecisionRecord[];
  evaluations: Evaluation[];
  lessonProgress: LessonProgress[];
  activeChecklist?: ActiveChecklistItem;
  recentSearches: string[];
  orderDraft?: OrderDraft;
  reasonDraft?: ReasonDraft;
  welcomeDismissed: boolean;
}
export interface Quote {
  date: string;
  close: number;
  adjustedClose: number;
}
/** Display-only, split-adjusted OHLC. Never used by the trading engine. */
export interface Candle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  preScenario?: boolean;
}
export interface Company {
  ticker: string;
  name: string;
  sector: string;
  description: string;
  quote: Quote;
  previousQuote: Quote;
  series: Quote[];
  candles?: Candle[];
  metrics: {
    label: string;
    value: number | null;
    suffix: string;
    explanation: string;
    display?: string;
  }[];
  news: { published: string; title: string; publisher: string; url: string }[];
}
export interface MarketSnapshot {
  dataMode: DataMode;
  asOf: string;
  companies: Company[];
  comparisonByDate?: Record<string, number | null>;
}
