"use client";
import Link from "next/link";
import {
  coverageLabel,
  HISTORY_COVERAGE,
  LAB_COVERAGE,
  trDate,
  type CoverageKind,
} from "@/lib/data-coverage";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  CircleHelp,
  LockKeyhole,
  Search,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { useLab } from "@/lib/store";
import { dateLabel, money, percent } from "@/lib/format";
import type { Candle, Company, Quote, DataMode } from "@/lib/model";

export function Logo() {
  return (
    <span className="logo" aria-label="Paper Invest Lab">
      <i />
      <i />
      <i />
    </span>
  );
}
export function DemoLabel({ demo }: { demo?: boolean }) {
  return demo ? <small className="demo-label">Demo kaydı</small> : null;
}
export function Button({
  children,
  secondary,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { secondary?: boolean }) {
  return (
    <button
      {...props}
      className={`button ${secondary ? "secondary" : ""} ${className}`}
    >
      {children}
    </button>
  );
}
export function PillLink({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link href={href} className={`button ${secondary ? "secondary" : ""}`}>
      {children}
    </Link>
  );
}
export function Header({
  title,
  back = true,
  right,
  eyebrow,
}: {
  title: string;
  back?: boolean;
  right?: ReactNode;
  eyebrow?: string;
}) {
  const router = useRouter();
  return (
    <header className="page-header">
      {back && (
        <button
          className="icon-button"
          aria-label="Geri"
          onClick={() =>
            window.history.length > 1 ? router.back() : router.push("/")
          }
        >
          <ArrowLeft size={22} />
        </button>
      )}
      <div className="grow">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
      </div>
      {right}
    </header>
  );
}
export function DataBadge({ kind }: { kind?: CoverageKind } = {}) {
  const { state } = useLab();
  const k: CoverageKind =
    kind ?? (state.dataMode === "history" ? "history" : "fictional");
  const real = k !== "fictional";
  const sim = state.account?.simulationDate;
  const range =
    k === "history"
      ? `Veri ${trDate(HISTORY_COVERAGE.pricesFrom)}–${trDate(HISTORY_COVERAGE.lastDataDate)} · Son veri ${trDate(HISTORY_COVERAGE.lastDataDate)}${sim ? ` · Simülasyon günü ${trDate(sim)}` : ""}`
      : k === "lab"
        ? `Aylık veri ${trDate(LAB_COVERAGE.monthsFrom)}–${trDate(LAB_COVERAGE.monthsTo)} · Son veri ${trDate(LAB_COVERAGE.lastDataDate)}`
        : sim
          ? `Senaryo günü ${trDate(sim)}`
          : null;
  return (
    <div
      className={`data-badge ${real ? "historical" : ""}`}
      role="note"
      aria-label={real ? "Gerçek geçmiş veri (ABD) · canlı değil" : "Kurgusal veri"}
      title={coverageLabel(k).detail}
    >
      <span className="data-badge-line">
        <span className="status-dot" />
        {real ? "Gerçek geçmiş veri · canlı değil" : "Kurgusal veri"}
        <DemoLabel demo={state.demo} />
      </span>
      {range && <span className="data-badge-range">{range}</span>}
    </div>
  );
}
export function DataNote() {
  // Disclosures live in onboarding, the first-run notice and Hakkında.
  return null;
}
export function MoneyValue({ value, mode }: { value: number; mode: DataMode }) {
  const [whole, decimals] = money(value, mode).split(",");
  return (
    <>
      {whole}
      <span className="number-decimals">,{decimals}</span>
    </>
  );
}
export function Sheet({
  label,
  children,
  icon = false,
  heading,
  className,
  triggerIcon,
}: {
  label: string;
  children: ReactNode;
  icon?: boolean;
  heading?: string;
  className?: string;
  triggerIcon?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className={className ?? (icon ? "info-trigger" : "sheet-trigger")}
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        {icon ? (
          <CircleHelp size={17} />
        ) : (
          <>
            {triggerIcon}
            {label}
          </>
        )}
      </button>
      <dialog
        ref={dialog}
        className="bottom-sheet"
        aria-label={heading ?? label}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="sheet-heading">
          <h2>{heading ?? label}</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Kapat"
            onClick={() => dialog.current?.close()}
          >
            <X size={21} />
          </button>
        </div>
        {children}
      </dialog>
    </>
  );
}
export function Choices<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value?: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="choice-field">
      <legend>{label}</legend>
      <div className="chips" role="group" aria-label={label}>
        {options.map(([key, text]) => (
          <button
            type="button"
            key={key}
            aria-pressed={value === key}
            className={value === key ? "selected" : ""}
            onClick={() => onChange(key)}
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
export function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="section">
      <div className="section-heading">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
export function Row({
  title,
  detail,
  value,
  subvalue,
  href,
  icon,
  onClick,
}: {
  title: ReactNode;
  detail?: ReactNode;
  value?: ReactNode;
  subvalue?: ReactNode;
  href?: string;
  icon?: ReactNode;
  onClick?: () => void;
}) {
  const content = (
    <>
      {icon && <span className="row-icon">{icon}</span>}
      <span className="grow row-copy">
        <strong>{title}</strong>
        {detail && <small>{detail}</small>}
      </span>
      {value !== undefined && (
        <span className="row-values">
          <strong>{value}</strong>
          {subvalue && <small>{subvalue}</small>}
        </span>
      )}
      {(href || onClick) && (
        <ChevronRight size={16} className="muted shrink-0" />
      )}
    </>
  );
  return href ? (
    <Link className="list-row" href={href}>
      {content}
    </Link>
  ) : onClick ? (
    <button className="list-row" onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className="list-row">{content}</div>
  );
}
export function Change({ value, amount }: { value: number; amount?: string }) {
  return (
    <span className={value >= 0 ? "gain" : "loss"}>
      {amount && `${value > 0 ? "+" : ""}${amount} `}
      {percent(value)}
    </span>
  );
}
export function CompanyRow({ company }: { company: Company }) {
  const { state } = useLab();
  const change = (company.quote.close / company.previousQuote.close - 1) * 100;
  return (
    <Row
      href={`/hisse/${company.ticker}`}
      title={company.ticker}
      detail={company.name}
      value={money(company.quote.close, state.dataMode)}
      subvalue={<Change value={change} />}
      icon={company.name
        .split(" ")
        .map((x) => x[0])
        .slice(0, 2)
        .join("")}
    />
  );
}
export function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty-symbol">
        <ArrowUpRight size={26} />
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}
export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
export function ErrorMessage({ children }: { children: ReactNode }) {
  return children ? (
    <p className="error" role="alert">
      {children}
    </p>
  ) : null;
}
export function LockedReason({
  reason,
  locked = true,
}: {
  reason: string;
  locked?: boolean;
}) {
  return (
    <div className="locked-reason">
      <span className="eyebrow">
        <LockKeyhole size={13} /> {locked ? "Kilitli gerekçe" : "Gerekçen"}
      </span>
      <blockquote>
        “{reason.split(/\s+/).slice(0, 18).join(" ")}
        {reason.split(/\s+/).length > 18 ? "…" : ""}”
      </blockquote>
      {reason.split(/\s+/).length > 18 && (
        <Sheet label="Tam gerekçe">
          <blockquote>{reason}</blockquote>
        </Sheet>
      )}
    </div>
  );
}
export function Info({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="metric-row">
      <span>{title}</span>
      <Sheet label={title} icon>
        <div className="sheet-copy">{children}</div>
      </Sheet>
    </div>
  );
}
export function Chart({
  series,
  cost,
  mode,
  candles,
}: {
  series: Quote[];
  cost?: number;
  mode: DataMode;
  candles?: Candle[];
}) {
  if (candles?.length)
    return (
      <CandleChart
        candles={candles}
        cost={cost}
        mode={mode}
        firstTradable={series[0]?.date}
      />
    );
  if (!series.length)
    return <p className="muted">Bu tarihte grafik verisi yok.</p>;
  const values = series.map((p) => p.close),
    min = Math.min(...values, cost ?? Infinity) * 0.98,
    max = Math.max(...values, cost ?? 0) * 1.02;
  const y = (v: number) => 150 - ((v - min) / (max - min || 1)) * 130;
  const points = values
    .map(
      (v, i) =>
        `${values.length === 1 ? 175 : (i / (values.length - 1)) * 350},${y(v)}`,
    )
    .join(" ");
  const up = values.at(-1)! >= values[0];
  return (
    <figure className="chart">
      <svg
        viewBox="0 0 350 172"
        role="img"
        aria-label={`${dateLabel(series[0].date, mode)} – ${dateLabel(series.at(-1)!.date, mode)} fiyat grafiği`}
      >
        <line x1="0" x2="350" y1="151" y2="151" className="chart-grid" />
        {cost !== undefined && (
          <line
            x1="0"
            x2="350"
            y1={y(cost)}
            y2={y(cost)}
            className="cost-line"
          />
        )}
        <polyline
          points={points}
          fill="none"
          className={up ? "chart-up" : "chart-down"}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle
          cx={values.length === 1 ? 175 : 350}
          cy={y(values.at(-1)!)}
          r="3"
          className={up ? "chart-point-up" : "chart-point-down"}
        />
      </svg>
      <figcaption>
        <span>{dateLabel(series[0].date, mode)}</span>
        <span>{dateLabel(series.at(-1)!.date, mode)}</span>
      </figcaption>
    </figure>
  );
}
function CandleChart({
  candles,
  cost,
  mode,
  firstTradable,
}: {
  candles: Candle[];
  cost?: number;
  mode: DataMode;
  firstTradable?: string;
}) {
  const min = Math.min(...candles.map((c) => c.low), cost ?? Infinity) * 0.99;
  const max = Math.max(...candles.map((c) => c.high), cost ?? 0) * 1.01;
  const y = (value: number) => 152 - ((value - min) / (max - min || 1)) * 140;
  const width = 350 / candles.length;
  const preCount = candles.filter((c) => c.preScenario).length;
  const label = (c: Candle) =>
    c.preScenario ? "Senaryo öncesi" : dateLabel(c.date, mode);
  return (
    <figure className="chart">
      <svg
        viewBox="0 0 350 172"
        role="img"
        aria-label={`Mum fiyat grafiği${firstTradable ? ` · İşlem geçmişi başlangıcı: ${dateLabel(firstTradable, mode)}` : ""}`}
      >
        {preCount > 0 && (
          <rect
            x="0"
            y="0"
            width={preCount * width}
            height="160"
            fill="#f5f5f8"
          />
        )}
        {[40, 90, 140].map((line) => (
          <line
            key={line}
            x1="0"
            x2="350"
            y1={line}
            y2={line}
            stroke="#eeeff1"
          />
        ))}
        {candles.map((c, i) => (
          <g
            key={c.date}
            fill={c.close >= c.open ? "#0f8c4f" : "#d93036"}
            stroke={c.close >= c.open ? "#0f8c4f" : "#d93036"}
          >
            <title>
              {c.preScenario ? "Senaryo öncesi · " : ""}
              {c.date}: Açılış {c.open.toFixed(2)}, yüksek {c.high.toFixed(2)},
              düşük {c.low.toFixed(2)}, kapanış {c.close.toFixed(2)}
            </title>
            <line
              x1={(i + 0.5) * width}
              x2={(i + 0.5) * width}
              y1={y(c.high)}
              y2={y(c.low)}
            />
            <rect
              x={(i + 0.2) * width}
              width={Math.max(0.5, width * 0.6)}
              y={Math.min(y(c.open), y(c.close))}
              height={Math.max(1, Math.abs(y(c.open) - y(c.close)))}
              stroke="none"
            />
          </g>
        ))}
        {cost !== undefined && (
          <line
            x1="0"
            x2="350"
            y1={y(cost)}
            y2={y(cost)}
            stroke="#6b7178"
            strokeDasharray="4 4"
          />
        )}
      </svg>
      <figcaption>
        <span>{label(candles[0])}</span>
        <span>{label(candles.at(-1)!)}</span>
      </figcaption>
    </figure>
  );
}
export function SearchButton() {
  return (
    <Link
      className="icon-button"
      href="/piyasalar?arama=1"
      aria-label="Hisse ara"
    >
      <Search size={21} />
    </Link>
  );
}
