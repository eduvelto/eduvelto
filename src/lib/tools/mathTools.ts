// Eduvelto — Math tools engine (25 tools, batch Math, 27 Nov 2026).
// Pure functions only: no React, no network, no storage.
// Every function returns null on invalid user input — never throws.
// Limits are honest: they exist where a plain double would overflow
// or a loop would run too long, and the UI states them.
import { normalizeBanglaDigits } from './banglaDigits';

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function lcmTwo(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a / gcd(a, b) * b);
}

/** Parse a pasted list of numbers (commas, spaces or new lines). */
/** Cap so a pasted mega-list cannot freeze the tab (UI states it). */
export const NUMBER_LIST_LIMIT = 10000;

export function parseNumberList(text: string): number[] | null {
  const parts = normalizeBanglaDigits(text).split(/[\s,;]+/).filter((p) => p.length > 0);
  if (parts.length === 0 || parts.length > NUMBER_LIST_LIMIT) return null;
  const nums: number[] = [];
  for (const p of parts) {
    // Decimal notation only: Number() would also accept hex ("0x10")
    // and "Infinity", which are never what a marks/expense list means.
    if (!/^-?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(p)) return null;
    const n = Number(p);
    if (!Number.isFinite(n)) return null;
    nums.push(n);
  }
  return nums;
}

function isInt(n: number): boolean {
  return Number.isInteger(n);
}

function round6(n: number): number {
  if (!Number.isFinite(n) || Math.abs(n) >= 1e15) return n === 0 ? 0 : n;
  const r = Math.round(n * 1e6) / 1e6;
  if (r === 0) {
    // Never display a non-zero value as 0 (tiny mean/root/ratio):
    // fall back to significant digits, like simplifyFraction does.
    return n === 0 ? 0 : Number(n.toPrecision(6));
  }
  return r;
}

// ---------------------------------------------------------------- fractions
export interface FractionResult {
  num: number;
  den: number;
  /** e.g. "3/4" or "1 1/2" for improper results. */
  text: string;
  decimal: number;
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

/**
 * Simplify with exact BigInt arithmetic: products of large inputs
 * overflow a double past 2^53 and used to simplify to a silently
 * wrong fraction. If the exact simplified numerator/denominator
 * still exceeds the safe-integer range, return null (honest error)
 * rather than a wrong answer.
 */
function simplifyFraction(num: bigint, den: bigint): FractionResult | null {
  if (den === 0n) return null;
  if (num === 0n) return { num: 0, den: 1, text: '0', decimal: 0 };
  const g = gcdBig(num, den);
  let n = num / g;
  let d = den / g;
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const maxSafe = BigInt(Number.MAX_SAFE_INTEGER);
  if (n > maxSafe || n < -maxSafe || d > maxSafe) return null;
  const nNum = Number(n);
  const dNum = Number(d);
  const whole = Math.trunc(nNum / dNum);
  const rem = Math.abs(nNum % dNum);
  const text = dNum === 1 ? `${nNum}` : whole !== 0 ? `${whole} ${rem}/${dNum}` : `${nNum}/${dNum}`;
  // 6-dp decimal, but never display a non-zero value as 0
  // (1/3000000 falls back to significant digits).
  const rawDecimal = nNum / dNum;
  const rounded = round6(rawDecimal);
  const decimal = rounded === 0 && rawDecimal !== 0 ? Number(rawDecimal.toPrecision(4)) : rounded;
  return { num: nNum, den: dNum, text, decimal };
}

function toBigIntExact(n: number): bigint | null {
  return isInt(n) && Math.abs(n) <= Number.MAX_SAFE_INTEGER ? BigInt(n) : null;
}

export function fractionAdd(aNum: number, aDen: number, bNum: number, bDen: number): FractionResult | null {
  const [an, ad, bn, bd] = [aNum, aDen, bNum, bDen].map(toBigIntExact);
  if (an === null || ad === null || bn === null || bd === null || ad === 0n || bd === 0n) return null;
  return simplifyFraction(an * bd + bn * ad, ad * bd);
}

export function fractionSubtract(aNum: number, aDen: number, bNum: number, bDen: number): FractionResult | null {
  const [an, ad, bn, bd] = [aNum, aDen, bNum, bDen].map(toBigIntExact);
  if (an === null || ad === null || bn === null || bd === null || ad === 0n || bd === 0n) return null;
  return simplifyFraction(an * bd - bn * ad, ad * bd);
}

export function fractionMultiply(aNum: number, aDen: number, bNum: number, bDen: number): FractionResult | null {
  const [an, ad, bn, bd] = [aNum, aDen, bNum, bDen].map(toBigIntExact);
  if (an === null || ad === null || bn === null || bd === null || ad === 0n || bd === 0n) return null;
  return simplifyFraction(an * bn, ad * bd);
}

export function fractionDivide(aNum: number, aDen: number, bNum: number, bDen: number): FractionResult | null {
  const [an, ad, bn, bd] = [aNum, aDen, bNum, bDen].map(toBigIntExact);
  if (an === null || ad === null || bn === null || bd === null || ad === 0n || bd === 0n) return null;
  if (bn === 0n) return null;
  return simplifyFraction(an * bd, ad * bn);
}

export type FractionOp = 'add' | 'sub' | 'mul' | 'div';

const BN_DIGIT_CHARS = '০১২৩৪৫৬৭৮৯';
function bnDigits(text: string): string {
  return text.replace(/[0-9]/g, (d) => BN_DIGIT_CHARS[Number(d)]);
}

/** Percentage form of a fraction result, e.g. 5/6 -> "83.3333%". */
export function fractionToPercent(result: FractionResult): string {
  const pct = Math.round((result.num / result.den) * 100 * 10000) / 10000;
  return `${pct === 0 ? 0 : pct}%`;
}

/**
 * Worked steps for a fraction calculation (depth upgrade 17 Dec
 * 2026, slice B), in English and Bangla (Bangla digits). Addition
 * and subtraction go through the LCM of the denominators — the
 * school method — and every intermediate value is exact BigInt
 * arithmetic, so the steps always match the result. Returns null
 * exactly when the matching fraction* function returns null.
 */
export function fractionSteps(
  op: FractionOp,
  aNum: number,
  aDen: number,
  bNum: number,
  bDen: number,
): { en: string[]; bn: string[] } | null {
  const result = op === 'add'
    ? fractionAdd(aNum, aDen, bNum, bDen)
    : op === 'sub'
      ? fractionSubtract(aNum, aDen, bNum, bDen)
      : op === 'mul'
        ? fractionMultiply(aNum, aDen, bNum, bDen)
        : fractionDivide(aNum, aDen, bNum, bDen);
  if (!result) return null;
  // Normalise signs onto the numerators so steps read cleanly.
  let an = BigInt(aNum);
  let ad = BigInt(aDen);
  let bn = BigInt(bNum);
  let bd = BigInt(bDen);
  if (ad < 0n) { an = -an; ad = -ad; }
  if (bd < 0n) { bn = -bn; bd = -bd; }
  const en: string[] = [];
  let rawNum: bigint;
  let rawDen: bigint;
  if (op === 'add' || op === 'sub') {
    const g = gcdBig(ad, bd);
    const lcm = (ad / g) * bd;
    const aScaled = an * (lcm / ad);
    const bScaled = bn * (lcm / bd);
    rawNum = op === 'add' ? aScaled + bScaled : aScaled - bScaled;
    rawDen = lcm;
    en.push(`LCM of the denominators ${ad} and ${bd} is ${lcm}.`);
    en.push(`Rewrite with denominator ${lcm}: ${an}/${ad} = ${aScaled}/${lcm} and ${bn}/${bd} = ${bScaled}/${lcm}.`);
    en.push(`${op === 'add' ? 'Add' : 'Subtract'} the numerators: (${aScaled} ${op === 'add' ? '+' : '−'} ${bScaled}) / ${lcm} = ${rawNum}/${rawDen}.`);
  } else if (op === 'mul') {
    rawNum = an * bn;
    rawDen = ad * bd;
    en.push(`Multiply numerator by numerator: ${an} × ${bn} = ${rawNum}.`);
    en.push(`Multiply denominator by denominator: ${ad} × ${bd} = ${rawDen}.`);
    en.push(`So the product is ${rawNum}/${rawDen}.`);
  } else {
    rawNum = an * bd;
    rawDen = ad * bn;
    en.push(`Flip the second fraction and multiply: ${an}/${ad} ÷ ${bn}/${bd} = ${an}/${ad} × ${bd}/${bn}.`);
    en.push(`Numerators: ${an} × ${bd} = ${rawNum}. Denominators: ${ad} × ${bn} = ${rawDen}.`);
    en.push(`So the quotient is ${rawNum}/${rawDen}.`);
  }
  if (rawNum === 0n) {
    en.push('The numerator is 0, so the result is 0.');
  } else {
    const g = gcdBig(rawNum, rawDen);
    if (g > 1n) {
      en.push(`Simplify by dividing numerator and denominator by their GCD ${g}: ${result.num}/${result.den}.`);
    } else if (`${rawNum}/${rawDen}` !== `${result.num}/${result.den}`) {
      en.push(`Move the minus sign to the numerator: ${result.num}/${result.den}.`);
    } else {
      en.push(`${result.num}/${result.den} is already in simplest form (GCD 1).`);
    }
    if (result.text !== `${result.num}/${result.den}`) {
      en.push(`As a mixed number: ${result.text}.`);
    }
  }
  en.push(`Decimal value: ${result.decimal} (${fractionToPercent(result)}).`);
  // Bangla steps mirror the English ones with Bangla digits; the
  // wording is translated, the numbers are identical.
  const bnSteps = en.map((step) => bnDigits(step));
  const bnPhrases: Array<[RegExp, string]> = [
    [/^LCM of the denominators (.+) and (.+) is (.+)\.$/, 'হর $1 ও $2-এর লসাগু $3।'],
    [/^Rewrite with denominator (.+): (.+) and (.+)\.$/, 'হর $1 করে লিখলে: $2 এবং $3।'],
    [/^Add the numerators: (.+)$/, 'লব দুটি যোগ করুন: $1'],
    [/^Subtract the numerators: (.+)$/, 'লব দুটি বিয়োগ করুন: $1'],
    [/^Multiply numerator by numerator: (.+)$/, 'লবের সঙ্গে লব গুণ করুন: $1'],
    [/^Multiply denominator by denominator: (.+)$/, 'হরের সঙ্গে হর গুণ করুন: $1'],
    [/^So the product is (.+)$/, 'তাই গুণফল $1'],
    [/^Flip the second fraction and multiply: (.+)$/, 'দ্বিতীয় ভগ্নাংশটি উল্টে গুণ করুন: $1'],
    [/^Numerators: (.+)\. Denominators: (.+)$/, 'লব: $1। হর: $2'],
    [/^So the quotient is (.+)$/, 'তাই ভাগফল $1'],
    [/^The numerator is ০, so the result is ০\.$/, 'লব ০, তাই ফলাফল ০।'],
    [/^Simplify by dividing numerator and denominator by their GCD (.+): (.+)$/, 'লব ও হরকে তাদের গসাগু $1 দিয়ে ভাগ করে সরল করুন: $2'],
    [/^Move the minus sign to the numerator: (.+)$/, 'বিয়োগ চিহ্নটি লবের কাছে আনুন: $1'],
    [/^(.+) is already in simplest form \(GCD ১\)\.$/, '$1 ইতিমধ্যেই সরলতম আকারে আছে (গসাগু ১)।'],
    [/^As a mixed number: (.+)$/, 'মিশ্র ভগ্নাংশে: $1'],
    [/^Decimal value: (.+)$/, 'দশমিক মান: $1'],
  ];
  const bnOut = bnSteps.map((step) => {
    for (const [pattern, replacement] of bnPhrases) {
      if (pattern.test(step)) return step.replace(pattern, replacement);
    }
    return step;
  });
  return { en, bn: bnOut };
}

// ---------------------------------------------------------------- statistics
export interface AverageResult {
  mean: number;
  sum: number;
  count: number;
  min: number;
  max: number;
}

export function averageOf(values: number[]): AverageResult | null {
  if (values.length === 0 || values.some((v) => !Number.isFinite(v))) return null;
  // Scale by the largest magnitude first: a plain sum of two 1e308
  // values overflows to Infinity even though their mean is finite.
  // The sum itself may still overflow (mean representable, sum not);
  // it is then Infinity and the UI labels it "too large" honestly.
  // Loop min/max: Math.min(...values) throws on very long lists.
  let min = values[0];
  let max = values[0];
  let scale = 0;
  for (const v of values) {
    if (v < min) min = v;
    if (v > max) max = v;
    if (Math.abs(v) > scale) scale = Math.abs(v);
  }
  if (scale === 0) return { mean: 0, sum: 0, count: values.length, min, max };
  let scaledSum = 0;
  for (const v of values) scaledSum += v / scale;
  const mean = scale * (scaledSum / values.length);
  const sum = scale * scaledSum;
  if (!Number.isFinite(mean)) return null;
  return { mean: round6(mean), sum: Number.isFinite(sum) ? round6(sum) : sum, count: values.length, min, max };
}

export interface MedianModeResult {
  median: number;
  modes: number[];
  count: number;
  sorted: number[];
}

export function medianModeOf(values: number[]): MedianModeResult | null {
  if (values.length === 0 || values.some((v) => !Number.isFinite(v))) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  // Halve before adding: (1e308 + 1e308) / 2 overflows to Infinity
  // even though the median itself is representable.
  const median = n % 2 === 1 ? sorted[(n - 1) / 2] : round6(sorted[n / 2 - 1] / 2 + sorted[n / 2] / 2);
  const freq = new Map<number, number>();
  for (const v of sorted) freq.set(v, (freq.get(v) ?? 0) + 1);
  const top = Math.max(...freq.values());
  const modes = top > 1 ? [...freq.entries()].filter(([, c]) => c === top).map(([v]) => v).sort((a, b) => a - b) : [];
  return { median, modes, count: n, sorted };
}

export interface StdDevResult {
  mean: number;
  count: number;
  /** Σ(x − mean)² — shown in the worked steps. */
  sumSquaredDeviations: number;
  populationVariance: number;
  populationSd: number;
  /** null when fewer than 2 values — sample SD needs n ≥ 2. */
  sampleVariance: number | null;
  sampleSd: number | null;
}

export function standardDeviationOf(values: number[]): StdDevResult | null {
  if (values.length === 0 || values.some((v) => !Number.isFinite(v))) return null;
  // Scale by the largest magnitude first: [1e308, 1e308] used to give
  // an Infinity mean, and squared deviations overflow long before
  // the SD itself does. Null only when a reported figure (the
  // variance) genuinely cannot be represented.
  const scale = Math.max(...values.map((v) => Math.abs(v)));
  const n = values.length;
  if (scale === 0) {
    return {
      mean: 0, count: n, sumSquaredDeviations: 0,
      populationVariance: 0, populationSd: 0,
      sampleVariance: n >= 2 ? 0 : null, sampleSd: n >= 2 ? 0 : null,
    };
  }
  const scaled = values.map((v) => v / scale);
  const scaledMean = scaled.reduce((a, b) => a + b, 0) / n;
  const scaledSq = scaled.reduce((a, b) => a + (b - scaledMean) * (b - scaledMean), 0);
  const mean = scaledMean * scale;
  const sumSquaredDeviations = scaledSq * scale * scale;
  const popVar = sumSquaredDeviations / n;
  const sampleVar = n >= 2 ? sumSquaredDeviations / (n - 1) : null;
  const popSd = Math.sqrt(scaledSq / n) * scale;
  const sampleSd = n >= 2 ? Math.sqrt(scaledSq / (n - 1)) * scale : null;
  if (![mean, sumSquaredDeviations, popVar, popSd].every(Number.isFinite)) return null;
  if (sampleVar !== null && (!Number.isFinite(sampleVar) || !Number.isFinite(sampleSd as number))) return null;
  return {
    mean: round6(mean),
    count: n,
    sumSquaredDeviations: round6(sumSquaredDeviations),
    populationVariance: round6(popVar),
    populationSd: round6(popSd),
    sampleVariance: sampleVar === null ? null : round6(sampleVar),
    sampleSd: sampleSd === null ? null : round6(sampleSd),
  };
}

// ---------------------------------------------------------------- ratio / proportion
export interface RatioResult {
  a: number;
  b: number;
  text: string;
}

/** Exact rational for a finite decimal double, via its shortest string. */
function toRational(n: number): { num: bigint; den: bigint } | null {
  const m = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(String(n));
  if (!m) return null;
  const frac = m[3] ?? '';
  let num = BigInt(m[2] + frac);
  let den = 10n ** BigInt(frac.length);
  const exp = m[4] ? Number(m[4]) : 0;
  if (exp > 400 || exp < -400) return null;
  if (exp > 0) num *= 10n ** BigInt(exp);
  if (exp < 0) den *= 10n ** BigInt(-exp);
  return { num: m[1] === '-' ? -num : num, den };
}

/**
 * Simplify a : b. Decimals are welcome (1.5 : 2.5 = 3 : 5) — the
 * old integer-only rule rejected the ratio form school problems
 * actually use. Exact BigInt reduction; null if the reduced terms
 * exceed the safe-integer range rather than a wrong answer.
 */
export function simplifyRatio(a: number, b: number): RatioResult | null {
  if (!Number.isFinite(a) || !Number.isFinite(b) || a === 0 || b === 0) return null;
  const ra = toRational(a);
  const rb = toRational(b);
  if (!ra || !rb) return null;
  let x = ra.num * rb.den;
  let y = ra.den * rb.num;
  const g = gcdBig(x, y);
  x /= g;
  y /= g;
  const sign = (x < 0n) !== (y < 0n) ? '-' : '';
  const ax = x < 0n ? -x : x;
  const ay = y < 0n ? -y : y;
  const maxSafe = BigInt(Number.MAX_SAFE_INTEGER);
  if (ax > maxSafe || ay > maxSafe) return null;
  return { a: Number(ax), b: Number(ay), text: `${sign}${ax} : ${ay}` };
}

/** Solve a/b = c/x for x. */
export function solveRatio(a: number, b: number, c: number): number | null {
  if (![a, b, c].every((v) => Number.isFinite(v)) || a === 0 || b === 0 || c === 0) return null;
  // Try orderings that avoid intermediate overflow: b*c can overflow
  // even when x itself is representable (b=c=a=1e200 -> x=1e200).
  for (const x of [(b / a) * c, (c / a) * b, (b * c) / a]) {
    if (Number.isFinite(x) && x !== 0) return round6(x);
  }
  return null;
}

/** Solve a/b = c/x for x (proportion form). */
export function solveProportion(a: number, b: number, c: number): number | null {
  return solveRatio(a, b, c);
}

// ---------------------------------------------------------------- percentage change
export interface PercentageChangeResult {
  change: number;
  percent: number;
  direction: 'increase' | 'decrease' | 'same';
}

export function percentageChange(oldValue: number, newValue: number): PercentageChangeResult | null {
  if (!Number.isFinite(oldValue) || !Number.isFinite(newValue) || oldValue === 0) return null;
  const change = round6(newValue - oldValue);
  const percent = round6(((newValue - oldValue) / Math.abs(oldValue)) * 100);
  return { change, percent, direction: change > 0 ? 'increase' : change < 0 ? 'decrease' : 'same' };
}

// ---------------------------------------------------------------- roots / powers / logs
export interface RootsResult {
  /** null for a negative input — no real square root. */
  sqrt: number | null;
  cbrt: number;
}

export function sqrtCbrt(x: number): RootsResult | null {
  if (!Number.isFinite(x)) return null;
  return { sqrt: x < 0 ? null : round6(Math.sqrt(x)), cbrt: round6(Math.cbrt(x)) };
}

export interface PowerResult {
  result: number;
  steps: string[];
}

export function powerOf(base: number, exponent: number): PowerResult | null {
  if (!Number.isFinite(base) || !Number.isFinite(exponent) || Math.abs(exponent) > 1000) return null;
  const result = base ** exponent;
  if (!Number.isFinite(result)) return null;
  const steps: string[] = [];
  if (isInt(exponent) && exponent >= 0 && exponent <= 10 && Math.abs(base) <= 1000) {
    if (exponent === 0) steps.push(`${base}⁰ = 1`);
    else {
      const expanded = Array.from({ length: exponent }, () => `${base}`).join(' × ');
      steps.push(`${base}^${exponent} = ${expanded} = ${round6(result)}`);
    }
  } else if (isInt(exponent) && exponent < 0 && exponent >= -10) {
    steps.push(`${base}^${exponent} = 1 ÷ ${base}^${Math.abs(exponent)} = ${round6(result)}`);
  } else {
    steps.push(`${base}^${exponent} = ${round6(result)}`);
  }
  return { result: round6(result), steps };
}

export interface LogResult {
  log: number;
  ln: number;
  log10: number;
}

export function logarithmOf(value: number, base: number): LogResult | null {
  if (!Number.isFinite(value) || !Number.isFinite(base) || value <= 0 || base <= 0 || base === 1) return null;
  return { log: round6(Math.log(value) / Math.log(base)), ln: round6(Math.log(value)), log10: round6(Math.log10(value)) };
}

// ---------------------------------------------------------------- equations
export interface QuadraticResult {
  discriminant: number;
  nature: 'two-real' | 'one-real' | 'complex';
  /** [root1, root2]; for complex roots the imaginary part is in `im`. */
  roots: Array<{ re: number; im: number }>;
  /** Worked steps in Bangla. */
  steps: string[];
  /** Worked steps in English. */
  stepsEn: string[];
}

export function solveQuadratic(a: number, b: number, c: number): QuadraticResult | null {
  if (![a, b, c].every((v) => Number.isFinite(v)) || a === 0) return null;
  // Scale coefficients down first: b*b overflows for |b| > ~1e154
  // even though the roots are ordinary. Nature/roots come from the
  // scaled discriminant; the reported D is rescaled and may honestly
  // be Infinity when the true D exceeds the double range (UI labels
  // it). A relative tolerance snaps float-noise discriminants (the
  // repeated-root case 0.2/0.01) to 0 without hiding a real sign.
  const scale = Math.max(Math.abs(a), Math.abs(b), Math.abs(c));
  const as = a / scale;
  const bs = b / scale;
  const cs = c / scale;
  const dScaledRaw = bs * bs - 4 * as * cs;
  const tol = 8 * Number.EPSILON * (bs * bs + Math.abs(4 * as * cs));
  const dScaled = Math.abs(dScaledRaw) <= tol ? 0 : dScaledRaw;
  const dTrue = dScaled * scale * scale;
  const discriminant = Number.isFinite(dTrue) ? round6(dTrue) : dTrue;
  const dText = Number.isFinite(discriminant) ? `${discriminant}` : 'too large to show exactly';
  const dTextBn = Number.isFinite(discriminant) ? `${discriminant}` : 'ঠিকমতো দেখানোর পক্ষে খুব বড়';
  const steps: string[] = [`D = b² − 4ac = ${b}² − 4 × ${a} × ${c} = ${dTextBn}`];
  const stepsEn: string[] = [`D = b² − 4ac = ${b}² − 4 × ${a} × ${c} = ${dText}`];
  if (dScaled > 0) {
    const sRoot = Math.sqrt(dScaled);
    // Numerically stable form: q/as and cs/q avoid the cancellation
    // in (-b + sqrt(D)) when sqrt(D) is close to |b|.
    const q = -0.5 * (bs + (bs >= 0 ? sRoot : -sRoot));
    const r1 = round6(q / as);
    const r2 = round6(q === 0 ? 0 : cs / q);
    if (!Number.isFinite(r1) || !Number.isFinite(r2)) return null;
    steps.push(`x = (−b ± √D) ÷ 2a — মূল দুটি ${r1} ও ${r2}।`);
    stepsEn.push(`x = (−b ± √D) ÷ 2a — the roots are ${r1} and ${r2}.`);
    return { discriminant, nature: 'two-real', roots: [{ re: r1, im: 0 }, { re: r2, im: 0 }], steps, stepsEn };
  }
  if (dScaled === 0) {
    const r = round6(-bs / (2 * as));
    if (!Number.isFinite(r)) return null;
    steps.push(`D = ০, তাই একটি পুনরাবৃত্ত মূল: x = −b ÷ 2a = ${r}।`);
    stepsEn.push(`D = 0, so one repeated root: x = −b ÷ 2a = ${r}.`);
    return { discriminant, nature: 'one-real', roots: [{ re: r, im: 0 }, { re: r, im: 0 }], steps, stepsEn };
  }
  const re = round6(-bs / (2 * as));
  // Imaginary part is reported positive; the pair is re ± im·i.
  const im = round6(Math.sqrt(-dScaled) / (2 * Math.abs(as)));
  if (!Number.isFinite(re) || !Number.isFinite(im)) return null;
  steps.push(`D < ০, তাই বাস্তব মূল নেই — জটিল মূল: x = ${re} ± ${im}i।`);
  stepsEn.push(`D < 0, so no real roots — complex roots: x = ${re} ± ${im}i.`);
  return { discriminant, nature: 'complex', roots: [{ re, im }, { re, im: -im }], steps, stepsEn };
}

export interface LinearResult {
  kind: 'unique' | 'none' | 'infinite';
  x: number | null;
  steps: string[];
}

export function solveLinear(a: number, b: number, c: number, d: number): LinearResult | null {
  if (![a, b, c, d].every((v) => Number.isFinite(v))) return null;
  const steps = [`${a}x + ${b} = ${c}x + ${d}`];
  if (a === c) {
    if (b === d) {
      steps.push('দুই পাশের x-এর সহগ সমান ও ধ্রুবক সমান — অসংখ্য সমাধান।');
      return { kind: 'infinite', x: null, steps };
    }
    steps.push('দুই পাশের x-এর সহগ সমান কিন্তু ধ্রুবক আলাদা — কোনো সমাধান নেই।');
    return { kind: 'none', x: null, steps };
  }
  const x = round6((d - b) / (a - c));
  steps.push(`x = (${d} − ${b}) ÷ (${a} − ${c}) = ${x}`);
  return { kind: 'unique', x, steps };
}

// ---------------------------------------------------------------- geometry
export type AreaShape = 'rectangle' | 'circle' | 'triangle' | 'square' | 'parallelogram' | 'trapezium' | 'ellipse';

export interface AreaResult {
  area: number;
  formula: string;
  /** Perimeter where the entered measurements determine it; null where they do not (e.g. triangle from base+height). */
  perimeter: number | null;
}

const posNum = (v: number | undefined | null): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
/** A computed geometry value is only shown when finite and not underflowed to 0. */
const geoValue = (v: number): number | null => (Number.isFinite(v) && v > 0 ? round6(v) : null);
/** Multiply three factors pairing smallest with largest first, so a huge×huge×tiny product that truly fits does not overflow midway. */
const prod3 = (x: number, y: number, z: number): number => {
  const [lo, mid, hi] = [x, y, z].sort((m, n) => m - n);
  return lo * hi * mid;
};

export function areaOf(shape: AreaShape, dims: { length?: number; width?: number; radius?: number; base?: number; height?: number; side?: number; a?: number; b?: number }): AreaResult | null {
  let area: number | null;
  let perimeter: number | null = null;
  let formula: string;
  switch (shape) {
    case 'rectangle': {
      if (!posNum(dims.length) || !posNum(dims.width)) return null;
      area = geoValue(dims.length * dims.width);
      perimeter = geoValue((dims.length + dims.width) * 2);
      formula = `দৈর্ঘ্য × প্রস্থ = ${dims.length} × ${dims.width}`;
      break;
    }
    case 'circle': {
      if (!posNum(dims.radius)) return null;
      area = geoValue(dims.radius * dims.radius * Math.PI);
      perimeter = geoValue(2 * Math.PI * dims.radius);
      formula = `π × r² = π × ${dims.radius}²`;
      break;
    }
    case 'triangle': {
      if (!posNum(dims.base) || !posNum(dims.height)) return null;
      area = geoValue((dims.base / 2) * dims.height);
      formula = `½ × ভূমি × উচ্চতা = ½ × ${dims.base} × ${dims.height}`;
      break;
    }
    case 'square': {
      if (!posNum(dims.side)) return null;
      area = geoValue(dims.side * dims.side);
      perimeter = geoValue(4 * dims.side);
      formula = `বাহু² = ${dims.side}²`;
      break;
    }
    case 'parallelogram': {
      if (!posNum(dims.base) || !posNum(dims.height)) return null;
      area = geoValue(dims.base * dims.height);
      formula = `ভূমি × উচ্চতা = ${dims.base} × ${dims.height}`;
      break;
    }
    case 'trapezium': {
      if (!posNum(dims.a) || !posNum(dims.b) || !posNum(dims.height)) return null;
      // (a/2 + b/2), not (a+b)/2: a=b=1e308 must not overflow before halving.
      area = geoValue((dims.a / 2 + dims.b / 2) * dims.height);
      formula = `½ × (a + b) × উচ্চতা = ½ × (${dims.a} + ${dims.b}) × ${dims.height}`;
      break;
    }
    case 'ellipse': {
      if (!posNum(dims.a) || !posNum(dims.b)) return null;
      area = geoValue(dims.a * dims.b * Math.PI);
      formula = `π × a × b = π × ${dims.a} × ${dims.b}`;
      break;
    }
    default:
      return null;
  }
  if (area === null) return null;
  return { area, formula, perimeter };
}

export type VolumeShape = 'cube' | 'cuboid' | 'cylinder' | 'sphere' | 'cone' | 'pyramid';

export interface VolumeResult {
  volume: number;
  formula: string;
  /** Total surface area where determined; null for a rectangular pyramid (depends on apex position). */
  surfaceArea: number | null;
}

export function volumeOf(shape: VolumeShape, dims: { side?: number; length?: number; width?: number; height?: number; radius?: number }): VolumeResult | null {
  let volume: number | null;
  let surfaceArea: number | null = null;
  let formula: string;
  switch (shape) {
    case 'cube': {
      if (!posNum(dims.side)) return null;
      volume = geoValue(dims.side ** 3);
      surfaceArea = geoValue(6 * dims.side * dims.side);
      formula = `বাহু³ = ${dims.side}³`;
      break;
    }
    case 'cuboid': {
      if (!posNum(dims.length) || !posNum(dims.width) || !posNum(dims.height)) return null;
      volume = geoValue(prod3(dims.length, dims.width, dims.height));
      surfaceArea = geoValue(2 * (dims.length * dims.width + dims.length * dims.height + dims.width * dims.height));
      formula = `দৈর্ঘ্য × প্রস্থ × উচ্চতা = ${dims.length} × ${dims.width} × ${dims.height}`;
      break;
    }
    case 'cylinder': {
      if (!posNum(dims.radius) || !posNum(dims.height)) return null;
      volume = geoValue(prod3(dims.radius, dims.radius, dims.height) * Math.PI);
      surfaceArea = geoValue(2 * Math.PI * dims.radius * (dims.radius + dims.height));
      formula = `π × r² × h = π × ${dims.radius}² × ${dims.height}`;
      break;
    }
    case 'sphere': {
      if (!posNum(dims.radius)) return null;
      volume = geoValue((4 / 3) * Math.PI * dims.radius ** 3);
      surfaceArea = geoValue(4 * Math.PI * dims.radius * dims.radius);
      formula = `(4/3) × π × r³ = (4/3) × π × ${dims.radius}³`;
      break;
    }
    case 'cone': {
      if (!posNum(dims.radius) || !posNum(dims.height)) return null;
      volume = geoValue((prod3(dims.radius, dims.radius, dims.height) * Math.PI) / 3);
      surfaceArea = geoValue(Math.PI * dims.radius * (dims.radius + Math.hypot(dims.radius, dims.height)));
      formula = `(1/3) × π × r² × h = (1/3) × π × ${dims.radius}² × ${dims.height}`;
      break;
    }
    case 'pyramid': {
      if (!posNum(dims.length) || !posNum(dims.width) || !posNum(dims.height)) return null;
      volume = geoValue(prod3(dims.length / 3, dims.width, dims.height));
      formula = `(1/3) × ভূমির ক্ষেত্রফল × উচ্চতা = (1/3) × ${dims.length} × ${dims.width} × ${dims.height}`;
      break;
    }
    default:
      return null;
  }
  if (volume === null) return null;
  return { volume, formula, surfaceArea };
}

const deg = (r: number): number => (r * 180) / Math.PI;
const rad = (d: number): number => (d * Math.PI) / 180;

export interface PythagorasResult {
  missing: 'a' | 'b' | 'c';
  value: number;
  formula: string;
  area: number | null;
  perimeter: number | null;
  /** Acute angles in degrees: angleA opposite leg a, angleB opposite leg b. */
  angleA: number;
  angleB: number;
}

/** Exactly one of a, b, c must be null (the missing side). c is the hypotenuse. */
export function pythagoras(a: number | null, b: number | null, c: number | null): PythagorasResult | null {
  const known = [a, b, c].filter((v) => v !== null).length;
  if (known !== 2) return null;
  let missing: 'a' | 'b' | 'c';
  let value: number | null;
  let formula: string;
  let legA: number;
  let legB: number;
  // Math.hypot / the factored leg form keep 1e308-scale sides finite
  // where sqrt(a*a + b*b) overflowed to Infinity.
  const leg = (hyp: number, other: number): number => {
    const r = other / hyp;
    return hyp * Math.sqrt((1 - r) * (1 + r));
  };
  if (c === null) {
    if (!posNum(a) || !posNum(b)) return null;
    missing = 'c'; legA = a; legB = b;
    value = geoValue(Math.hypot(a, b));
    formula = `c = √(a² + b²) = √(${a}² + ${b}²)`;
  } else if (a === null) {
    if (!posNum(b) || !posNum(c) || c <= b) return null;
    missing = 'a'; legB = b; legA = leg(c, b);
    value = geoValue(legA);
    formula = `a = √(c² − b²) = √(${c}² − ${b}²)`;
  } else {
    if (!posNum(a) || !posNum(c) || c <= a) return null;
    missing = 'b'; legA = a; legB = leg(c, a);
    value = geoValue(legB);
    formula = `b = √(c² − a²) = √(${c}² − ${a}²)`;
  }
  if (value === null) return null;
  const hyp = missing === 'c' ? value : (c as number);
  const angleA = round6(deg(Math.atan2(legA, legB)));
  return {
    missing, value, formula,
    area: geoValue((legA / 2) * legB),
    perimeter: geoValue(legA + legB + hyp),
    angleA, angleB: round6(90 - angleA),
  };
}

export interface TriangleSides {
  a?: number;
  b?: number;
  c?: number;
  A?: number;
  B?: number;
  C?: number;
}

export interface TriangleResult {
  a: number;
  b: number;
  c: number;
  A: number;
  B: number;
  C: number;
  area: number | null;
  perimeter: number | null;
  kind: 'right' | 'acute' | 'obtuse';
  sidesKind: 'equilateral' | 'isosceles' | 'scalene';
}

/** Angle opposite side x in a triangle with sides x,y,z — scaled so huge sides do not overflow. */
function angleOpposite(x: number, y: number, z: number): number {
  const m = Math.max(x, y, z);
  const xs = x / m; const ys = y / m; const zs = z / m;
  return deg(Math.acos(Math.min(1, Math.max(-1, (ys * ys + zs * zs - xs * xs) / (2 * ys * zs)))));
}

/** Solve a triangle from SSS, SAS (two sides + included angle) or ASA/AAS. Angles in degrees. */
export function solveTriangle(input: TriangleSides): TriangleResult | null {
  const ang = (v: number | undefined): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 180;
  const a = posNum(input.a) ? input.a : undefined;
  const b = posNum(input.b) ? input.b : undefined;
  const c = posNum(input.c) ? input.c : undefined;
  const A = ang(input.A) ? input.A : undefined;
  const B = ang(input.B) ? input.B : undefined;
  const C = ang(input.C) ? input.C : undefined;
  // A supplied-but-invalid value (0, negative, NaN, angle ≥180) must not be
  // silently dropped and the rest solved as if it was never entered.
  const supplied = [input.a, input.b, input.c, input.A, input.B, input.C].filter((v) => v !== undefined).length;
  const valid = [a, b, c, A, B, C].filter((v) => v !== undefined).length;
  if (supplied !== valid) return null;

  const finish = (r: { a: number; b: number; c: number; A: number; B: number; C: number }): TriangleResult | null => {
    const sides = [r.a, r.b, r.c];
    const angles = [r.A, r.B, r.C];
    if (sides.some((v) => !Number.isFinite(v) || v <= 0)) return null;
    if (angles.some((v) => !Number.isFinite(v) || v <= 0 || v >= 180)) return null;
    if (Math.abs(angles[0] + angles[1] + angles[2] - 180) > 0.01) return null;
    const m = Math.max(r.a, r.b, r.c);
    const [as, bs, cs] = [r.a / m, r.b / m, r.c / m];
    if (!(as + bs > cs && as + cs > bs && bs + cs > as)) return null;
    const maxAngle = Math.max(r.A, r.B, r.C);
    const eq = (x: number, y: number): boolean => Math.abs(x - y) <= 1e-9 * Math.max(x, y);
    return {
      a: round6(r.a), b: round6(r.b), c: round6(r.c), A: round6(r.A), B: round6(r.B), C: round6(r.C),
      area: geoValue(0.5 * prod3(r.a, r.b, Math.sin(rad(r.C)))),
      perimeter: geoValue(r.a + r.b + r.c),
      kind: Math.abs(maxAngle - 90) < 1e-6 ? 'right' : maxAngle > 90 ? 'obtuse' : 'acute',
      sidesKind: eq(r.a, r.b) && eq(r.b, r.c) ? 'equilateral' : eq(r.a, r.b) || eq(r.b, r.c) || eq(r.a, r.c) ? 'isosceles' : 'scalene',
    };
  };

  // SSS
  if (a !== undefined && b !== undefined && c !== undefined) {
    const m = Math.max(a, b, c);
    if (!(a / m + b / m > c / m && a / m + c / m > b / m && b / m + c / m > a / m)) return null;
    const A2 = angleOpposite(a, b, c);
    const B2 = angleOpposite(b, a, c);
    return finish({ a, b, c, A: A2, B: B2, C: 180 - A2 - B2 });
  }
  // SAS: third side by the cosine rule (scaled), remaining angles by the
  // cosine rule too — asin() returns the acute supplement when the true
  // angle is obtuse (a=5, b=3, C=30° gave A=62° instead of 118°).
  const sas = (x: number, y: number, included: number): number => {
    const m = Math.max(x, y);
    const xs = x / m; const ys = y / m;
    return m * Math.sqrt(Math.max(0, xs * xs + ys * ys - 2 * xs * ys * Math.cos(rad(included))));
  };
  if (a !== undefined && b !== undefined && C !== undefined) {
    const c2 = sas(a, b, C);
    if (!(c2 > 0)) return null;
    const A2 = angleOpposite(a, b, c2);
    return finish({ a, b, c: c2, A: A2, B: 180 - C - A2, C });
  }
  if (a !== undefined && c !== undefined && B !== undefined) {
    const b2 = sas(a, c, B);
    if (!(b2 > 0)) return null;
    const A2 = angleOpposite(a, b2, c);
    return finish({ a, b: b2, c, A: A2, B, C: 180 - B - A2 });
  }
  if (b !== undefined && c !== undefined && A !== undefined) {
    const a2 = sas(b, c, A);
    if (!(a2 > 0)) return null;
    const B2 = angleOpposite(b, a2, c);
    return finish({ a: a2, b, c, A, B: B2, C: 180 - A - B2 });
  }
  // ASA / AAS: two angles + one side (law of sines)
  if (A !== undefined && B !== undefined && c !== undefined) {
    const C2 = 180 - A - B;
    if (C2 <= 0) return null;
    const k = c / Math.sin(rad(C2));
    return finish({ a: k * Math.sin(rad(A)), b: k * Math.sin(rad(B)), c, A, B, C: C2 });
  }
  if (A !== undefined && C !== undefined && b !== undefined) {
    const B2 = 180 - A - C;
    if (B2 <= 0) return null;
    const k = b / Math.sin(rad(B2));
    return finish({ a: k * Math.sin(rad(A)), b, c: k * Math.sin(rad(C)), A, B: B2, C });
  }
  if (B !== undefined && C !== undefined && a !== undefined) {
    const A2 = 180 - B - C;
    if (A2 <= 0) return null;
    const k = a / Math.sin(rad(A2));
    return finish({ a, b: k * Math.sin(rad(B)), c: k * Math.sin(rad(C)), A: A2, B, C });
  }
  if (A !== undefined && B !== undefined && a !== undefined) {
    const C2 = 180 - A - B;
    if (C2 <= 0) return null;
    const k = a / Math.sin(rad(A));
    return finish({ a, b: k * Math.sin(rad(B)), c: k * Math.sin(rad(C2)), A, B, C: C2 });
  }
  if (A !== undefined && C !== undefined && a !== undefined) {
    const B2 = 180 - A - C;
    if (B2 <= 0) return null;
    const k = a / Math.sin(rad(A));
    return finish({ a, b: k * Math.sin(rad(B2)), c: k * Math.sin(rad(C)), A, B: B2, C });
  }
  if (B !== undefined && C !== undefined && b !== undefined) {
    const A2 = 180 - B - C;
    if (A2 <= 0) return null;
    const k = b / Math.sin(rad(B));
    return finish({ a: k * Math.sin(rad(A2)), b, c: k * Math.sin(rad(C)), A: A2, B, C });
  }
  return null;
}

export interface CircleResult {
  radius: number;
  diameter: number;
  circumference: number;
  area: number;
}

export function circleFromRadius(radius: number): CircleResult | null {
  if (!posNum(radius)) return null;
  const diameter = geoValue(2 * radius);
  const circumference = geoValue(2 * Math.PI * radius);
  const area = geoValue(radius * radius * Math.PI);
  const r = geoValue(radius);
  // Never show Infinity (radius 1e308) or an area underflowed to 0.
  if (r === null || diameter === null || circumference === null || area === null) return null;
  return { radius: r, diameter, circumference, area };
}

export function circleFromDiameter(diameter: number): CircleResult | null {
  if (!posNum(diameter)) return null;
  return circleFromRadius(diameter / 2);
}

export function circleFromCircumference(circumference: number): CircleResult | null {
  if (!posNum(circumference)) return null;
  return circleFromRadius(circumference / (2 * Math.PI));
}

export function circleFromArea(area: number): CircleResult | null {
  if (!posNum(area)) return null;
  return circleFromRadius(Math.sqrt(area / Math.PI));
}

// ---------------------------------------------------------------- primes / factors
export const PRIME_LIMIT = 1_000_000_000_000;

function isPrimeRaw(n: number): boolean {
  if (!isInt(n) || n < 2) return false;
  if (n === 2 || n === 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

export function isPrime(n: number): boolean {
  if (n > PRIME_LIMIT) return false;
  return isPrimeRaw(n);
}

export interface PrimeCheckResult {
  value: number;
  isPrime: boolean;
  /** null when there is no smaller prime (n ≤ 2). */
  prevPrime: number | null;
  nextPrime: number;
}

export function primeCheck(n: number): PrimeCheckResult | null {
  if (!isInt(n) || n < 0 || n > PRIME_LIMIT) return null;
  let prev: number | null = null;
  for (let v = n - 1; v >= 2; v--) {
    if (isPrime(v)) {
      prev = v;
      break;
    }
  }
  let next = n + 1;
  if (n < 2) next = 2;
  // Raw check: the next prime above PRIME_LIMIT itself must be findable,
  // otherwise this loop never ends for n at/near the limit.
  while (!isPrimeRaw(next)) next++;
  return { value: n, isPrime: isPrime(n), prevPrime: prev, nextPrime: next };
}

export interface FactorResult {
  value: number;
  factors: number[];
  /** Prime factorization as [prime, exponent] pairs. */
  primeFactorization: Array<{ prime: number; exponent: number }>;
}

export function factorOf(n: number): FactorResult | null {
  if (!isInt(n) || n < 1 || n > PRIME_LIMIT) return null;
  const factors: number[] = [];
  for (let i = 1; i * i <= n; i++) {
    if (n % i === 0) {
      factors.push(i);
      if (i !== n / i) factors.push(n / i);
    }
  }
  factors.sort((x, y) => x - y);
  const primeFactorization: Array<{ prime: number; exponent: number }> = [];
  let rest = n;
  for (let p = 2; p * p <= rest; p++) {
    if (rest % p === 0) {
      let e = 0;
      while (rest % p === 0) {
        rest /= p;
        e++;
      }
      primeFactorization.push({ prime: p, exponent: e });
    }
  }
  if (rest > 1) primeFactorization.push({ prime: rest, exponent: 1 });
  return { value: n, factors, primeFactorization };
}

export interface LcmHcfResult {
  lcm: number;
  hcf: number;
  count: number;
}

export function lcmHcfOf(values: number[]): LcmHcfResult | null {
  if (values.length < 2 || values.length > 10) return null;
  if (values.some((v) => !isInt(v) || v === 0 || Math.abs(v) > 1_000_000_000)) return null;
  // Exact BigInt LCM: double arithmetic silently rounds past 2^53,
  // and the old 1e15 cap rejected exact answers that fit safely.
  let h = BigInt(Math.abs(values[0]));
  let l = h;
  for (let i = 1; i < values.length; i++) {
    const v = BigInt(Math.abs(values[i]));
    h = gcdBig(h, v);
    l = (l / gcdBig(l, v)) * v;
    if (l > BigInt(Number.MAX_SAFE_INTEGER)) return null;
  }
  return { lcm: Number(l), hcf: Number(h), count: values.length };
}

// ---------------------------------------------------------------- factorial / perm-comb
export const FACTORIAL_LIMIT = 170;

export function factorialOf(n: number): number | null {
  if (!isInt(n) || n < 0 || n > FACTORIAL_LIMIT) return null;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export interface PermCombResult {
  nPr: number;
  nCr: number;
}

export function permComb(n: number, r: number): PermCombResult | null {
  const exact = permCombExact(n, r);
  if (!exact) return null;
  const nPr = Number(exact.nPr);
  const nCr = Number(exact.nCr);
  if (!Number.isFinite(nPr) || !Number.isFinite(nCr)) return null;
  return { nPr, nCr };
}

/** Exact n! as a decimal string (BigInt) — 21! and up are not exact
 *  in a double, so the UI must never print the float's digits. */
export function factorialExact(n: number): string | null {
  if (!isInt(n) || n < 0 || n > FACTORIAL_LIMIT) return null;
  let r = 1n;
  for (let i = 2; i <= n; i++) r *= BigInt(i);
  return r.toString();
}

/** Exact nPr / nCr as decimal strings (BigInt multiplicative form,
 *  dividing at each step so intermediates stay small and exact). */
export function permCombExact(n: number, r: number): { nPr: string; nCr: string } | null {
  if (!isInt(n) || !isInt(r) || n < 0 || r < 0 || r > n || n > FACTORIAL_LIMIT) return null;
  let nPr = 1n;
  for (let i = 0; i < r; i++) nPr *= BigInt(n - i);
  const k = Math.min(r, n - r);
  let nCr = 1n;
  for (let i = 1; i <= k; i++) {
    nCr = (nCr * BigInt(n - k + i)) / BigInt(i);
  }
  return { nPr: nPr.toString(), nCr: nCr.toString() };
}

// ---------------------------------------------------------------- probability
export interface ProbabilityResult {
  probability: number;
  percent: number;
  complement: number;
  /** Favourable/total reduced to lowest terms (0/total → 0/1). */
  simplifiedNum: number;
  simplifiedDen: number;
  /** (total − favourable) ÷ favourable; null when favourable is 0. */
  oddsAgainst: number | null;
}

export function probabilityOf(favourable: number, total: number): ProbabilityResult | null {
  if (!isInt(favourable) || !isInt(total) || total <= 0 || favourable < 0 || favourable > total) return null;
  // Beyond the safe-integer range the counts themselves are not exact.
  if (total > Number.MAX_SAFE_INTEGER) return null;
  const p = favourable / total;
  const g = favourable === 0 ? total : gcd(favourable, total);
  return {
    probability: round6(p),
    percent: round6(p * 100),
    complement: round6(1 - p),
    simplifiedNum: favourable / g,
    simplifiedDen: total / g,
    oddsAgainst: favourable === 0 ? null : round6((total - favourable) / favourable),
  };
}

/** P(A and B) for two independent events, each 0–1. */
export function probabilityAnd(p1: number, p2: number): number | null {
  if (![p1, p2].every((v) => Number.isFinite(v) && v >= 0 && v <= 1)) return null;
  return round6(p1 * p2);
}

/** P(A or B) for two independent events, each 0–1. */
export function probabilityOr(p1: number, p2: number): number | null {
  if (![p1, p2].every((v) => Number.isFinite(v) && v >= 0 && v <= 1)) return null;
  return round6(p1 + p2 - p1 * p2);
}

// ---------------------------------------------------------------- bases
export interface BaseResult {
  decimal: number;
  binary: string;
  octal: string;
  hex: string;
}

const BASE_DIGITS: Record<number, RegExp> = {
  2: /^[01]+$/,
  8: /^[0-7]+$/,
  10: /^\d+$/,
  16: /^[0-9a-fA-F]+$/,
};

export function convertBase(value: string, fromBase: 2 | 8 | 10 | 16): BaseResult | null {
  const v = normalizeBanglaDigits(value.trim());
  if (v === '' || !BASE_DIGITS[fromBase].test(v)) return null;
  const dec = parseInt(v, fromBase);
  if (!Number.isSafeInteger(dec)) return null;
  return { decimal: dec, binary: dec.toString(2), octal: dec.toString(8), hex: dec.toString(16).toUpperCase() };
}

export function baseArithmetic(a: string, b: string, op: 'add' | 'subtract', base: 2 | 8 | 10 | 16): BaseResult | null {
  const x = convertBase(a, base);
  const y = convertBase(b, base);
  if (!x || !y) return null;
  const dec = op === 'add' ? x.decimal + y.decimal : x.decimal - y.decimal;
  if (dec < 0 || !Number.isSafeInteger(dec)) return null;
  return { decimal: dec, binary: dec.toString(2), octal: dec.toString(8), hex: dec.toString(16).toUpperCase() };
}

// ---------------------------------------------------------------- matrices
export type Matrix = number[][];

function validMatrix(m: Matrix, size: 2 | 3): boolean {
  if (!Array.isArray(m) || m.length !== size) return false;
  return m.every((row) => Array.isArray(row) && row.length === size && row.every((v) => Number.isFinite(v)));
}

export function matrixAdd(a: Matrix, b: Matrix): Matrix | null {
  const size = a.length as 2 | 3;
  if (!validMatrix(a, size) || !validMatrix(b, size) || a.length !== b.length) return null;
  return a.map((row, i) => row.map((v, j) => round6(v + b[i][j])));
}

export function matrixSubtract(a: Matrix, b: Matrix): Matrix | null {
  const size = a.length as 2 | 3;
  if (!validMatrix(a, size) || !validMatrix(b, size) || a.length !== b.length) return null;
  return a.map((row, i) => row.map((v, j) => round6(v - b[i][j])));
}

export function matrixMultiply(a: Matrix, b: Matrix): Matrix | null {
  const size = a.length as 2 | 3;
  if (!validMatrix(a, size) || !validMatrix(b, size) || a.length !== b.length) return null;
  const n = size;
  const out: Matrix = [];
  for (let i = 0; i < n; i++) {
    out.push([]);
    for (let j = 0; j < n; j++) {
      let s = 0;
      for (let k = 0; k < n; k++) s += a[i][k] * b[k][j];
      out[i].push(round6(s));
    }
  }
  return out;
}

export function matrixDeterminant(m: Matrix): number | null {
  if (m.length === 2 && validMatrix(m, 2)) {
    return round6(m[0][0] * m[1][1] - m[0][1] * m[1][0]);
  }
  if (m.length === 3 && validMatrix(m, 3)) {
    const [a, b, c] = m[0];
    const [d, e, f] = m[1];
    const [g, h, i] = m[2];
    return round6(a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g));
  }
  return null;
}

export function matrixInverse(m: Matrix): Matrix | null {
  const det = matrixDeterminant(m);
  if (det === null || det === 0) return null;
  if (m.length === 2) {
    const [[a, b], [c, d]] = m;
    return [
      [round6(d / det), round6(-b / det)],
      [round6(-c / det), round6(a / det)],
    ];
  }
  const cof = (r: number, col: number): number => {
    const minor = (m: Matrix, rr: number, cc: number): number => {
      const rows = m.filter((_, x) => x !== rr).map((row) => row.filter((_, y) => y !== cc));
      return rows[0][0] * rows[1][1] - rows[0][1] * rows[1][0];
    };
    const sign = (r + col) % 2 === 0 ? 1 : -1;
    return sign * minor(m, r, col);
  };
  const adj: Matrix = [];
  for (let r = 0; r < 3; r++) {
    adj.push([]);
    for (let col = 0; col < 3; col++) adj[r].push(round6(cof(col, r) / det));
  }
  return adj;
}
