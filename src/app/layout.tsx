import type { Metadata, Viewport } from "next";
import { StoreProvider } from "@/lib/store";
import { AppShell } from "@/components/app-shell";
import "./globals.css";
export const metadata: Metadata = {
  title: "Paper Invest Lab · Sanal yatırım ve öğrenme",
  robots: { index: false, follow: false },
  description:
    "Kararını kaydet, kendinden öğren. AD49F eğitim prototipi; gerçek para kullanılmaz.",
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body>
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
