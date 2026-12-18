"use client";
import {
  BookOpen,
  FileText,
  Info,
  Settings2,
  Wallet,
} from "lucide-react";
import { DataBadge, Header, Row, Section } from "@/components/ui";
import { useLab } from "@/lib/store";
import { portfolioValue } from "@/lib/engine";
import { money } from "@/lib/format";
import { TOPICS } from "@/lib/learning/topics";
import { legacyCompleted, progressSummary } from "@/lib/learning/progress";
import { useLearning } from "@/lib/learning/client-store";

/** v9 Profil: hesabın, kararların, ayarlar ve veri kaynakları tek yerde. */
export function ProfileScreen() {
  const { state, market } = useLab();
  const total = portfolioValue(state, market);
  const { store, legacy } = useLearning();
  const learning = progressSummary(
    store,
    TOPICS.map((t) => t.id),
    new Set([...legacy, ...legacyCompleted([state])]),
  );
  return (
    <>
      <Header title="Profil" back={false} />
      <DataBadge />
      <Row
        title={state.user?.name ?? "Yerel demo profili"}
        detail="Bu tarayıcıda saklanan yerel profil. Hesap ya da sunucu kaydı yok."
      />
      <Section title="Yatırım simülasyonu">
        <Row
          href="/portfoy"
          icon={<Wallet size={18} />}
          title="Portföyüm"
          value={money(total, state.dataMode)}
        />
        <Row
          href="/portfoy?sekme=kararlar"
          icon={<FileText size={18} />}
          title="Karar günlüğü"
          value={`${state.decisions.length} karar`}
        />
      </Section>
      <Section title="Öğrenme">
        <Row
          href="/ogren"
          icon={<BookOpen size={18} />}
          title="Öğrenme ilerlemesi"
          value={`${learning.done}/${learning.total} konu · %${learning.percent}`}
        />
      </Section>
      <Section title="Ayarlar ve bilgi">
        <Row
          href="/ayarlar"
          icon={<Settings2 size={18} />}
          title="Veri modu ve ayarlar"
          value={state.dataMode === "history" ? "Gerçek geçmiş" : "Kurgusal"}
        />
        <Row
          href="/hakkinda"
          icon={<Info size={18} />}
          title="Hakkında, veri kaynakları ve uyarılar"
        />
      </Section>
    </>
  );
}
