// Calendar and identity only: future scenario prices/news stay on the server.
export const FICTIONAL_SCENARIO_ID = "scenario-1";
export const FICTIONAL_START_DATE = "2026-01-05";
export const FICTIONAL_END_DATE = "2026-09-14";
export const FICTIONAL_LAST_DAY = 180;

export function fictionalSessions(): string[] {
  const days: string[] = [];
  const date = new Date(`${FICTIONAL_START_DATE}T12:00:00Z`);
  while (days.length <= FICTIONAL_LAST_DAY) {
    if (date.getUTCDay() !== 0 && date.getUTCDay() !== 6)
      days.push(date.toISOString().slice(0, 10));
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return days;
}

export function fictionalDate(requested: string): string {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(requested) ||
    Number.isNaN(Date.parse(requested)) ||
    new Date(requested).toISOString().slice(0, 10) !== requested ||
    requested < FICTIONAL_START_DATE ||
    requested > FICTIONAL_END_DATE
  )
    throw new Error("Tarih kurgusal senaryo aralığının dışında.");
  return fictionalSessions().find((date) => date >= requested)!;
}
