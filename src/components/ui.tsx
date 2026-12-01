"use client";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  CircleHelp,
  LockKeyhole,
  Search,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useLab } from "@/lib/store";
import { dateLabel, money, percent } from "@/lib/format";
import type { Company, Quote, DataMode } from "@/lib/model";

export function Logo() {
  return (
    <span className="logo" aria-label="Karar Atölyesi">
      <i />
      <i />
      <i />
    </span>
  );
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
export function DataBadge() {
  const { state } = useLab();
  return (
    <div
      className={`data-badge ${state.dataMode === "history" ? "historical" : ""}`}
    >
      <span className="status-dot" />
      {state.dataMode === "history"
        ? "Gerçek geçmiş veri (ABD) · canlı değil"
        : "Kurgusal veri"}
    </div>
  );
}
export function DataNote() {
  const { state } = useLab();
  return (
    <p className="data-note">
      {state.dataMode === "history"
        ? "Statik ders verisi · canlı fiyat değil. Komisyon ve vergi uygulanmaz."
        : "Kurgusal senaryo. İşlemler seçili senaryo gününün kapanışından gerçekleşir. Komisyon ve vergi uygulanmaz."}
      <br />
      Sanal para kullanılır. Yatırım tavsiyesi değildir.
    </p>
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
        <LockKeyhole size={13} />{" "}
        {locked
          ? "Kayıtlı gerekçen · kilitli"
          : "Gerekçe taslağın · henüz onaylanmadı"}
      </span>
      <blockquote>“{reason}”</blockquote>
      <p>
        {locked
          ? "Gerekçen değiştirilemez. Yeni düşüncelerini zaman damgalı not olarak ekleyebilirsin."
          : "Onaydan sonra kilitlenecek. Şimdi Gerekçeye dön ile düzenleyebilirsin."}
      </p>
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
    <details className="info">
      <summary>
        {title}
        <CircleHelp size={15} />
      </summary>
      <p>{children}</p>
    </details>
  );
}
export function Chart({
  series,
  cost,
  mode,
}: {
  series: Quote[];
  cost?: number;
  mode: DataMode;
}) {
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
