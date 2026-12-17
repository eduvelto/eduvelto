/**
 * Currency conversion with a USER-ENTERED rate only.
 *
 * No rate is fetched, stored or assumed anywhere in this module:
 * the caller passes the rate the user typed (1 FROM = rate TO) and
 * the result is amount × rate. Returns null on invalid input or a
 * result too large to show exactly — never Infinity/NaN.
 */
export interface CurrencyConversion {
  result: number;
  /** 1 TO = reverseRate FROM, or null when it overflows. */
  reverseRate: number | null;
}

export function convertCurrency(amount: number, rate: number): CurrencyConversion | null {
  if (!Number.isFinite(amount) || amount < 0) return null;
  if (!Number.isFinite(rate) || rate <= 0) return null;
  const result = amount * rate;
  if (!Number.isFinite(result)) return null;
  const reverse = 1 / rate;
  return { result, reverseRate: Number.isFinite(reverse) ? reverse : null };
}

/**
 * Display a rate without hiding small values: a fixed 6-decimal
 * format turned a reverse rate of 0.0000004 into "0.000000", and
 * swapping then set the rate to 0. Significant digits keep it real.
 */
export function formatRate(rate: number): string {
  if (!Number.isFinite(rate)) return '—';
  if (rate === 0) return '0';
  return String(Number(rate.toPrecision(8)));
}
