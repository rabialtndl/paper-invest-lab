/** Eski adresler yeni yerlerine taşınır; sorgu parametreleri korunur. */
export function legacyTarget(path: string[]): string | null {
  if (path[0] === "ogren" && path[1] === "strateji-laboratuvari")
    return "/stratejiler";
  return null;
}
