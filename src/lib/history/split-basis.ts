/**
 * F/K için hisse başına kârı fiyatla aynı bölünme bazına getirir.
 *
 * Yahoo'nun `close` serisi veri sonundaki (27.11.2026) hisse bazındadır:
 * her bölünme ve spin-off oranı geçmiş fiyatlara geriye doğru uygulanmıştır.
 * SEC'e açıklanan hisse başına kâr ise açıklandığı günün bazındadır.
 *
 * - Gerçek bölünme (oran ≥ 1,5 ya da ≤ 0,67): açıklamadan sonraki her
 *   bölünme oranına bölünür. Böylece fiyat ve kâr aynı baza gelir.
 * - Spin-off düzeltmesi (oran 1 ile 1,5 arası, ör. GE 2023, T 2022):
 *   hisse sayısı değişmez, şirket küçülür. Spin-off simülasyon gününden
 *   sonraysa fiyattaki düzeltmeyi telafi etmek için oran yine uygulanır.
 *   Açıklama ile simülasyon günü arasındaysa kâr artık başka bir şirkete
 *   aittir: oran hesaplanamaz (null).
 */
export type SplitRow = [date: string, ratio: number];

export const isShareSplit = (ratio: number) => ratio >= 1.5 || ratio <= 0.67;

export function shareBasisDivisor(
  splits: readonly SplitRow[],
  filed: string,
  asOf: string,
): number | null {
  let divisor = 1;
  for (const [date, ratio] of splits) {
    if (date <= filed) continue;
    if (!isShareSplit(ratio) && date <= asOf) return null;
    divisor *= ratio;
  }
  return divisor;
}

/** Spin-off'u açıklama ile simülasyon günü arasında kalan ilk olay. */
export function blockingDistribution(
  splits: readonly SplitRow[],
  filed: string,
  asOf: string,
): SplitRow | undefined {
  return splits.find(
    ([date, ratio]) => date > filed && date <= asOf && !isShareSplit(ratio),
  );
}
