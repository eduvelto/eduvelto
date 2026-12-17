// Eduvelto — Passphrase Generator engine (Privacy batch, 6 Dec 2026).
//
// Mirrors printxpdf.com/tools/passphrase-generator: random common
// English words joined into a memorable passphrase, with the strength
// shown in bits. Words come from the EFF large wordlist
// (src/lib/tools/passphraseWords.ts, 7,772 words, public domain),
// picked with unbiased cryptographic randomness
// (crypto.getRandomValues) — never by hand, never Math.random.
// Each word adds log2(7772) = about 12.9 bits, so five words give
// about 65 bits and seven about 90 bits.

import { PASSPHRASE_WORDS, PASSPHRASE_WORD_COUNT } from './passphraseWords';

export { PASSPHRASE_WORDS, PASSPHRASE_WORD_COUNT };

/** Bits of strength one word adds, from the list size. */
export const BITS_PER_WORD = Math.log2(PASSPHRASE_WORD_COUNT);

export type CapitalizeMode = 'none' | 'first' | 'all';

export interface PassphraseOptions {
  /** Number of words. Default 5. Range 3–10. */
  words?: number;
  /** Word separator. Default '-'. Use '' for no separator. */
  separator?: string;
  /** Capitalisation. Default 'none'. */
  capitalize?: CapitalizeMode;
  /** Append a random two-digit number (10–99). Default false. */
  addNumber?: boolean;
}

export interface GeneratedPassphrase {
  text: string;
  words: number;
  entropyBits: number;
}

/** Unbiased random integer in [0, bound) from crypto.getRandomValues. */
export function cryptoInt(bound: number, randomValues?: (buf: Uint32Array) => void): number {
  if (!Number.isInteger(bound) || bound <= 0 || bound > 0x100000000) {
    throw new Error('Bound must be a positive integer');
  }
  const getRandom = randomValues ?? ((buf: Uint32Array) => {
    const cryptoObj = globalThis.crypto;
    if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
      throw new Error('This browser does not provide secure random numbers — passphrase generation is unavailable here');
    }
    cryptoObj.getRandomValues(buf);
  });
  const range = 0x100000000;
  const limit = range - (range % bound);
  const buf = new Uint32Array(1);
  for (;;) {
    getRandom(buf);
    if (buf[0] < limit) return buf[0] % bound;
  }
}

function validateOptions(options: PassphraseOptions): Required<PassphraseOptions> {
  const words = options.words ?? 5;
  if (!Number.isInteger(words) || words < 3 || words > 10) {
    throw new Error(`Word count must be 3-10, got ${words}`);
  }
  const separator = options.separator ?? '-';
  if (typeof separator !== 'string' || separator.length > 3) {
    throw new Error('Separator must be a string of at most 3 characters');
  }
  const capitalize = options.capitalize ?? 'none';
  if (capitalize !== 'none' && capitalize !== 'first' && capitalize !== 'all') {
    throw new Error(`Capitalise mode must be none, first or all, got ${capitalize}`);
  }
  return { words, separator, capitalize, addNumber: options.addNumber ?? false };
}

/** Strength in bits for a passphrase of `wordCount` words. */
export function passphraseEntropyBits(wordCount: number, addNumber = false): number {
  // The optional number is uniform over 10-99 (90 values), so it adds
  // log2(90) ≈ 6.5 bits. Predictable capitals add nothing and are not counted.
  const bits = wordCount * BITS_PER_WORD + (addNumber ? Math.log2(90) : 0);
  return Math.round(bits * 10) / 10;
}

function applyCapitalize(word: string, mode: CapitalizeMode, index: number): string {
  if (mode === 'all') return word[0].toUpperCase() + word.slice(1);
  if (mode === 'first' && index === 0) return word[0].toUpperCase() + word.slice(1);
  return word;
}

/**
 * Generate one passphrase. `randomValues` is an injectable source of
 * randomness for tests; production callers omit it and get
 * crypto.getRandomValues.
 */
export function generatePassphrase(
  options: PassphraseOptions = {},
  randomValues?: (buf: Uint32Array) => void,
): GeneratedPassphrase {
  const opts = validateOptions(options);
  const picked: string[] = [];
  for (let i = 0; i < opts.words; i += 1) {
    const word = PASSPHRASE_WORDS[cryptoInt(PASSPHRASE_WORD_COUNT, randomValues)];
    picked.push(applyCapitalize(word, opts.capitalize, i));
  }
  let text = picked.join(opts.separator);
  if (opts.addNumber) {
    const num = 10 + cryptoInt(90, randomValues);
    text += `${opts.separator}${num}`;
  }
  return { text, words: opts.words, entropyBits: passphraseEntropyBits(opts.words, opts.addNumber) };
}

/** Generate `count` passphrases (default 5, range 1–10). */
export function generatePassphrases(
  options: PassphraseOptions = {},
  count = 5,
  randomValues?: (buf: Uint32Array) => void,
): GeneratedPassphrase[] {
  if (!Number.isInteger(count) || count < 1 || count > 10) {
    throw new Error(`Count must be 1-10, got ${count}`);
  }
  const out: GeneratedPassphrase[] = [];
  for (let i = 0; i < count; i += 1) out.push(generatePassphrase(options, randomValues));
  return out;
}

/** Short strength label for an entropy figure. */
export function passphraseStrengthLabel(bits: number): string {
  if (bits < 40) return 'weak';
  if (bits < 60) return 'fair';
  if (bits < 80) return 'good';
  return 'strong';
}
