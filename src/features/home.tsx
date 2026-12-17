"use client";
import Link from "next/link";
import { Settings2 } from "lucide-react";
import {
  Change,
  DataBadge,
  Logo,
  MoneyValue,
  PillLink,
  Row,
  SearchButton,
  Section,
} from "@/components/ui";
import { TimeControls } from "@/components/time-controls";
import { useLab } from "@/lib/store";
import {
  isReady,
  portfolioValue,
  positionValue,
  dailyPortfolioPnl,
} from "@/lib/engine";
import { money } from "@/lib/format";

export function HomeScreen() {
  const { state, market, update } = useLab();
  const total = portfolioValue(state, market),
    pnl = total - state.account.startingBalance;
  const daily = dailyPortfolioPnl(state, market);
  const ready = state.decisions.filter(
    (d) =>
      isReady(state, d) &&
      !state.evaluations.find((e) => e.decisionId === d.id)?.savedAt,
  );
  return (
    <>
      <header className="home-header">
        <Link href="/" className="brand">
          <Logo />
          <span>Paper Invest Lab</span>
        </Link>
        <div className="tools">
          <SearchButton />
          <Link
            className="icon-button"
            href="/ayarlar"
            aria-label="Profil ve Ayarlar"
          >
            <Settings2 size={21} />
          </Link>
        </div>
      </header>
      <DataBadge />
      <div className="hero">
        <p className="hero-label">Sanal portföy</p>
        <div className="hero-value">
          <MoneyValue value={total} mode={state.dataMode} />
        </div>
        <p className="hero-sub">
          Günlük{" "}
          <Change
            value={total - daily > 0 ? (daily / (total - daily)) * 100 : 0}
          />{" "}
          · Toplam{" "}
          <Change value={(pnl / state.account.startingBalance) * 100} />
        </p>
        <div className="actions">
          <PillLink href="/piyasalar?arama=1">Sanal al-sat</PillLink>
          <PillLink href="/ogren" secondary>
            Öğren
          </PillLink>
        </div>
      </div>
      {!state.welcomeDismissed && (
        <aside className="welcome-banner">
          <strong>Sanal parayla öğren.</strong>
          <p>
            İşlemler kapanıştan yapılır; komisyon ve vergi yoktur. Veri ve
            senaryo kuralları Hakkında’da.
          </p>
          <div className="flex justify-between">
            <Link href="/hakkinda" className="text-link">
              Hakkında
            </Link>
            <button
              type="button"
              className="text-link"
              onClick={() =>
                update((s) => {
                  s.welcomeDismissed = true;
                  return s;
                })
              }
            >
              Anladım
            </button>
          </div>
        </aside>
      )}
      <TimeControls />
      {ready.length > 0 && (
        <Section title="Değerlendirmen hazır">
          {ready.slice(0, 2).map((d) => (
            <Row
              key={d.id}
              href={`/karar/${d.id}`}
              title={d.ticker}
              detail={
                d.demo ? (
                  <small className="demo-label">Demo kaydı</small>
                ) : undefined
              }
            />
          ))}
        </Section>
      )}
      <Section
        title="Yatırımlar"
        action={
          <Link className="text-link" href="/portfoy">
            Tümü
          </Link>
        }
      >
        <Row title="Nakit" value={money(state.account.cash, state.dataMode)} />
        {state.positions.length ? (
          state.positions.slice(0, 3).map((p) => {
            const value = positionValue(state, market, p.ticker),
              cost = p.lots.reduce((s, l) => s + l.quantity * l.price, 0);
            return (
              <Row
                key={p.ticker}
                href={`/hisse/${p.ticker}`}
                title={p.ticker}
                value={money(value, state.dataMode)}
                subvalue={<Change value={(value / cost - 1) * 100} />}
              />
            );
          })
        ) : (
          <Row href="/piyasalar" title="İlk işlemini dene" />
        )}
      </Section>
    </>
  );
}
