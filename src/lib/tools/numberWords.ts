/**
 * Number to words — English and Bangla. Pure functions.
 * English uses thousand/million/billion/trillion groups; Bangla uses the
 * South Asian system (হাজার / লক্ষ / কোটি) with the standard 0–99 word list.
 * Supports negatives and decimals (spoken digit by digit after "point" /
 * "দশমিক"). Safe integers only beyond the decimal point are spoken exactly.
 */

const EN_ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const EN_SCALES = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion'];

/**
 * Plain decimal string for a finite non-negative number, expanding
 * exponent notation: String(0.0000001) is "1e-7", and splitting that
 * on '.' used to yield NO fractional digits, so the words came out
 * as "zero point " with nothing after it (phase2 fix, 18 Dec 2026).
 */
function plainDecimalString(abs: number): string {
  const raw = String(abs);
  if (!/[eE]/.test(raw)) return raw;
  const [mantissa, expText] = raw.split(/[eE]/);
  const exp = Number(expText);
  const [intDigits, fracDigits = ''] = mantissa.split('.');
  const digits = intDigits + fracDigits;
  const pointAt = intDigits.length + exp;
  if (pointAt <= 0) return `0.${'0'.repeat(-pointAt)}${digits}`;
  if (pointAt >= digits.length) return digits + '0'.repeat(pointAt - digits.length);
  return `${digits.slice(0, pointAt)}.${digits.slice(pointAt)}`;
}

/**
 * Round to 2 decimals (poisha) half-up on the DECIMAL string, not on
 * the binary float: Math.round(1.005 * 100) is 100 (1.005 is stored
 * as 1.00499999…), so a cheque for ৳1.005 used to read "Taka one
 * only" instead of ৳1.01. The shortest-round-trip string is what the
 * user typed, so rounding that is the honest amount.
 */
function roundToPoisha(value: number): number {
  const plain = plainDecimalString(Math.abs(value));
  const [intPart, fracPart = ''] = plain.split('.');
  const frac = (fracPart + '000').slice(0, 3);
  let poisha = Number(frac.slice(0, 2));
  let taka = Number(intPart);
  if (Number(frac[2]) >= 5) {
    poisha += 1;
    if (poisha === 100) {
      poisha = 0;
      taka += 1;
    }
  }
  return taka + poisha / 100;
}

function enBelow1000(n: number): string {
  const parts: string[] = [];
  if (n >= 100) {
    parts.push(`${EN_ONES[Math.floor(n / 100)]} hundred`);
    n %= 100;
  }
  if (n >= 20) {
    parts.push(EN_TENS[Math.floor(n / 10)] + (n % 10 ? `-${EN_ONES[n % 10]}` : ''));
  } else if (n > 0) {
    parts.push(EN_ONES[n]);
  }
  return parts.join(' ');
}

export function numberToEnglishWords(value: number): string {
  if (!Number.isFinite(value)) throw new Error('Enter a finite number.');
  // Beyond sextillion the scale word would be silently dropped
  // (1e24 used to read as just "one") — refuse instead of lying.
  if (Math.abs(value) >= 1e24) throw new Error('Number is too large to write in English words.');
  if (value === 0) return 'zero';
  const negative = value < 0;
  const abs = Math.abs(value);
  const intPart = Math.floor(abs);
  const fracPart = abs - intPart;
  let groups: string[] = [];
  let rest = intPart;
  let scale = 0;
  if (intPart === 0) groups = ['zero'];
  while (rest > 0) {
    const chunk = rest % 1000;
    if (chunk > 0) {
      const words = enBelow1000(chunk);
      groups.unshift(EN_SCALES[scale] ? `${words} ${EN_SCALES[scale]}` : words);
    }
    rest = Math.floor(rest / 1000);
    scale += 1;
  }
  let out = groups.join(' ');
  if (fracPart > 0) {
    const digits = plainDecimalString(abs).split('.')[1] ?? '';
    out += ` point ${[...digits].map((d) => (d === '0' ? 'zero' : EN_ONES[Number(d)])).join(' ')}`;
  }
  return negative ? `negative ${out}` : out;
}

const BN_WORDS = ['শূন্য', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়',
  'দশ', 'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ',
  'বিশ', 'একুশ', 'বাইশ', 'তেইশ', 'চব্বিশ', 'পঁচিশ', 'ছাব্বিশ', 'সাতাশ', 'আটাশ', 'ঊনত্রিশ',
  'ত্রিশ', 'একত্রিশ', 'বত্রিশ', 'তেত্রিশ', 'চৌত্রিশ', 'পঁয়ত্রিশ', 'ছত্রিশ', 'সাঁইত্রিশ', 'আটত্রিশ', 'ঊনচল্লিশ',
  'চল্লিশ', 'একচল্লিশ', 'বিয়াল্লিশ', 'তেতাল্লিশ', 'চুয়াল্লিশ', 'পঁয়তাল্লিশ', 'ছেচল্লিশ', 'সাতচল্লিশ', 'আটচল্লিশ', 'ঊনপঞ্চাশ',
  'পঞ্চাশ', 'একান্ন', 'বাহান্ন', 'তিপ্পান্ন', 'চুয়ান্ন', 'পঞ্চান্ন', 'ছাপ্পান্ন', 'সাতান্ন', 'আটান্ন', 'ঊনষাট',
  'ষাট', 'একষট্টি', 'বাষট্টি', 'তেষট্টি', 'চৌষট্টি', 'পঁয়ষট্টি', 'ছেষট্টি', 'সাতষট্টি', 'আটষট্টি', 'ঊনসত্তর',
  'সত্তর', 'একাত্তর', 'বাহাত্তর', 'তিয়াত্তর', 'চুয়াত্তর', 'পঁচাত্তর', 'ছিয়াত্তর', 'সাতাত্তর', 'আটাত্তর', 'ঊনআশি',
  'আশি', 'একাশি', 'বিরাশি', 'তিরাশি', 'চুরাশি', 'পঁচাশি', 'ছিয়াশি', 'সাতাশি', 'আটাশি', 'ঊননব্বই',
  'নব্বই', 'একানব্বই', 'বিরানব্বই', 'তিরানব্বই', 'চুরানব্বই', 'পঁচানব্বই', 'ছিয়ানব্বই', 'সাতানব্বই', 'আটানব্বই', 'নিরানব্বই'];

function bnInt(n: number): string {
  if (n < 100) return BN_WORDS[n];
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const rest = n % 100;
    return rest === 0 ? `${BN_WORDS[h]} শত` : `${BN_WORDS[h]} শত ${BN_WORDS[rest]}`;
  }
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  const parts: string[] = [];
  if (crore > 0) parts.push(`${bnInt(crore)} কোটি`);
  if (lakh > 0) parts.push(`${bnInt(lakh)} লক্ষ`);
  if (thousand > 0) parts.push(`${bnInt(thousand)} হাজার`);
  if (rest > 0) parts.push(bnInt(rest));
  return parts.join(' ');
}

export function numberToBanglaWords(value: number): string {
  if (!Number.isFinite(value)) throw new Error('Enter a finite number.');
  if (value === 0) return 'শূন্য';
  const negative = value < 0;
  const abs = Math.abs(value);
  const intPart = Math.floor(abs);
  const fracPart = abs - intPart;
  let out = bnInt(intPart);
  if (fracPart > 0) {
    const digits = plainDecimalString(abs).split('.')[1] ?? '';
    out += ` দশমিক ${[...digits].map((d) => BN_WORDS[Number(d)]).join(' ')}`;
  }
  return negative ? `ঋণাত্মক ${out}` : out;
}

/** Parse a user-typed number (accepts commas and Bangla digits). Returns null when invalid. */
export function parseNumberInput(raw: string): number | null {
  const bnDigits = '০১২৩৪৫৬৭৮৯';
  const latin = raw.trim().replace(/[০-৯]/g, (d) => String(bnDigits.indexOf(d))).replace(/,/g, '');
  if (latin === '' || !/^-?(\d+(\.\d+)?|\.\d+)$/.test(latin)) return null;
  const n = Number(latin);
  // 24+ integer digits cannot be written out exactly (and the
  // English scale words run out) — reject so the UI shows its
  // "valid number" message instead of wrong words.
  if (!Number.isFinite(n) || Math.abs(n) >= 1e24) return null;
  return n;
}

/**
 * Cheque-style taka amount in words (depth upgrade 17 Dec 2026).
 *
 * Banks in Bangladesh write the amount in words on a cheque as e.g.
 * "Taka one lakh twenty-three thousand four hundred fifty-six only"
 * (South Asian lakh/crore grouping, not million) and in Bangla
 * "এক লক্ষ তেইশ হাজার চার শত ছাপ্পান্ন টাকা মাত্র". Poisha (the
 * fractional part, rounded to 2 decimals) is spoken when present:
 * "… and poisha fifty only" / "… টাকা পঞ্চাশ পয়সা মাত্র".
 *
 * Returns null for negative or non-finite amounts — a cheque amount
 * cannot be negative, so the UI shows an honest message instead.
 */
const EN_SA_ONES = EN_ONES;

function enBelow100(n: number): string {
  if (n < 20) return EN_SA_ONES[n];
  return EN_TENS[Math.floor(n / 10)] + (n % 10 ? `-${EN_SA_ONES[n % 10]}` : '');
}

function enSouthAsian(n: number): string {
  if (n === 0) return 'zero';
  if (n < 100) return enBelow100(n);
  if (n < 1000) {
    const rest = n % 100;
    return rest === 0
      ? `${EN_SA_ONES[Math.floor(n / 100)]} hundred`
      : `${EN_SA_ONES[Math.floor(n / 100)]} hundred ${enBelow100(rest)}`;
  }
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  const parts: string[] = [];
  if (crore > 0) parts.push(`${enSouthAsian(crore)} crore`);
  if (lakh > 0) parts.push(`${enBelow100(lakh)} lakh`);
  if (thousand > 0) parts.push(`${enBelow100(thousand)} thousand`);
  if (rest > 0) parts.push(enSouthAsian(rest));
  return parts.join(' ');
}

export interface TakaChequeWords {
  /** e.g. "Taka one lakh twenty-three thousand only" */
  en: string;
  /** e.g. "এক লক্ষ তেইশ হাজার টাকা মাত্র" */
  bn: string;
  /** Amount rounded to poisha (2 decimals), as shown on the cheque. */
  roundedAmount: number;
}

export function takaChequeWords(value: number): TakaChequeWords | null {
  if (!Number.isFinite(value) || value < 0) return null;
  const roundedAmount = roundToPoisha(value);
  if (!Number.isFinite(roundedAmount)) return null;
  const taka = Math.floor(roundedAmount);
  const poisha = Math.round((roundedAmount - taka) * 100);
  const en =
    poisha > 0
      ? `Taka ${enSouthAsian(taka)} and poisha ${enBelow100(poisha)} only`
      : `Taka ${enSouthAsian(taka)} only`;
  const bn =
    poisha > 0
      ? `${bnInt(taka)} টাকা ${BN_WORDS[poisha]} পয়সা মাত্র`
      : `${bnInt(taka)} টাকা মাত্র`;
  return { en, bn, roundedAmount };
}

/**
 * South Asian digit grouping for display: 1234567 -> "12,34,567"
 * (lakh/crore style used in Bangladesh), keeping up to 2 decimals.
 * Returns "—" for non-finite input so Infinity/NaN never display.
 */
export function formatSouthAsianAmount(value: number): string {
  if (!Number.isFinite(value)) return '—';
  const negative = value < 0;
  const abs = roundToPoisha(value);
  const intPart = String(Math.floor(abs));
  const frac = Math.round((abs - Math.floor(abs)) * 100);
  let grouped: string;
  if (intPart.length <= 3) {
    grouped = intPart;
  } else {
    const last3 = intPart.slice(-3);
    let rest = intPart.slice(0, -3);
    const pairs: string[] = [];
    while (rest.length > 2) {
      pairs.unshift(rest.slice(-2));
      rest = rest.slice(0, -2);
    }
    if (rest) pairs.unshift(rest);
    grouped = `${pairs.join(',')},${last3}`;
  }
  const fracText = frac > 0 ? `.${String(frac).padStart(2, '0')}` : '';
  return `${negative ? '-' : ''}${grouped}${fracText}`;
}
