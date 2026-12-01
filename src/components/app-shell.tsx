"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, type ReactNode } from "react";
import { BookOpen, ChartNoAxesCombined, House, Wallet } from "lucide-react";
import { useLab } from "@/lib/store";
import { ErrorMessage, Logo } from "./ui";
export function AppShell({ children }: { children: ReactNode }) {
  const { state, market, ready, error, loading, editingBlocked, switchMode } =
      useLab(),
    path = usePathname(),
    router = useRouter();
  const needsOnboarding =
    ready && !editingBlocked && !state.user?.onboardingComplete;
  useEffect(() => {
    if (
      needsOnboarding &&
      path !== "/baslangic" &&
      path !== "/hakkinda" &&
      path !== "/ayarlar"
    )
      router.replace("/baslangic");
  }, [needsOnboarding, path, router]);
  const full =
    path === "/baslangic" ||
    path.startsWith("/islem/") ||
    path.startsWith("/hisse/");
  if (!ready)
    return (
      <div className="app">
        <div className="loading">
          <Logo />
          Deneme alanın hazırlanıyor…
        </div>
      </div>
    );
  if (editingBlocked)
    return (
      <div className="app">
        <main className="content">
          <h1 className="mt-8">Deneme alanı başka sekmede</h1>
          <ErrorMessage>{error}</ErrorMessage>
          <button className="button" onClick={() => window.location.reload()}>
            Yeniden dene
          </button>
        </main>
      </div>
    );
  if (
    market.dataMode !== state.dataMode ||
    market.asOf !== state.account.simulationDate
  )
    return (
      <div className="app">
        <div className="content">
          <div className="loading flex-col">
            <Logo />
            <p>
              {loading
                ? "Veri modu yükleniyor…"
                : "Veri görünümü hazırlanıyor…"}
            </p>
            <ErrorMessage>{error}</ErrorMessage>
            {error && (
              <button
                className="button"
                onClick={() => switchMode("fictional")}
              >
                Kurgusal moda dön
              </button>
            )}
          </div>
        </div>
      </div>
    );
  return (
    <div className="app">
      <main className="content" id="main">
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <Fragment key={state.dataMode}>{children}</Fragment>
      </main>
      {!full && !needsOnboarding && (
        <nav className="bottom-nav" aria-label="Ana gezinme">
          {[
            { href: "/", label: "Ana Sayfa", Icon: House },
            {
              href: "/piyasalar",
              label: "Piyasalar",
              Icon: ChartNoAxesCombined,
            },
            { href: "/portfoy", label: "Portföy", Icon: Wallet },
            { href: "/ogren", label: "Öğren", Icon: BookOpen },
          ].map(({ href, label, Icon }) => (
            <Link
              href={href}
              className={
                path === href || (href !== "/" && path.startsWith(href))
                  ? "active"
                  : ""
              }
              aria-current={path === href ? "page" : undefined}
              key={href}
            >
              <Icon size={21} strokeWidth={1.7} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
