/**
 * Percentage Converter — pure logic (depth batch 3, slice B).
 * Exact fraction conversion from the typed decimal string (BigInt),
 * repeating-decimal honesty, and finite-result guarding so the UI
 * never shows Infinity/NaN.
 */
import { calculatePercentage, type PercentageMode } from '../lifeCalculators';
import { normalizeBanglaDigits } from './banglaDigits';

export type { PercentageMode };

export function safeCalculatePercentage(
  mode: PercentageMode,
  a: number,
  b: number,
): number | null {
  const result = calculatePercentage(mode, a, b);
  if (result === null || !Number.isFinite(result)) return null;
  return result;
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) [x, y] = [y, x % y];
  return x === 0n ? 1n : x;
}

/** Parse a typed decimal (Bangla digits allowed) into an exact rational. */
function parseDecimalRational(raw: string): { num: bigint; den: bigint } | null {
  const cleaned = normalizeBanglaDigits(raw).replace(/[,%\s]/g, '');
  const m = /^(-?)(\d*)(?:\.(\d*))?$/.exec(cleaned);
  if (!m || (m[2] === '' && !m[3])) return null;
  const frac = m[3] ?? '';
  const digits = `${m[2] || '0'}${frac}`.replace(/^0+(?=\d)/, '');
  let num = BigInt(digits || '0');
  if (m[1] === '-') num = -num;
  const den = 10n ** BigInt(frac.length);
  const g = gcdBig(num, den);
  return { num: num / g, den: den / g };
}

/**
 * Percent → exact reduced fraction: "25" → "1/4", "12.3456" → "1929/15625".
 * (The old UI rounded to 2 decimals first, so 12.3456% showed 247/2000.)
 */
export function fractionFromPercent(raw: string): string | null {
  const r = parseDecimalRational(raw);
  if (!r) return null;
  const den = r.den * 100n;
  const g = gcdBig(r.num, den);
  return `${r.num / g}/${den / g}`;
}

/** Percent → part : whole ratio, e.g. "25" → "1 : 4". */
export function ratioFromPercent(raw: string): string | null {
  const fraction = fractionFromPercent(raw);
  if (!fraction) return null;
  const [num, den] = fraction.split('/');
  return `${num} : ${den}`;
}

export interface FractionPercent {
  percent: number;
  exact: boolean;
  /** e.g. "25%" or "33.(3)% ≈ 33.33%" for repeating decimals. */
  display: string;
}

/** Fraction → percent with repetend notation when it repeats forever. */
export function percentFromFraction(numerator: number, denominator: number): FractionPercent | null {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) return null;
  const percent = (numerator / denominator) * 100;
  if (!Number.isFinite(percent)) return null;
  // Exactness: reduced denominator (of percent value) has only 2/5 factors.
  if (!Number.isInteger(numerator) || !Number.isInteger(denominator)) {
    return { percent, exact: false, display: `≈ ${formatPercentageResult(percent).text}%` };
  }
  let num = BigInt(numerator) * 100n;
  let den = BigInt(denominator);
  if (den < 0n) { den = -den; num = -num; }
  const g = gcdBig(num, den);
  num /= g; den /= g;
  let rest = den;
  while (rest % 2n === 0n) rest /= 2n;
  while (rest % 5n === 0n) rest /= 5n;
  if (rest === 1n) {
    return { percent, exact: true, display: `${formatPercentageResult(percent).text}%` };
  }
  // Long division to find the repetend.
  const sign = num < 0n ? '-' : '';
  let rem = num < 0n ? -num : num;
  const whole = rem / den;
  rem %= den;
  const seen = new Map<bigint, number>();
  let digits = '';
  while (rem !== 0n && !seen.has(rem) && digits.length < 30) {
    seen.set(rem, digits.length);
    rem *= 10n;
    digits += String(rem / den);
    rem %= den;
  }
  const start = seen.get(rem) ?? digits.length;
  const head = digits.slice(0, start);
  const cycle = digits.slice(start);
  const repetend = cycle ? `${whole}.${head}(${cycle})` : `${whole}.${digits}`;
  return {
    percent,
    exact: false,
    display: `${sign}${repetend}% ≈ ${formatPercentageResult(percent).text}%`,
  };
}

export function percentFromDecimal(decimal: number): number | null {
  if (!Number.isFinite(decimal)) return null;
  const percent = decimal * 100;
  return Number.isFinite(percent) ? percent : null;
}

/**
 * Display formatting: integers plain, otherwise up to 6 decimal places
 * trimmed, tiny non-zero values in exponential form — never "0.00"
 * for a non-zero result, and `approximate` flags any rounding.
 */
export function formatPercentageResult(value: number): { text: string; approximate: boolean } {
  if (!Number.isFinite(value)) return { text: '—', approximate: false };
  if (Number.isInteger(value)) return { text: String(value), approximate: false };
  if (Math.abs(value) < 0.000001) {
    return { text: value.toExponential(2), approximate: true };
  }
  const rounded = Math.round(value * 1e6) / 1e6;
  const text = String(rounded);
  return { text, approximate: Math.abs(rounded - value) > 1e-12 };
}
