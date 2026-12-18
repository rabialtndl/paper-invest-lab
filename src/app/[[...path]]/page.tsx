"use client";
import { Suspense, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { HomeScreen } from "@/features/home";
import { MarketScreen, StockScreen } from "@/features/market";
import { TradeScreen, TradeDone } from "@/features/trade";
import { PortfolioScreen, DecisionScreen } from "@/features/portfolio";
import { LearnScreen, LessonScreen } from "@/features/learn";
import { StrategyLabScreen } from "@/features/strategy-lab";
import { OnboardingScreen } from "@/features/onboarding";
import { AboutScreen, SettingsScreen } from "@/features/about";
import { ProfileScreen } from "@/features/profile";
import { legacyTarget } from "@/lib/routes";
import { Header, PillLink } from "@/components/ui";
function Redirect({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(to + window.location.search);
  }, [router, to]);
  return <p className="loading">Yönlendiriliyor…</p>;
}
function Screen() {
  const params = useParams<{ path?: string[] }>(),
    p = params.path ?? [];
  const legacy = legacyTarget(p);
  if (legacy) return <Redirect to={legacy} />;
  switch (p[0]) {
    case undefined:
      return <HomeScreen />;
    case "baslangic":
      return <OnboardingScreen />;
    case "piyasalar":
      return <MarketScreen />;
    case "hisse":
      return <StockScreen key={p[1]} ticker={p[1] ?? ""} />;
    case "islem":
      return p[1] === "tamam" ? (
        <TradeDone id={p[2] ?? ""} />
      ) : (
        <TradeScreen
          key={p.join("/")}
          ticker={p[1] ?? ""}
          side={p[2] === "sell" ? "sell" : "buy"}
          step={p[3] ?? "emir"}
        />
      );
    case "portfoy":
      return <PortfolioScreen />;
    case "karar":
      return <DecisionScreen key={p[1]} id={p[1] ?? ""} />;
    case "stratejiler":
      return <StrategyLabScreen />;
    case "profil":
      return <ProfileScreen />;
    case "ogren":
      return p[1] ? (
        <LessonScreen key={p[1]} id={p[1]} />
      ) : (
        <LearnScreen />
      );
    case "ayarlar":
      return <SettingsScreen />;
    case "hakkinda":
      return <AboutScreen />;
    default:
      return (
        <>
          <Header title="Sayfa bulunamadı" />
          <PillLink href="/">Ana Sayfa’ya dön</PillLink>
        </>
      );
  }
}
export default function Page() {
  return (
    <Suspense fallback={<p className="loading">Sayfa hazırlanıyor…</p>}>
      <Screen />
    </Suspense>
  );
}
