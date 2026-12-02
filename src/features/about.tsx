"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  DataBadge,
  DataNote,
  ErrorMessage,
  Field,
  Header,
  Row,
  Section,
  Sheet,
  Choices,
} from "@/components/ui";
import { TimeControls } from "@/components/time-controls";
import { DemoControls } from "./demo-controls";
import { useLab } from "@/lib/store";
import { dateLabel, money } from "@/lib/format";
import { START_MIN, START_MAX } from "@/lib/history/access";
import type { DataMode } from "@/lib/model";
import {
  FICTIONAL_START_DATE,
  FICTIONAL_END_DATE,
} from "@/lib/fictional-scenario";

export function SettingsScreen() {
  const { state, switchMode, setStartDate } = useLab(),
    router = useRouter(),
    [date, setDate] = useState(state.account.initialDate),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false);
  const switchTo = (mode: DataMode) => {
    if (mode !== state.dataMode) {
      switchMode(mode);
      router.replace("/");
    }
  };
  return (
    <>
      <Header title="Profil ve Ayarlar" />
      <DataBadge />
      <Row
        title="Yerel demo profili"
        value={state.user?.name ?? "Henüz oluşturulmadı"}
      />
      <Section title="Veri modu">
        <Sheet label="Modlar nasıl ayrılır?" icon>
          <p>
            Mod değiştirmek tüm bağlamı değiştirir. Her modun hesabı, işlemleri,
            kararları, dersleri ve aramaları ayrıdır; kayıtların diğer modda
            korunur.
          </p>
        </Sheet>
        <Choices
          label="Çalışma alanı"
          value={state.dataMode}
          options={
            [
              ["fictional", "Kurgusal piyasa"],
              ["history", "Gerçek geçmiş"],
            ] as const
          }
          onChange={(mode) => switchTo(mode)}
        />
      </Section>
      <Row
        title="Başlangıç sanal bakiyesi"
        value={money(state.account.startingBalance, state.dataMode)}
      />
      <Row
        title="Başlangıç tarihi"
        value={dateLabel(state.account.initialDate, state.dataMode)}
      />
      {state.dataMode === "history" && (
        <>
          <Field
            label="Başlangıç tarihi"
            hint="İzin verilen aralık: 04.01.2016–28.11.2025. Başlamış hesabın tarihi değiştirilmez; zamanı yalnız ileri alabilirsin."
          >
            <input
              type="date"
              min={START_MIN}
              max={START_MAX}
              disabled={Boolean(
                state.user?.onboardingComplete || state.trades.length,
              )}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
          {!state.user?.onboardingComplete && !state.trades.length && (
            <Button
              onClick={() =>
                void setStartDate(date)
                  .then(() => setSaved(true))
                  .catch((e) => setError(e.message))
              }
            >
              Başlangıç tarihini kaydet
            </Button>
          )}
          {saved && <p className="notice">Başlangıç tarihi kaydedildi.</p>}
        </>
      )}
      <TimeControls />
      <DemoControls />
      {state.dataMode === "history" && <DemoControls lab />}
      <ErrorMessage>{error}</ErrorMessage>
      <Section title="Bilgi">
        <Row href="/hakkinda" title="Hakkında, Veri Kaynağı ve Uyarılar" />
      </Section>
      <DataNote />
    </>
  );
}
export function AboutScreen() {
  const { state } = useLab();
  return (
    <>
      <Header title="Hakkında" />
      <DataBadge />
      <p className="eyebrow">AD49F · ÖĞRENME PROTOTİPİ</p>
      <h2 className="mt-3">Kendi kararından öğren.</h2>
      <p className="stock-description mt-4">
        Paper Invest Lab, sanal parayla deneme yapmak, gerekçeni kaydetmek ve
        sonra o karara geri dönmek için bir öğrenci dönem projesidir.
      </p>
      <Section title="Veri kaynağı ve zaman">
        {state.dataMode === "fictional" ? (
          <>
            <h3 className="mb-3">Kurgusal senaryo</h3>
            <p className="stock-description">
              Tüm şirketler, günlük kapanışlar, haberler ve karşılaştırma
              endeksi öğrenme amacıyla önceden yazılmıştır; gerçek olay, canlı
              veri veya fiyat tahmini değildir. Üç şirketin ve endeksin farklı
              yolları yalnız seçili güne kadar gösterilir. Şirketlerin temel
              verileri sabit kurgusal örneklerdir.
            </p>
            <p className="stock-description mt-4">
              Mumların açılış, yüksek ve düşük değerleri deterministik çizim
              verisidir; gün 0–180 kapanışları aynıdır. Gün −90…−1, grafikte
              “Senaryo öncesi” olarak işaretlidir: işlem yapılamaz; getirilere,
              karşılaştırma endeksine veya değerlendirme vadesine girmez. Saat
              gün 0’da başlar.
            </p>
            <p className="stock-description mt-4">
              Başlangıç: {dateLabel(FICTIONAL_START_DATE, "fictional")}.
              <br />
              Bitiş: {dateLabel(FICTIONAL_END_DATE, "fictional")}.
              <br />
              Bu yazılı serilerde günlerin yaklaşık %43–45’i düşüş içerir;
              hiçbir günlük hareketin mutlak değeri %10’u aşmaz. ANDMK ve
              endekste yükselişin yanında kısa geri çekilmeler de vardır.
              KRDEN’in kurgusal faiz artışına tepkisi tek günle sınırlı
              değildir.
            </p>
            <p className="stock-description mt-4">
              Zamanı yalnız sen ilerletirsin; gerçek takvim beklenmez. Hafta
              sonları bir sonraki senaryo gününe geçer; gerçek borsa tatilleri
              modellenmez. Günlük kapanıştan işlem yapılır. Vadesi senaryo
              sonunu aşan kararlar son işlem gününde değerlendirmeye açılır.
              Kurgusal endeks aynı dönemi karşılaştırır; yatırım önerisi
              değildir.
            </p>
            <p className="stock-description mt-4">
              Salt okunur görünüm fiyatları ve haberleri yalnız seçili senaryo
              gününe kadar döndürür. Gelecek kayıtlar topluca tarayıcıya
              gönderilmez. Yerel tarihi kasıtlı değiştirmeyi önleyen bir
              güvenlik sınırı değildir.
            </p>
          </>
        ) : (
          <>
            <p className="stock-description">
              Bu mod, AD49F ders veri kopyasının 40 ABD hissesini içerir: 2 Ocak
              2015–27 Kasım 2026. Statik bir kopyadır; canlı değildir. Fiyatlar
              Yahoo Finance üzerinden alınan ders veri kümesinden, finansal
              bilgiler SEC EDGAR kayıtlarından gelir. Uygulama gerçek piyasa
              API’sine bağlanmaz.
            </p>
            <p className="stock-description mt-4">
              Mumlar ders kopyasındaki bölünmeye göre düzeltilmiş açılış,
              yüksek, düşük ve kapanışı kullanır; simülasyon tarihinden sonrası
              gösterilmez. Getiri ve portföy değerlerinin adj_close temeli
              değişmez.
            </p>
            <p className="stock-description mt-4">
              Hayatta kalan şirket yanılgısı: yalnız bugünkü S&amp;P 500 üyeleri
              vardır. Geçmişte kapanan veya endeksten çıkan şirketler kapsam
              dışındadır. Bu seçimin geçmiş sonuçları olduğundan farklı
              gösterebileceğini unutma.
            </p>
            <p className="stock-description mt-4">
              Görünüm simülasyon tarihine kadar kesilir; finansal bilgilerde
              açıklanma tarihi esas alınır. Amaç yanlışlıkla geleceği görmeyi
              önlemektir; kullanıcı tarafından değiştirilebilen yerel tarih,
              kasıtlı geleceğe erişimi engelleyen bir güvenlik sınırı değildir.
            </p>
          </>
        )}
      </Section>
      {state.dataMode === "history" && (
        <Section title="Strateji Laboratuvarı">
          <p className="stock-description">
            Öğren içindeki laboratuvar, iki sanal portföyden ve simülasyon
            saatinden bağımsızdır. 503 hisselik güncel evrenin aylık geçmişini
            kullanır; canlı değildir. Finansallar açıklanma ayından sonraki
            sinyal ayında kullanılabilir. Keşif yeterli veriyle başlar, eksik
            aylar risksiz getiriyle doldurulmaz. Test dönemi kural
            kilitlendikten sonra açılır.
          </p>
          <p className="stock-description mt-4">
            Portföy işlemlerinin aksine, laboratuvarda seçilen işlem maliyeti
            (varsayılan her alış/satış yönünde 10 baz puan) hesaplanır. Güncel
            evren yanlılığı düzeltilmez; bütün sonuçlarda yanlılık paneli
            vardır. Kazanç verimi veri kalitesi nedeniyle çıkarıldı. Son ayın
            veya geleceğin hisse seçimleri gösterilmez. Yerel deney kayıtları
            kimlik doğrulamalı veya hileye kapalı değildir.
          </p>
        </Section>
      )}
      <Section title="Sanal işlem kuralları">
        <p className="stock-description">
          {state.dataMode === "history"
            ? "Yalnız tam hisseyle"
            : "Yalnız tam lotla"}{" "}
          işlem yapılır. Komisyon ve vergi uygulanmaz. Satışlar en eski açık
          alımla eşleştirilir (FIFO). Gerekçe ve değerlendirme vadesi olmadan
          işlem tamamlanmaz; onaylanan gerekçe değiştirilemez.
        </p>
        {state.dataMode === "history" && (
          <p className="stock-description mt-4">
            İşlemler simülasyon gününün kapanış fiyatından yapılır. Değer ve
            getiri, alım gününden itibaren düzeltilmiş fiyat oranıyla
            hesaplanır; temettüler getiriye dahildir, nakde eklenmez. Satılan
            hisselerin düzeltilmiş getiri farkı toplam değerde korunur;
            harcanabilir nakit değildir. Karşılaştırma, aynı dönemdeki 40
            hissenin getirilerinin eşit ağırlıklı ortalamasıdır; bir portföy
            önerisi değildir.
          </p>
        )}
      </Section>
      <Section title="Prototip sınırları">
        <p className="stock-description">
          Gerçek kimlik doğrulaması, cihazlar arası eşitleme, bildirimler ve
          otomatik haber çevirisi yoktur. Ders eşlemesi yapay zekâ değil, kaynak
          / çıkış planı / pozisyon payı kontrol maddelerine dayanan basit bir
          kuraldır. Hukuki metinler ve karar kalitesi maddeleri doğrulanmış bir
          ürün değerlendirmesi değildir.
        </p>
      </Section>
      <Section title="Yatırım tavsiyesi değildir">
        <p className="stock-description">
          Yalnız eğitim amaçlıdır. Gerçek para, gerçek emir veya aracı kurum
          bağlantısı yoktur. Al, sat, tut önerisi, fiyat tahmini veya gerekçenin
          doğru olduğuna dair sistem yargısı sunulmaz. Finansal sonuç ve kendi
          karar değerlendirmen ayrı tutulur.
        </p>
      </Section>
      <Section title="Verilerin nerede?">
        <p className="stock-description">
          Her veri modundaki hesabın ve kararların yalnız bu tarayıcının
          localStorage alanında saklanır. Başka cihazda görünmez; tarayıcı
          verileri silinirse kaybolur. Kaynak bağlantılarını açtığında ilgili
          üçüncü taraf siteye gidersin.
        </p>
      </Section>
      <DataNote />
    </>
  );
}
