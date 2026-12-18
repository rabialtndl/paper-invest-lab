"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, type ReactNode } from "react";
import {
  BookOpen,
  ChartNoAxesCombined,
  FlaskConical,
  House,
  UserRound,
} from "lucide-react";
import { useLab } from "@/lib/store";
import { ErrorMessage, Logo } from "./ui";
export const NAV = [
  { href: "/", label: "Ana Sayfa", Icon: House },
  { href: "/piyasalar", label: "Piyasalar", Icon: ChartNoAxesCombined },
  { href: "/stratejiler", label: "Stratejiler", Icon: FlaskConical },
  { href: "/ogren", label: "Öğren", Icon: BookOpen },
  { href: "/profil", label: "Profil", Icon: UserRound },
] as const;
/** Portföy, karar, ayarlar ve hakkında sayfaları Profil sekmesinin altındadır. */
export function isActiveTab(href: string, path: string) {
  if (href === "/") return path === "/";
  if (href === "/profil")
    return ["/profil", "/portfoy", "/karar", "/ayarlar", "/hakkinda"].some(
      (p) => path === p || path.startsWith(p + "/"),
    );
  if (href === "/piyasalar")
    return path.startsWith("/piyasalar") || path.startsWith("/hisse");
  return path === href || path.startsWith(href + "/");
}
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
          {NAV.map(({ href, label, Icon }) => {
            const active = isActiveTab(href, path);
            return (
              <Link
                href={href}
                className={active ? "active" : ""}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                key={href}
              >
                <Icon size={20} strokeWidth={1.8} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
