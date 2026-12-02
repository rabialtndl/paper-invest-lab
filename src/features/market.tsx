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
  MoneyValue,
  PillLink,
  Row,
  Section,
  Sheet,
} from "@/components/ui";
import { useLab } from "@/lib/store";
import { money, dateLabel, number, percent, quantityUnit } from "@/lib/format";
import { positionValue, quantityHeld } from "@/lib/engine";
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
    router = useRouter();
  const [range, setRange] = useState(30);
  const company = market.companies.find((c) => c.ticker === ticker);
  if (!company)
    return (
      <>
        <Header title="Hisse bulunamadı" />
        <PillLink href="/piyasalar">Piyasalara dön</PillLink>
      </>
    );
  const held = quantityHeld(state, ticker);
  const position = state.positions.find((p) => p.ticker === ticker);
  const cost =
    position?.lots.reduce((sum, lot) => sum + lot.quantity * lot.price, 0) ?? 0;
  const value = positionValue(state, market, ticker);
  const buys = state.decisions.filter(
    (d) => d.ticker === ticker && d.side === "buy",
  );
  const news = (item: (typeof company.news)[number]) => (
    <article key={item.published} className="news-item">
      <strong>{item.title}</strong>
      <small>
        {item.publisher} · {dateLabel(item.published, state.dataMode)}
      </small>
      {item.url && (
        <a
          className="text-link"
          href={item.url}
          target="_blank"
          rel="noreferrer"
        >
          Kaynağı aç ↗
        </a>
      )}
    </article>
  );
  return (
    <>
      <Header title={ticker} eyebrow={company.name} />
      <DataBadge />
      <div className="stock-price">
        <MoneyValue value={company.quote.close} mode={state.dataMode} />
      </div>
      <p className="text-xs">
        <Change
          value={(company.quote.close / company.previousQuote.close - 1) * 100}
        />{" "}
        <span className="muted">
          {dateLabel(company.quote.date, state.dataMode)}
        </span>
      </p>
      <Chart
        series={company.series.slice(-range)}
        candles={company.candles?.slice(-range)}
        cost={held ? cost / held : undefined}
        mode={state.dataMode}
      />
      <div className="chart-toolbar">
        <div className="chips">
          {[
            [7, "1H"],
            [30, "1A"],
            [90, "3A"],
            [252, "1Y"],
          ].map(([n, label]) => (
            <button
              type="button"
              key={n}
              className={range === n ? "selected" : ""}
              aria-pressed={range === n}
              onClick={() => setRange(Number(n))}
            >
              {label}
            </button>
          ))}
        </div>
        <Sheet label="Grafik" icon>
          <p>
            Mumlar bölünmeye göre düzeltilmiş açılış, yüksek, düşük ve kapanışı
            gösterir. Getiri ve portföy değerleri temettüleri de içeren
            adj_close oranıyla hesaplanır. Kesikli çizgi ortalama maliyetindir.
          </p>
          {state.dataMode === "fictional" && (
            <p>
              Gri alan: Senaryo öncesi, gün −90…−1. Yalnız grafik içindir;
              işlem, getiri, endeks veya değerlendirmelere katılmaz. Saat gün
              0’da başlar.
            </p>
          )}
        </Sheet>
      </div>
      <Section title="Pozisyon">
        {held ? (
          <>
            <Row
              title="Miktar"
              value={number(held, 0) + " " + quantityUnit(state.dataMode)}
            />
            <Row title="Ortalama" value={money(cost / held, state.dataMode)} />
            <Row
              title="Değer"
              value={money(value, state.dataMode)}
              subvalue={<Change value={(value / cost - 1) * 100} />}
            />
          </>
        ) : (
          <p className="muted text-sm">Pozisyonun yok.</p>
        )}
      </Section>
      <Section title="Şirket">
        {company.metrics.map((metric, index) => (
          <Info
            key={metric.label}
            title={
              ["Satış büyümesi", "Kâr marjı", "Borç/özkaynak", "F/K"][index] +
              " · " +
              (metric.value === null
                ? (metric.display ?? "Veri yok")
                : metric.suffix === "%"
                  ? percent(metric.value, { signed: false })
                  : number(metric.value) + " " + metric.suffix)
            }
          >
            {metric.explanation}
          </Info>
        ))}
        <Sheet label="Şirket hakkında">
          <p>{company.description}</p>
          {buys.map((d) => (
            <Row
              key={d.id}
              href={"/karar/" + d.id}
              title="Alım gerekçen"
              detail={dateLabel(d.simulationDate, state.dataMode)}
            />
          ))}
        </Sheet>
      </Section>
      <Section title="Haber">
        {company.news.length ? (
          <>
            <article className="news-item">
              <strong>{company.news[0].title}</strong>
              <small>
                {state.dataMode === "fictional"
                  ? "Kurgusal haber"
                  : company.news[0].publisher}
              </small>
            </article>
            <Sheet label="Haberler">{company.news.map(news)}</Sheet>
          </>
        ) : (
          <p className="muted text-xs" data-testid="empty-news">
            Bu simülasyon tarihine kadar yayımlanmış haber yok.
          </p>
        )}
      </Section>
      <div className="sticky-actions">
        <Button
          secondary
          disabled={!held}
          onClick={() => router.push("/islem/" + ticker + "/sell/emir")}
        >
          Sanal sat
        </Button>
        <PillLink href={"/islem/" + ticker + "/buy/emir"}>Sanal al</PillLink>
      </div>
    </>
  );
}
