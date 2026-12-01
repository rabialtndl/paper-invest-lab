"use client";
import Link from "next/link";
export default function ErrorScreen({ reset }: { reset: () => void }) {
  return (
    <div className="content">
      <h1>Bu görünüm açılamadı.</h1>
      <p className="notice">
        Yerel kayıtların silinmedi. Sayfayı tekrar deneyebilir veya Ana Sayfa’ya
        dönebilirsin.
      </p>
      <button className="button" onClick={reset}>
        Tekrar dene
      </button>
      <Link className="text-link block mt-5" href="/">
        Ana Sayfa’ya dön
      </Link>
    </div>
  );
}
