"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X, Clock3 } from "lucide-react";
import {
  Button,
  Chart,
  Change,
  CompanyRow,
  DataBadge,
  DataNote,
  Empty,
  Header,
  Info,
  PillLink,
  Row,
  Section,
} from "@/components/ui";
import { useLab } from "@/lib/store";
import { money, dateLabel, number, quantityUnit } from "@/lib/format";
import { isReady, positionValue, quantityHeld } from "@/lib/engine";
import { matchesCompany } from "@/lib/search";

export function MarketScreen() {
  const { state, market, update } = useLab(),
    search = useSearchParams(),
    router = useRouter();
  const [query, setQuery] = useState("");
  const searching = search.get("arama") === "1";
  const results = market.companies.filter((c) => matchesCompany(c, query));
  const open = (ticker: string) => {
    update((s) => {
      s.recentSearches = [
        ticker,
        ...s.recentSearches.filter((x) => x !== ticker),
      ].slice(0, 6);
      return s;
    });
    router.push(`/hisse/${ticker}`);
  };
  return (
    <>
      <Header title="Piyasalar" back={false} />
      <DataBadge />
      <Link href="/piyasalar?arama=1" className="search-input">
        <Search size={18} />
        <span className="muted text-sm py-3">Hisse veya şirket ara</span>
      </Link>
      <Section
        title={
          state.dataMode === "fictional"
            ? "Kurgusal şirketler"
            : "ABD şirketleri"
        }
      >
        <p className="muted text-xs mb-4">
          {market.companies.length} şirket · alfabetik liste ·{" "}
          {dateLabel(state.account.simulationDate, state.dataMode)}
        </p>
        {[...market.companies]
          .sort((a, b) => a.ticker.localeCompare(b.ticker))
          .map((c) => (
            <CompanyRow key={c.ticker} company={c} />
          ))}
      </Section>
      <DataNote />
      {searching && (
        <div
          className="search-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Hisse arama"
        >
          <div className="search-heading">
            <div className="search-input grow">
              <Search size={19} />
              <input
                autoFocus
                aria-label="Hisse veya şirket ara"
                placeholder="Hisse veya şirket ara"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button
              className="icon-button"
              aria-label="Aramayı kapat"
              onClick={() => router.replace("/piyasalar")}
            >
              <X size={21} />
            </button>
          </div>
          <DataBadge />
          {!query && state.recentSearches.length > 0 && (
            <Section title="Son aramalar">
              {state.recentSearches.map((t) => (
                <Row
                  key={t}
                  title={t}
                  onClick={() => open(t)}
                  icon={<Clock3 size={17} />}
                />
              ))}
            </Section>
          )}
          <Section title={query ? "Arama sonuçları" : "Şirketler"}>
            {results.length ? (
              results.map((c) => (
                <Row
                  key={c.ticker}
                  title={c.ticker}
                  detail={c.name}
                  value={money(c.quote.close, state.dataMode)}
                  onClick={() => open(c.ticker)}
                />
              ))
            ) : (
              <Empty title="Sonuç bulunamadı">
                Şirket adını veya kodunu farklı yazmayı dene.
              </Empty>
            )}
          </Section>
        </div>
      )}
    </>
  );
}
export function StockScreen({ ticker }: { ticker: string }) {
  const { state, market } = useLab(),
    [range, setRange] = useState(30);
  const company = market.companies.find((c) => c.ticker === ticker);
  if (!company)
    return (
      <>
        <Header title="Hisse bulunamadı" />
        <Empty
          title="Bu modda veri yok"
          action={<PillLink href="/piyasalar">Piyasalara dön</PillLink>}
        >
          Hisse bu veri modunda yer almıyor veya bu tarihte fiyatı yok.
        </Empty>
      </>
    );
  const held = quantityHeld(state, ticker),
    position = state.positions.find((p) => p.ticker === ticker);
  const cost =
      position?.lots.reduce((s, l) => s + l.quantity * l.price, 0) ?? 0,
    value = positionValue(state, market, ticker);
  const buys = state.decisions.filter(
    (d) => d.ticker === ticker && d.side === "buy",
  );
  const series = company.series.slice(-range);
  return (
    <>
      <Header title={ticker} eyebrow={company.name} />
      <DataBadge />
      <div className="stock-price">
        {money(company.quote.close, state.dataMode)}
      </div>
      <p className="text-xs">
        <Change
          value={(company.quote.close / company.previousQuote.close - 1) * 100}
        />{" "}
        <span className="muted">
          son işlem günü · {dateLabel(company.quote.date, state.dataMode)}
        </span>
      </p>
      <Chart
        series={series}
        cost={held ? cost / held : undefined}
        mode={state.dataMode}
      />
      <div className="chips">
        {[
          [7, "1H"],
          [30, "1A"],
          [90, "3A"],
          [252, "1Y"],
        ].map(([n, label]) => (
          <button
            key={n}
            className={range === n ? "selected" : ""}
            onClick={() => setRange(Number(n))}
          >
            {label}
          </button>
        ))}
      </div>
      {held > 0 && (
        <p className="muted text-xs">
          Kesikli çizgi: ortalama maliyetin {money(cost / held, state.dataMode)}
        </p>
      )}
      <Section
        title="Sanal pozisyonum"
        action={
          <Link className="text-link" href="/portfoy?sekme=kararlar">
            İşlemler
          </Link>
        }
      >
        {held ? (
          <>
            <Row
              title={`${number(held, 0)} ${quantityUnit(state.dataMode)}`}
              value={money(value, state.dataMode)}
              subvalue={
                <Change
                  value={(value / cost - 1) * 100}
                  amount={money(value - cost, state.dataMode)}
                />
              }
            />
            <Row
              title="Ortalama maliyet"
              value={money(cost / held, state.dataMode)}
            />
            <Row title="Toplam maliyet" value={money(cost, state.dataMode)} />
            {state.dataMode === "history" && (
              <p className="muted text-xs mt-3">
                Pozisyon değeri düzeltilmiş getiriyle hesaplanır.
              </p>
            )}
          </>
        ) : (
          <p className="notice">
            Bu hissede sanal pozisyonun yok. Alım yaptığında{" "}
            {state.dataMode === "history" ? "hisselerin" : "lotların"}, ortalama
            maliyetin ve gerekçen burada görünür.
          </p>
        )}
      </Section>
      {buys.length > 0 && (
        <Section
          title="Alım gerekçelerin"
          action={<small>{buys.length} alım</small>}
        >
          {buys.map((d, i) => {
            const t = state.trades.find((t) => t.id === d.tradeId)!;
            return (
              <article className="reason-entry" key={d.id}>
                <div className="flex justify-between gap-3">
                  <strong className="text-sm">
                    {i + 1}. alım ·{" "}
                    {dateLabel(d.simulationDate, state.dataMode)}
                  </strong>
                  <small>
                    {t.quantity} {quantityUnit(state.dataMode)}
                  </small>
                </div>
                <span className="tag inline-block mt-3">{d.reasonType}</span>
                <p>“{d.reason}”</p>
                <small>
                  Vade: {d.horizon} gün · Güven: {d.confidence}/5
                </small>
                <Link className="text-link" href={`/karar/${d.id}`}>
                  {isReady(state, d)
                    ? "Değerlendirme hazır"
                    : "Kararı aç · " +
                      dateLabel(d.reviewDate, state.dataMode)}{" "}
                  →
                </Link>
              </article>
            );
          })}
        </Section>
      )}
      <Section title="Şirket hakkında">
        <p className="stock-description">{company.description}</p>
        {company.metrics.map((m) => (
          <Info
            key={m.label}
            title={`${m.label} · ${m.value === null ? (m.display ?? "Veri yok") : `${number(m.value)} ${m.suffix}`}`}
          >
            {m.explanation}
          </Info>
        ))}
      </Section>
      {state.dataMode === "fictional" && (
        <Section title="Kurgusal haberler">
          {company.news.length ? (
            company.news.map((news) => (
              <article className="list-row" key={news.published}>
                <span className="grow">
                  <strong>{news.title}</strong>
                  <small className="block mt-1">
                    Kurgusal haber · {dateLabel(news.published, state.dataMode)}
                  </small>
                </span>
              </article>
            ))
          ) : (
            <p className="notice" data-testid="empty-news">
              Bu senaryo gününe kadar yayımlanmış kurgusal haber yok.
            </p>
          )}
        </Section>
      )}
      {state.dataMode === "history" && (
        <Section title="Haberler">
          {company.news.length ? (
            <>
              <p className="notice">
                Türkçe başlık çevirisi bu prototipte yok. Yalnız yayın zamanı ve
                kaynak bağlantısı gösterilir; başlığı kaynağında okuyabilirsin.
              </p>
              {company.news.map((n, i) => (
                <a
                  key={`${n.url}-${i}`}
                  href={n.url}
                  target="_blank"
                  rel="noreferrer"
                  className="list-row"
                >
                  <span className="grow">
                    <strong>{ticker} hakkında yayımlanmış haber</strong>
                    <small className="block mt-1">
                      {n.publisher} · {dateLabel(n.published, state.dataMode)}
                    </small>
                  </span>
                  <span className="text-link">Kaynak ↗</span>
                </a>
              ))}
            </>
          ) : (
            <p className="notice" data-testid="empty-news">
              Bu simülasyon tarihine kadar yayımlanmış haber yok.
            </p>
          )}
        </Section>
      )}
      <DataNote />
      <div className="sticky-actions">
        {held ? (
          <PillLink href={`/islem/${ticker}/sell/emir`} secondary>
            Sanal sat
          </PillLink>
        ) : (
          <Button secondary disabled>
            Satılacak {quantityUnit(state.dataMode)} yok
          </Button>
        )}
        <PillLink href={`/islem/${ticker}/buy/emir`}>Sanal al</PillLink>
      </div>
    </>
  );
}
