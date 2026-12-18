/**
 * Bijoy <-> Unicode Bengali converters — pure logic (Tools #71, #72).
 *
 * Converts the classic Bijoy (SutonnyMJ) ASCII encoding — the text you get
 * when you copy Bangla out of an old Word/PDF file without the SutonnyMJ
 * font, e.g. `evsjv` (= বাংলা), `Avwg` (= আমি) — to real Unicode Bengali
 * and back. No network, no storage, no DOM; the mapping tables live in
 * `./bijoyMaps` (MIT-licensed reference data, attributed there).
 *
 * How Bijoy differs from Unicode (and why conversion needs reordering):
 * - The pre-posed vowel signs ি / ে / ৈ are typed BEFORE the consonant in
 *   Bijoy (`wK` = কি) but stored AFTER it in Unicode.
 * - ো / ৌ are split in Bijoy: `‡` in front, `v` (া) / `Š` (ৗ) behind.
 * - Reph (র্) is typed AFTER its consonant in Bijoy (`Kg©` = কর্ম) but
 *   stored BEFORE it in Unicode.
 * - Many conjuncts are single Bijoy glyphs (¶ = ক্ষ, Î = ত্র, Á = জ্ঞ).
 *
 * Unmapped characters are left unchanged, never dropped.
 * ASCII digits convert to Bengali digits (0 -> ০) unless
 * `convertDigits: false` is passed.
 */

import { BIJOY_TO_UNICODE_ENTRIES, UNICODE_TO_BIJOY_ENTRIES } from './bijoyMaps';

export interface BijoyConvertOptions {
  /** Convert ASCII digits to Bengali digits (forward) and back (reverse). Default true. */
  convertDigits?: boolean;
}

const HALANT = '্';
const REPH_LETTER = 'র';
const CHANDRABINDU = 'ঁ';

const PRE_KARS = new Set(['ি', 'ৈ', 'ে']);
const POST_KARS = new Set(['া', 'ো', 'ৌ', 'ৗ', 'ু', 'ূ', 'ী', 'ৃ']);
const KARS = new Set([...PRE_KARS, ...POST_KARS]);
/** ং / ঃ / ঁ — treated as nukta by the classic reorder algorithm. */
const NUKTAS = new Set(['ং', 'ঃ', 'ঁ']);
const CONSONANTS = new Set([
  'ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ', 'জ', 'ঝ', 'ঞ',
  'ট', 'ঠ', 'ড', 'ঢ', 'ণ', 'ত', 'থ', 'দ', 'ধ', 'ন',
  'প', 'ফ', 'ব', 'ভ', 'ম', 'শ', 'ষ', 'স', 'হ', 'য',
  // Nukta letters as precomposed escapes (ড় U+09DC, ঢ় U+09DD, য়
  // U+09DF): a literal typed here can silently be the decomposed
  // letter + U+09BC form, which never matches a single spread char.
  'র', 'ল', '\u09DC', '\u09DD', '\u09DF', 'ং', 'ঃ', 'ঁ', 'ৎ',
]);

const isPreKar = (ch: string | undefined): boolean => ch !== undefined && PRE_KARS.has(ch);
const isPostKar = (ch: string | undefined): boolean => ch !== undefined && POST_KARS.has(ch);
const isKar = (ch: string | undefined): boolean => ch !== undefined && KARS.has(ch);
const isNukta = (ch: string | undefined): boolean => ch !== undefined && NUKTAS.has(ch);
const isConsonant = (ch: string | undefined): boolean =>
  ch !== undefined && CONSONANTS.has(ch);
const isHalant = (ch: string | undefined): boolean => ch === HALANT;
const isSpace = (ch: string | undefined): boolean =>
  ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r';

function buildLookup(
  entries: ReadonlyArray<readonly [string, string]>,
): { map: Map<string, string>; maxKeyLength: number } {
  const map = new Map<string, string>();
  let maxKeyLength = 0;
  for (const [key, value] of entries) {
    if (!map.has(key)) map.set(key, value);
    if (key.length > maxKeyLength) maxKeyLength = key.length;
  }
  return { map, maxKeyLength };
}

const BIJOY_TO_UNICODE = buildLookup(BIJOY_TO_UNICODE_ENTRIES);
const UNICODE_TO_BIJOY = buildLookup(UNICODE_TO_BIJOY_ENTRIES);

const ASCII_DIGITS = new Set(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
const BENGALI_DIGITS = new Set(['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']);

/**
 * Longest-match tokeniser over a lookup table. Characters with no mapping
 * pass through unchanged. Longest match matters: e.g. `K¡` must become ক্ব,
 * not ক + ¡, and `চ্ছ্ব` must stay one conjunct.
 */
function tokenise(
  input: string,
  lookup: { map: Map<string, string>; maxKeyLength: number },
  skipDigits: boolean,
  digitSet: ReadonlySet<string>,
): string {
  let out = '';
  let i = 0;
  while (i < input.length) {
    let matched = false;
    const maxLen = Math.min(lookup.maxKeyLength, input.length - i);
    for (let len = maxLen; len >= 1; len--) {
      const piece = input.slice(i, i + len);
      if (skipDigits && len === 1 && digitSet.has(piece)) break;
      const mapped = lookup.map.get(piece);
      if (mapped !== undefined) {
        out += mapped;
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) {
      out += input[i];
      i += 1;
    }
  }
  return out;
}

/**
 * Reorder pass for Bijoy -> Unicode: moves pre-posed vowel signs after
 * their consonant cluster, joins split ো / ৌ, and moves a trailing reph
 * (র্) in front of its cluster. Follows the classic reorder rules.
 */
function rearrangeBijoyToUnicode(text: string): string {
  // In-place splice, never [...slice, ...slice] rebuilds: rebuilding
  // the whole array per rule hit made conversion O(n^2) with huge
  // allocations — a 40,000-char paste took ~8 s and froze the tab
  // (phase2 fix, 18 Dec 2026). Splice is a fast memmove.
  const a = [...text];
  for (let i = 0; i < a.length; i++) {
    // Rule A: kar + halant + next -> halant + next + kar.
    if (
      i > 0 &&
      isHalant(a[i]) &&
      (isKar(a[i - 1]) || isNukta(a[i - 1])) &&
      i < a.length - 1
    ) {
      const kar = a[i - 1];
      a.splice(i - 1, 3, a[i], a[i + 1], kar);
    }
    // Rule B: র + halant + kar -> kar + র + halant.
    if (
      i > 0 &&
      i < a.length - 1 &&
      isHalant(a[i]) &&
      a[i - 1] === REPH_LETTER &&
      !isHalant(a[i - 2]) &&
      isKar(a[i + 1])
    ) {
      const reph = a[i - 1];
      const halant = a[i];
      a.splice(i - 1, 3, a[i + 1], reph, halant);
    }
    // Rule C: reph — র + halant after a cluster moves in front of it.
    if (i < a.length - 1 && a[i] === REPH_LETTER && isHalant(a[i + 1]) && !isHalant(a[i - 1])) {
      let j = 1;
      while (true) {
        if (i - j < 0) break;
        if (isConsonant(a[i - j]) && isHalant(a[i - j - 1])) j += 2;
        else if (j === 1 && isKar(a[i - j])) j += 1;
        else break;
      }
      const cluster = a.slice(i - j, i);
      a.splice(i - j, j + 2, a[i], a[i + 1], ...cluster);
      i += 1;
      continue;
    }
    // Rule D: pre-posed kar moves after the following consonant cluster;
    // ে + া joins into ো, ে + ৗ joins into ৌ.
    if (i < a.length - 1 && isPreKar(a[i]) && !isSpace(a[i + 1])) {
      let j = 1;
      while (isConsonant(a[i + j])) {
        if (isHalant(a[i + j + 1])) j += 2;
        else break;
      }
      let joined = a[i];
      let extra = 0;
      if (a[i] === 'ে' && a[i + j + 1] === 'া') {
        joined = 'ো';
        extra = 1;
      } else if (a[i] === 'ে' && a[i + j + 1] === 'ৗ') {
        joined = 'ৌ';
        extra = 1;
      }
      const cluster = a.slice(i + 1, i + j + 1);
      a.splice(i, j + extra + 1, ...cluster, joined);
      i += j;
    }
    // Rule E: চন্দ্রবিন্দু before a post-kar swaps places with it.
    if (i < a.length - 1 && a[i] === CHANDRABINDU && isPostKar(a[i + 1])) {
      a.splice(i, 2, a[i + 1], a[i]);
    }
  }
  return a.join('');
}

/**
 * Reorder pass for Unicode -> Bijoy: moves pre-posed vowel signs before
 * their consonant cluster, and moves a leading reph (র্) after its
 * cluster. Follows the classic reorder rules.
 */
function rearrangeUnicodeToBijoy(text: string): string {
  const a = [...text]; // in-place splice — see rearrangeBijoyToUnicode
  let barrier = 0;
  for (let i = 0; i < a.length; i++) {
    // Rule A: a pre-kar moves before the consonant cluster in front of it.
    if (i < a.length && isPreKar(a[i])) {
      let j = 1;
      while (isConsonant(a[i - j])) {
        if (i - j < 0) break;
        if (i - j <= barrier) break;
        if (isHalant(a[i - j - 1])) j += 2;
        else break;
      }
      const cluster = a.slice(i - j, i);
      a.splice(i - j, j + 1, a[i], ...cluster);
      barrier = i + 1;
      continue;
    }
    // Rule B: র + halant moves after the consonant cluster behind it.
    if (i < a.length - 1 && isHalant(a[i]) && a[i - 1] === REPH_LETTER && !isHalant(a[i - 2])) {
      let j = 1;
      let foundPreKar = 0;
      while (true) {
        if (isConsonant(a[i + j]) && isHalant(a[i + j + 1])) j += 2;
        else if (isConsonant(a[i + j]) && isPreKar(a[i + j + 1])) {
          foundPreKar = 1;
          break;
        } else break;
      }
      const preKar = a.slice(i + j + 1, i + j + foundPreKar + 1);
      const cluster = a.slice(i + 1, i + j + 1);
      a.splice(i - 1, j + foundPreKar + 2, ...preKar, ...cluster, a[i - 1], a[i]);
      i += j + foundPreKar;
      barrier = i + 1;
      continue;
    }
  }
  return a.join('');
}

/**
 * Convert Bijoy (SutonnyMJ) ASCII text to Unicode Bengali.
 *
 * Verified examples: `Avwg` -> আমি, `evsjv` -> বাংলা, `wk¶K` -> শিক্ষক,
 * `Kg©` -> কর্ম, `‡Kv_vq` -> কোথায়, `cÖ_g` -> প্রথম, `K„lK` -> কৃষক,
 * `w¯’wZ` -> স্থিতি, `wb‡` + backtick + `©k` -> নির্দেশ (see tests).
 */
export function bijoyToUnicode(input: string, options?: BijoyConvertOptions): string {
  if (typeof input !== 'string') throw new Error('bijoyToUnicode input must be a string');
  const convertDigits = options?.convertDigits ?? true;
  const mapped = tokenise(input, BIJOY_TO_UNICODE, !convertDigits, ASCII_DIGITS);
  const reordered = rearrangeBijoyToUnicode(mapped);
  // Safety net: অ followed by া is আ (the table's `Av` entry normally
  // covers this, but a split replacement can still produce অা).
  return reordered.replace(/অা/g, 'আ');
}

/**
 * Convert Unicode Bengali to Bijoy (SutonnyMJ) ASCII text.
 *
 * Verified examples: আমি -> `Avwg`, বাংলা -> `evsjv`, শিক্ষক -> `wk¶K`,
 * কর্ম -> `Kg©`, স্থিতি -> `w¯’wZ`, নির্দেশ -> `wb‡` + backtick + `©k` (see tests).
 * Some characters have several Bijoy glyphs (e.g. ্র is Ö, ª and «);
 * the reverse direction always emits the table's canonical glyph, so a
 * round-trip may legitimately return a different-but-equal glyph.
 */
export function unicodeToBijoy(input: string, options?: BijoyConvertOptions): string {
  if (typeof input !== 'string') throw new Error('unicodeToBijoy input must be a string');
  const convertDigits = options?.convertDigits ?? true;
  // Normalise decomposed nukta letters first: many keyboards/pastes
  // produce য + ় (U+09AF U+09BC) instead of precomposed য় (U+09DF),
  // and likewise ড + ় / ঢ + ়. Without this the base letter converts
  // (য -> h) and the nukta leaks through unmapped ("বাংলায়" -> "evsjvh়"
  // instead of "evsjvq").
  const normalised = input
    .replace(/\u09AF\u09BC/g, '\u09DF')
    .replace(/\u09A1\u09BC/g, '\u09DC')
    .replace(/\u09A2\u09BC/g, '\u09DD');
  // Split ো / ৌ into their two Bijoy halves before reordering.
  const split = normalised.replace(/ো/g, 'ো').replace(/ৌ/g, 'ৌ');
  const reordered = rearrangeUnicodeToBijoy(split);
  return tokenise(reordered, UNICODE_TO_BIJOY, !convertDigits, BENGALI_DIGITS);
}
