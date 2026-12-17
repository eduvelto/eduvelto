// SECURITY RULE: all randomness for secrets uses crypto.getRandomValues.
// Math.random MUST NOT appear in this file (the test file greps for it).

const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.<>?';
const AMBIGUOUS = new Set(['0', 'O', '1', 'l', 'I', '|']);

function cryptoInt(bound: number): number {
  // Unbiased rejection sampling on crypto randomness.
  if (!Number.isSafeInteger(bound) || bound <= 0) throw new Error('Bound must be a positive integer');
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('This browser does not provide secure random numbers — password generation is unavailable here');
  }
  if (bound <= 0x100000000) {
    const range = 0x100000000;
    const limit = range - (range % bound);
    const buf = new Uint32Array(1);
    for (;;) {
      cryptoObj.getRandomValues(buf);
      if (buf[0] < limit) return buf[0] % bound;
    }
  }
  // Wider bounds need 64-bit draws — with a 32-bit draw the rejection
  // limit collapses to 0 and the loop would never return.
  const boundBig = BigInt(bound);
  const rangeBig = 1n << 64n;
  const limitBig = rangeBig - (rangeBig % boundBig);
  const bufBig = new BigUint64Array(1);
  for (;;) {
    cryptoObj.getRandomValues(bufBig);
    if (bufBig[0] < limitBig) return Number(bufBig[0] % boundBig);
  }
}

export interface PasswordOptions {
  length?: number; // default 16, range 8-64
  lower?: boolean; // default true
  upper?: boolean; // default true
  digits?: boolean; // default true
  symbols?: boolean; // default true
  avoidAmbiguous?: boolean; // default false
}

/** Generate a password. Guarantees >=1 char from every enabled set. */
export function generatePassword(options: PasswordOptions = {}): string {
  const length = options.length ?? 16;
  const useLower = options.lower ?? true;
  const useUpper = options.upper ?? true;
  const useDigits = options.digits ?? true;
  const useSymbols = options.symbols ?? true;
  if (!Number.isInteger(length) || length < 8 || length > 64) {
    throw new Error(`Password length must be 8-64, got ${length}`);
  }
  const sets: string[] = [];
  if (useLower) sets.push(LOWER);
  if (useUpper) sets.push(UPPER);
  if (useDigits) sets.push(DIGITS);
  if (useSymbols) sets.push(SYMBOLS);
  if (sets.length === 0) throw new Error('Turn on at least one character set');
  const clean = (s: string) =>
    options.avoidAmbiguous ? [...s].filter((c) => !AMBIGUOUS.has(c)).join('') : s;
  const cleaned = sets.map(clean);
  if (cleaned.some((s) => s === '')) throw new Error('A character set became empty after removing ambiguous characters');
  const pool = cleaned.join('');
  const chars: string[] = [];
  // One guaranteed char per enabled set, then fill, then shuffle (Fisher-Yates).
  for (const s of cleaned) chars.push(s[cryptoInt(s.length)]);
  while (chars.length < length) chars.push(pool[cryptoInt(pool.length)]);
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = cryptoInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

/* ------------------------------------------------------- Password strength */

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Very weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  entropyBits: number;
  crackTimeText: string;
  issues: string[];
  suggestions: string[];
}

const COMMON_PASSWORDS = new Set([
  '123456', 'password', '123456789', '12345678', '12345', '1234567', 'qwerty',
  'abc123', '111111', '123123', 'admin', 'letmein', 'welcome', 'monkey', 'dragon',
  'master', 'sunshine', 'princess', 'football', 'charlie', 'bangladesh', 'dhaka123',
  'bangladesh123', 'password123', '1234', '000000', 'iloveyou', 'trustno1',
]);

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
function bnNum(n: number): string {
  return String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

function crackTimeText(bits: number, lang: 'bn' | 'en'): string {
  // Offline attack at 10 billion guesses/second. Online attacks are far slower.
  const seconds = Math.pow(2, bits) / 1e10;
  const bn = lang === 'bn';
  if (seconds < 1) return bn ? 'এক সেকেন্ডেরও কম' : 'less than a second';
  if (seconds < 60) { const n = Math.round(seconds); return bn ? `${bnNum(n)} সেকেন্ড` : `${n} seconds`; }
  if (seconds < 3600) { const n = Math.round(seconds / 60); return bn ? `${bnNum(n)} মিনিট` : `${n} minutes`; }
  if (seconds < 86400) { const n = Math.round(seconds / 3600); return bn ? `${bnNum(n)} ঘণ্টা` : `${n} hours`; }
  if (seconds < 31557600) { const n = Math.round(seconds / 86400); return bn ? `${bnNum(n)} দিন` : `${n} days`; }
  const years = seconds / 31557600;
  if (years < 100) { const n = Math.round(years); return bn ? `${bnNum(n)} বছর` : `${n} years`; }
  if (years < 1e6) { const n = Math.round(years / 1000); return bn ? `${bnNum(n)} হাজার বছর` : `${n} thousand years`; }
  return bn ? 'শতাব্দীর পর শতাব্দী' : 'centuries';
}

/**
 * zxcvbn-STYLE estimate WITHOUT the zxcvbn dep (its frequency lists are heavy).
 * This is an estimate, not a guarantee — the UI must say so. Predictable
 * shapes (a common word with digits/symbols padded on, one repeated
 * character) cap the effective entropy, so the crack-time figure never
 * flatters a password an attacker tries early.
 */
export function passwordStrength(pw: string, lang: 'bn' | 'en' = 'en'): PasswordStrength {
  const bn = lang === 'bn';
  const issues: string[] = [];
  const suggestions: string[] = [];
  if (pw === '') {
    return { score: 0, label: 'Very weak', entropyBits: 0, crackTimeText: bn ? 'সঙ্গে সঙ্গে' : 'instantly', issues: [bn ? 'আগে পাসওয়ার্ড লিখুন' : 'Type a password first'], suggestions: [] };
  }
  const chars = [...pw];
  const exactCommon = COMMON_PASSWORDS.has(pw.toLowerCase());
  // "Password123!" is still the common word "password" with padding.
  const core = pw.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');
  const commonCore = !exactCommon && core.length >= 4 &&
    [...COMMON_PASSWORDS].some((w) => /^[a-z]+$/.test(w) && (core === w || core.includes(w)));
  if (exactCommon) issues.push(bn ? 'এটি সবচেয়ে সাধারণ পাসওয়ার্ডগুলোর একটি' : 'This is one of the most common passwords');
  else if (commonCore) issues.push(bn ? 'এর ভেতরে একটি সাধারণ শব্দ আছে — শেষে সংখ্যা বা চিহ্ন যোগ করলেও তা অনুমান করা সহজ' : 'It contains a common word — adding digits or symbols at the end does not make it hard to guess');
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9০-৯]/.test(pw)) pool += 10;
  if (/[^\p{L}\p{N}]/u.test(pw)) pool += 32;
  if (/\p{L}/u.test(pw.replace(/[A-Za-z]/g, ''))) pool += 32;
  let entropyBits = Math.round(chars.length * Math.log2(Math.max(pool, 2)) * 10) / 10;
  const unique = new Set(chars).size;
  const repeatedDominant = chars.length >= 8 && unique <= 2;
  if (/(.)\1{2,}/u.test(pw)) issues.push(bn ? 'একই অক্ষরের পুনরাবৃত্তি (যেমন "aaa") শক্তি প্রায় বাড়ায় না' : 'Repeated characters (like "aaa") add little strength');
  if (/(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf|zxcv)/i.test(pw)) {
    issues.push(bn ? 'সহজ ধারাবাহিকতা আছে (যেমন "1234" বা "abcd")' : 'Contains a simple sequence (like "1234" or "abcd")');
  }
  if (/^(19|20)\d{2}/.test(pw) || /(19|20)\d{2}$/.test(pw)) issues.push(bn ? 'মনে হচ্ছে এতে একটি সাল আছে' : 'Looks like it contains a year');
  if (chars.length < 8) {
    issues.push(bn ? '৮ অক্ষরের কম' : 'Shorter than 8 characters');
    suggestions.push(bn ? 'কমপক্ষে ১২ অক্ষর ব্যবহার করুন — দৈর্ঘ্যই সবচেয়ে কাজের' : 'Use at least 12 characters — length helps most');
  }
  if (pool <= 26) suggestions.push(bn ? 'বড় ও ছোট হাতের অক্ষর মেশান' : 'Mix upper- and lower-case letters');
  if (!/[0-9০-৯]/.test(pw)) suggestions.push(bn ? 'কিছু সংখ্যা যোগ করুন' : 'Add some digits');
  if (!/[^\p{L}\p{N}]/u.test(pw)) suggestions.push(bn ? 'একটি চিহ্ন যোগ করুন (!, @, #, …)' : 'Add a symbol (!, @, #, …)');
  if (suggestions.length === 0) suggestions.push(bn ? 'এটি ভালো পাসওয়ার্ড — তবু প্রতিটি সাইটে আলাদা পাসওয়ার্ড ব্যবহার করুন' : 'This is a solid password — still, use a different one per site');
  // Cap effective entropy for predictable shapes before scoring.
  if (exactCommon) entropyBits = Math.min(entropyBits, 20);
  else if (commonCore) entropyBits = Math.min(entropyBits, 28);
  if (repeatedDominant) entropyBits = Math.min(entropyBits, 20);
  let score: 0 | 1 | 2 | 3 | 4;
  if (exactCommon || chars.length < 6) score = 0;
  else if (entropyBits < 28) score = 1;
  else if (entropyBits < 45) score = 2;
  else if (entropyBits < 65) score = 3;
  else score = 4;
  if (commonCore || repeatedDominant) score = Math.min(score, 1) as 0 | 1;
  else if (issues.length > 0 && score > 2) score = 2;
  const labels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'] as const;
  return { score, label: labels[score], entropyBits, crackTimeText: crackTimeText(entropyBits, lang), issues, suggestions };
}

/* ------------------------------------------------------------ Random numbers */

/** Unbiased crypto random integer in [min, max]. */
export function randomInt(min: number, max: number): number {
  if (!Number.isInteger(min) || !Number.isInteger(max)) {
    throw new Error(`Min and max must be whole numbers — got ${min} and ${max}`);
  }
  if (min > max) throw new Error(`Min (${min}) is bigger than max (${max}) — swap them`);
  return min + cryptoInt(max - min + 1);
}

export function randomInts(count: number, min: number, max: number, unique = false): number[] {
  if (!Number.isInteger(count) || count < 1 || count > 100) {
    throw new Error(`Count must be 1-100, got ${count}`);
  }
  if (unique && max - min + 1 < count) {
    throw new Error(`Cannot pick ${count} unique numbers between ${min} and ${max} — only ${max - min + 1} exist`);
  }
  if (!unique) return Array.from({ length: count }, () => randomInt(min, max));
  const picked = new Set<number>();
  while (picked.size < count) picked.add(randomInt(min, max));
  return [...picked];
}

/** Fisher-Yates shuffle with crypto randomness. Unicode-safe (array of items, not code units). */
export function shuffleFair<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = cryptoInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Fair rotation picker: returns names in a shuffled order with no repeats
 * until everyone has had a turn. Caller stores the queue + index.
 */
export function makeFairQueue(names: readonly string[]): string[] {
  if (names.length === 0) throw new Error('Add at least one name first');
  return shuffleFair(names);
}
