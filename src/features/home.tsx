"use client";
import Link from "next/link";
import { Settings2, Wallet, ArrowUpRight, BookOpen } from "lucide-react";
import {
  Change,
  DataBadge,
  DataNote,
  Logo,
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
  quantityHeld,
} from "@/lib/engine";
import { money, number } from "@/lib/format";
import { lessons, lessonForDecision } from "@/lib/lessons";

export function HomeScreen() {
  const { state, market, update } = useLab(),
    total = portfolioValue(state, market),
    pnl = total - state.account.startingBalance;
  const ready = state.decisions.filter(
    (d) =>
      isReady(state, d) &&
      !state.evaluations.find((e) => e.decisionId === d.id)?.savedAt,
  );
  const completed = state.lessonProgress.filter((l) => l.completedAt).length;
  const nextLesson = ready.length
    ? lessonForDecision(ready[0])
    : (lessons.find(
        (l) =>
          !state.lessonProgress.find((p) => p.lessonId === l.id)?.completedAt,
      ) ?? lessons[0]);
  const daily = state.positions.reduce((sum, p) => {
    const c = market.companies.find((c) => c.ticker === p.ticker);
    if (!c) return sum;
    return (
      sum +
      positionValue(state, market, p.ticker) *
        (1 - c.previousQuote.adjustedClose / c.quote.adjustedClose)
    );
  }, 0);
  return (
    <>
      <header className="home-header">
        <Link href="/" className="brand">
          <Logo />
          <span>Karar Atölyesi</span>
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
        <p className="hero-label">
          Sanal portföy <span className="tag">Sanal para</span>
        </p>
        <div className="hero-value">{money(total, state.dataMode)}</div>
        <p className="text-xs">
          <Change
            value={total - daily > 0 ? (daily / (total - daily)) * 100 : 0}
            amount={money(daily, state.dataMode)}
          />{" "}
          <span className="muted">Günlük</span>
        </p>
        <p className="hero-sub">
          Toplam{" "}
          <Change
            value={(pnl / state.account.startingBalance) * 100}
            amount={money(pnl, state.dataMode)}
          />{" "}
          · başlangıçtan beri
        </p>
        {state.dataMode === "history" && (
          <p className="muted text-xs mt-2">
            Temettüler getiriye dahil, nakit olarak eklenmez.
          </p>
        )}
        <div className="actions">
          <PillLink href="/piyasalar?arama=1">Sanal al-sat</PillLink>
          <PillLink href="/portfoy?sekme=kararlar" secondary>
            Kararlarım
          </PillLink>
          <PillLink href="/ogren" secondary>
            Öğren
          </PillLink>
        </div>
      </div>
      {!state.welcomeDismissed && (
        <div className="welcome-banner">
          <h3>
            {money(state.account.startingBalance, state.dataMode)} sanal bakiyen
            hazır.
          </h3>
          <p>
            Şirketi keşfet, gerekçeni kaydet, zamanı gelince kendi kararından
            öğren.
          </p>
          <div className="flex items-center justify-between">
            <Link className="text-link" href="/piyasalar">
              İlk hisseni keşfet →
            </Link>
            <button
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
        </div>
      )}
      <TimeControls />
      <Row
        title="Sanal nakit"
        value={money(state.account.cash, state.dataMode)}
        icon={<Wallet size={17} />}
      />
      <Section
        title="Yatırımlar"
        action={
          <Link className="text-link" href="/portfoy">
            Tümü
          </Link>
        }
      >
        {state.positions.length ? (
          state.positions.slice(0, 3).map((p) => {
            const q = quantityHeld(state, p.ticker),
              v = positionValue(state, market, p.ticker),
              cost = p.lots.reduce((s, l) => s + l.quantity * l.price, 0);
            return (
              <Row
                key={p.ticker}
                href={`/hisse/${p.ticker}`}
                title={p.ticker}
                detail={`${q} lot · ${money(market.companies.find((c) => c.ticker === p.ticker)!.quote.close, state.dataMode)}`}
                value={money(v, state.dataMode)}
                subvalue={<Change value={(v / cost - 1) * 100} />}
                icon={p.ticker.slice(0, 2)}
              />
            );
          })
        ) : (
          <Row
            href="/piyasalar"
            title="Şirketlerle tanış"
            detail="İlk sanal işlemin henüz yok"
            icon={<ArrowUpRight size={18} />}
          />
        )}
      </Section>
      <Section
        title="Kararların"
        action={
          <Link className="text-link" href="/portfoy?sekme=kararlar">
            Tümü
          </Link>
        }
      >
        {ready.length ? (
          ready
            .slice(0, 3)
            .map((d) => (
              <Row
                key={d.id}
                href={`/karar/${d.id}`}
                title={d.ticker}
                detail="Değerlendirme hazır · 2 dk"
                icon={d.ticker.slice(0, 2)}
              />
            ))
        ) : (
          <p className="muted text-xs border-y border-(--border) py-5">
            Şu anda bekleyen bir değerlendirme yok. Alım kararların vadesinde
            burada görünecek.
          </p>
        )}
      </Section>
      <Section
        title="Öğrenme"
        action={
          <small>
            {number(completed, 0)} / {lessons.length} konu
          </small>
        }
      >
        <div className="progress-track">
          <span style={{ width: `${(completed / lessons.length) * 100}%` }} />
        </div>
        <Row
          href={`/ogren/${nextLesson.id}${ready[0] ? `?karar=${ready[0].id}` : ""}`}
          title={nextLesson.title}
          detail={`Sıradaki konu · ${nextLesson.duration}`}
          icon={<BookOpen size={18} />}
        />
      </Section>
      <DataNote />
      <Link href="/hakkinda" className="text-link inline-block mt-3">
        Hakkında, veri kaynağı ve uyarılar
      </Link>
    </>
  );
}
