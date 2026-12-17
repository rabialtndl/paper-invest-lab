/**
 * Açıklama kaynağı. Şu an yalnızca kurallı sağlayıcı var: hesaplanan
 * rakamlardan eşik ve hazır cümleyle metin üretir, ağ çağrısı yapmaz.
 * İleride gerçek bir AI sağlayıcısı eklenirse "ai" ile ayrı etiketlenir.
 */
export type ExplanationSource = "rule-based" | "ai";

export const SOURCE_LABEL: Record<ExplanationSource, string> = {
  "rule-based": "Kurallı açıklama · AI değil",
  ai: "AI tarafından üretildi",
};
