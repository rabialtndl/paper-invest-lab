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
import { portfolioValue, positionValue, dailyPortfolioPnl } from "@/lib/engine";
import { dateLabel, money, percent } from "@/lib/format";
import { homeSummary } from "@/lib/home-summary";
import { useExperiments } from "@/lib/backtest/client-store";
import { contextLine } from "@/lib/backtest/model";
import { useLearning } from "@/lib/learning/client-store";
import { pickDiverse } from "@/lib/explain/recommendations";
import {
  RecommendationRow,
  RULE_LABEL,
  useRecommendations,
} from "@/components/recommendation";

export function HomeScreen() {
  const { state, market, update } = useLab();
  const total = portfolioValue(state, market),
    pnl = total - state.account.startingBalance;
  const daily = dailyPortfolioPnl(state, market);
  const { ledger } = useExperiments();
  const learningStore = useLearning();
  const recs = useRecommendations();
  const summary = homeSummary(state, ledger, {
      ...learningStore,
      recommendations: recs,
    }),
    { ready, upcoming, strategies, learning, nextAction } = summary;
  const pct = (ratio: number) =>
    percent(ratio * 100, { minimumFractionDigits: 1 });
  return (
    <>
      <header className="home-header">
        <Link href="/" className="brand">
          <Logo />
          <span>Paper Invest Lab</span>
        </Link>
        <div className="tools">
          <SearchButton />
          <Link className="icon-button" href="/profil" aria-label="Profil">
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
      <section className="next-step" aria-label="Sıradaki adımın">
        <p className="next-step-label">Sıradaki adımın</p>
        <strong className="next-step-title">{nextAction.title}</strong>
        <small className="next-step-why">
          {nextAction.reason}
          {nextAction.demo && <span className="demo-label"> · Demo kaydı</span>}
        </small>
        {nextAction.recommendation && (
          <small className="next-step-source">
            {RULE_LABEL} · {nextAction.recommendation.from.label}
          </small>
        )}
        <PillLink href={nextAction.href}>{nextAction.cta}</PillLink>
      </section>
      {(() => {
        const evaluating =
          nextAction.kind === "evaluate" ? nextAction.href.replace("/karar/", "") : "";
        const list = pickDiverse(
          recs.filter(
            (r) =>
              r.id !== nextAction.recommendation?.id &&
              r.id !== `cikis:${evaluating}`,
          ),
          3,
        );
        return list.length ? (
          <Section title="Senin için öneriler">
            <p className="fine-print">
              Kayıtlarından kurallarla çıkarıldı; işlem ve testlerini engellemez.
            </p>
            {list.map((r) => (
              <RecommendationRow key={r.id} rec={r} />
            ))}
          </Section>
        ) : null;
      })()}
      <TimeControls />
      <Section title="Karar değerlendirmeleri">
        {ready.slice(0, 3).map((d) => (
          <Row
            key={d.id}
            href={`/karar/${d.id}`}
            title={`${d.ticker} · değerlendirmen hazır`}
            detail={
              <>
                Vade {dateLabel(d.reviewDate, state.dataMode)}
                {d.demo && <span className="demo-label"> · Demo kaydı</span>}
              </>
            }
          />
        ))}
        {upcoming.next ? (
          <Row
            href={`/karar/${upcoming.next.id}`}
            title={`${upcoming.count} karar vadesini bekliyor`}
            detail={`İlki ${upcoming.next.ticker} · ${dateLabel(upcoming.next.reviewDate, state.dataMode)}`}
          />
        ) : null}
        {!ready.length && !upcoming.next && (
          <Row
            title={
              summary.evaluated
                ? `${summary.evaluated} karar değerlendirildi`
                : "Henüz değerlendirilecek karar yok"
            }
            detail="Alım kararları vade gününde burada görünür"
          />
        )}
        {summary.evaluated > 0 && (ready.length > 0 || upcoming.next) && (
          <Row
            href="/portfoy?sekme=kararlar"
            title={`${summary.evaluated} karar değerlendirildi`}
          />
        )}
      </Section>
      <Section
        title="Strateji testleri"
        action={
          <Link className="text-link" href="/stratejiler">
            Tümü
          </Link>
        }
      >
        {strategies.latest ? (
          <>
            <Row
              href="/stratejiler"
              title={strategies.latest.signals}
              detail={
                <>
                  Son test · yıllık getiri
                  {strategies.demo && (
                    <span className="demo-label"> · Demo kaydı</span>
                  )}
                </>
              }
              value={pct(strategies.latest.strategyCagr)}
              subvalue={`SPY (S&P 500 fonu) ${pct(strategies.latest.spyCagr)}`}
            />
            <p className="fine-print">
              {contextLine(strategies.latest.experiment)}.{" "}
              Bugünkü S&amp;P 500 hisseleriyle test edildi. Geçmişte endeksten
              çıkan şirketler yok, bu yüzden getiri olduğundan yüksek
              görünebilir.
            </p>
          </>
        ) : null}
        <Row
          href="/stratejiler"
          title={
            strategies.locked
              ? [
                  `${strategies.tested} test tamamlandı`,
                  strategies.waitingForTest.length
                    ? `${strategies.waitingForTest.length} kural testi bekliyor`
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ")
              : "Henüz kilitlenmiş strateji yok"
          }
          detail={
            state.dataMode === "history"
              ? "Fikrini kurala çevir, geçmiş veride dene"
              : "Gerçek aylık ABD verisiyle test edilir; kurgusal portföyün değişmez"
          }
        />
      </Section>
      <Section title="Öğrenme">
        <Row
          href={
            learning.continueLesson
              ? `/ogren/${learning.continueLesson.id}`
              : "/ogren"
          }
          title={`${learning.completed}/${learning.total} konu tamamlandı · %${learning.percent}`}
          detail={
            learning.continueLesson
              ? `Sıradaki: ${learning.continueLesson.title} · ${learning.continueLesson.why}`
              : learning.completed === learning.total
                ? "Tüm konuları bitirdin"
                : "Bir konuyla başla"
          }
        />
      </Section>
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
