import type { Candle } from "./model";
import { FICTIONAL_START_DATE } from "./fictional-scenario";

/** Authored chart history, separate from the tradable scenario and all returns. */
export function fictionalCandles(
  ticker: string,
  dates: string[],
  closes: number[],
): Candle[] {
  const seed = [...ticker].reduce(
    (sum, letter) => sum + letter.charCodeAt(0),
    0,
  );
  const previous: string[] = [];
  const day = new Date(`${FICTIONAL_START_DATE}T12:00:00Z`);
  while (previous.length < 90) {
    day.setUTCDate(day.getUTCDate() - 1);
    if (day.getUTCDay() !== 0 && day.getUTCDay() !== 6)
      previous.unshift(day.toISOString().slice(0, 10));
  }
  const history = previous.map((date, i) => ({
    date,
    close:
      Math.round(
        closes[0] *
          (0.94 + i * 0.0006 + 0.018 * Math.sin(i * 1.3 + seed)) *
          100,
      ) / 100,
    preScenario: true,
  }));
  const all = [
    ...history,
    ...dates.map((date, i) => ({ date, close: closes[i], preScenario: false })),
  ];
  return all.map((point, i) => {
    const open = i ? all[i - 1].close : point.close * 0.997;
    const wick = 0.002 + (1 + Math.sin(i * 2.1 + seed)) * 0.002;
    return {
      ...point,
      open,
      low: Math.min(open, point.close) * (1 - wick),
      high: Math.max(open, point.close) * (1 + wick),
    };
  });
}
