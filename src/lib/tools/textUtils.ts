/**
 * Shared text helpers for the text tools — pure functions, no DOM.
 * Used by word-counter, text-case-converter, duplicate-line-remover,
 * remove-extra-spaces, find-and-replace and reverse-text.
 */

export interface TextCounts {
  /** Unicode code points (disclosed in the counter UIs). */
  characters: number;
  /** Visible letters (grapheme clusters) — আমি = 2, ক্ষ = 1. */
  graphemes: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  /** Reading time in minutes at ~200 words per minute. */
  readingMinutes: number;
  /** Reading time in seconds (rounded). */
  readingSeconds: number;
}

function countGraphemes(text: string): number {
  const Segmenter = (Intl as unknown as {
    Segmenter?: new (locale: string, opts: { granularity: string }) => {
      segment: (t: string) => Iterable<unknown>;
    };
  }).Segmenter;
  if (Segmenter) {
    let n = 0;
    for (const _seg of new Segmenter('bn', { granularity: 'grapheme' }).segment(text)) n += 1;
    return n;
  }
  return [...text].length;
}

export function countText(rawText: string): TextCounts {
  // CRLF/CR line endings count as one line break, not an extra
  // invisible character per line.
  const text = rawText.replace(/\r\n?/g, '\n');
  const characters = [...text].length;
  const graphemes = countGraphemes(text);
  const charactersNoSpaces = [...text.replace(/\s/g, '')].length;
  const trimmed = text.trim();
  // A word must contain a letter or digit — "— — —" is not 3 words.
  const words =
    trimmed === ''
      ? 0
      : trimmed.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  // Protect decimal points (3.14) so they do not split sentences.
  const protectedText = trimmed.replace(/([\d০-৯])\.([\d০-৯])/g, '$1\u0000$2');
  const sentences =
    trimmed === ''
      ? 0
      : protectedText
          .split(/[.!?।]+/)
          .filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
  const paragraphs = trimmed === '' ? 0 : trimmed.split(/\n\s*\n/).filter((p) => p.trim() !== '').length;
  const lines = text === '' ? 0 : text.split('\n').length;
  const readingMinutes = words / 200;
  return {
    characters,
    graphemes,
    charactersNoSpaces,
    words,
    sentences,
    paragraphs,
    lines,
    readingMinutes,
    readingSeconds: Math.round(readingMinutes * 60),
  };
}


/* ------------------------------------------------------------ SMS segments */

// GSM 03.38 basic character set (1 septet each) + extension set
// (2 septets each: escape + char). Any character outside these forces
// the whole message to UCS-2: 70 chars in one segment, 67 per
// concatenated segment (vs GSM-7 160 / 153). Bangla always = UCS-2.
const GSM7_BASIC = new Set(
  '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà',
);
const GSM7_EXT = new Set('^{}\\\[~]|€\f');

export interface SmsInfo {
  encoding: 'GSM-7' | 'UCS-2';
  /** Septets (GSM-7) or UTF-16 code units (UCS-2). */
  units: number;
  segments: number;
  /** Capacity of one segment at the current segment count. */
  perSegment: number;
  /** Units still free before another segment is needed. */
  remaining: number;
}

export function smsInfo(text: string): SmsInfo {
  let units = 0;
  let gsm = true;
  for (const ch of text) {
    if (GSM7_BASIC.has(ch)) units += 1;
    else if (GSM7_EXT.has(ch)) units += 2;
    else {
      gsm = false;
      break;
    }
  }
  if (!gsm) units = text.length; // UTF-16 code units
  const single = gsm ? 160 : 70;
  const multi = gsm ? 153 : 67;
  const segments = units === 0 ? 0 : units <= single ? 1 : Math.ceil(units / multi);
  const perSegment = segments <= 1 ? single : multi;
  const capacity = segments === 0 ? single : segments * perSegment;
  return {
    encoding: gsm ? 'GSM-7' : 'UCS-2',
    units,
    segments,
    perSegment,
    remaining: capacity - units,
  };
}

export type CaseMode =
  | 'upper'
  | 'lower'
  | 'title'
  | 'sentence'
  | 'capitalized'
  | 'toggle'
  | 'camel'
  | 'snake'
  | 'kebab';

export function convertCase(text: string, mode: CaseMode): string {
  switch (mode) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'title':
      // Unicode-aware word start; never capitalise after an apostrophe
      // (don't -> Don't, not Don'T) and handle accented letters (élan).
      return text
        .toLowerCase()
        .replace(/(?<![\p{L}\p{N}'’])[\p{L}]/gu, (c) => c.toUpperCase());
    case 'sentence': {
      const lower = text.toLowerCase();
      return lower.replace(/(^\s*[\p{L}])|([.!?।]\s+[\p{L}])/gu, (c) => c.toUpperCase());
    }
    case 'capitalized':
      return text.replace(/(?<![\p{L}\p{N}'’])[\p{L}]/gu, (c) => c.toUpperCase());
    case 'toggle':
      return [...text].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join('');
    case 'camel':
    case 'snake':
    case 'kebab': {
      const words = text
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
        .split(/[^\p{L}\p{M}\p{N}]+/u)
        .filter(Boolean)
        .map((word) => word.toLowerCase());
      if (mode === 'camel') {
        // Scripts without letter case (e.g. Bangla) cannot mark word
        // boundaries by capitalising — return the words space-joined
        // instead of silently gluing or emptying them.
        const canCapitalise = words.slice(1).some((w) => /\p{Ll}/u.test([...w][0] ?? ''));
        if (words.length > 1 && !canCapitalise) return words.join(' ');
        return words
          .map((word, i) => {
            if (i === 0) return word;
            const first = [...word][0] ?? '';
            return first.toUpperCase() + word.slice(first.length);
          })
          .join('');
      }
      if (mode === 'snake') return words.join('_');
      return words.join('-');
    }
    default:
      return text;
  }
}

/**
 * Split text into lines: CRLF and lone CR both break lines, and one
 * trailing line terminator does not create a phantom blank line
 * ("a\nb\n" is 2 lines; "a\n\n" is "a" plus one real blank line).
 * Empty text is zero lines.
 */
export function splitLines(text: string): string[] {
  if (text === '') return [];
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

export interface DedupeOptions {
  ignoreCase?: boolean;
  trimLines?: boolean;
  sort?: boolean;
  removeBlankLines?: boolean;
}

export interface DedupeResult {
  result: string;
  originalCount: number;
  uniqueCount: number;
  removed: number;
}

export function dedupeLines(text: string, options?: DedupeOptions): DedupeResult {
  const ignoreCase = options?.ignoreCase ?? false;
  const trimLines = options?.trimLines ?? true;
  let lines = splitLines(text).map((line) => (trimLines ? line.trim() : line));
  const originalCount = lines.length;
  if (options?.removeBlankLines) lines = lines.filter((line) => line.trim() !== '');
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const line of lines) {
    // NFC so the same visible line typed two ways (é vs e + combining
    // accent, common from different keyboards) counts as one line.
    const key = (ignoreCase ? line.toLowerCase() : line).normalize('NFC');
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(line);
    }
  }
  if (options?.sort) unique.sort((a, b) => new Intl.Collator('bn').compare(a, b));
  return {
    result: unique.join('\n'),
    originalCount,
    uniqueCount: unique.length,
    removed: originalCount - unique.length,
  };
}

export function removeExtraSpaces(text: string, removeBlankLines = false): string {
  // Copied text often carries non-breaking / em spaces between words;
  // they are extra spaces too. Zero-width space is not a space and stays.
  let out = splitLines(text)
    .map((line) => line.replace(/[ \t\u00A0\u2000-\u200A\u202F\u205F\u3000]+/g, ' ').trim())
    .join('\n');
  if (removeBlankLines) out = out.split('\n').filter((line) => line !== '').join('\n');
  return out;
}

export interface FindReplaceOptions {
  caseSensitive?: boolean;
  wholeWord?: boolean;
  useRegex?: boolean;
}

export interface FindReplaceResult {
  result: string;
  count: number;
}

export function findAndReplace(
  text: string,
  find: string,
  replace: string,
  options?: FindReplaceOptions,
): FindReplaceResult {
  if (find === '') return { result: text, count: 0 };
  let pattern: RegExp;
  if (options?.useRegex) {
    try {
      // Whole-word applies in regex mode too (it was silently ignored):
      // wrap the pattern in Unicode word boundaries.
      const body = options?.wholeWord
        ? `(?<![\\p{L}\\p{M}\\p{N}_])(?:${find})(?![\\p{L}\\p{M}\\p{N}_])`
        : find;
      const flags = `${options?.caseSensitive ? 'g' : 'gi'}${options?.wholeWord ? 'u' : ''}`;
      pattern = new RegExp(body, flags);
    } catch (err) {
      throw new Error(`Invalid regular expression: ${err instanceof Error ? err.message : String(err)}`);
    }
  } else {
    const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Unicode word boundaries: JS \b is ASCII-only, so a Bangla
    // whole-word search would never match.
    const body = options?.wholeWord
      ? `(?<![\\p{L}\\p{M}\\p{N}_])${escaped}(?![\\p{L}\\p{M}\\p{N}_])`
      : escaped;
    pattern = new RegExp(body, options?.caseSensitive ? 'gu' : 'giu');
  }
  const matches = text.match(pattern);
  // Plain mode: the replacement is literal text — "$&" / "$`" in it
  // must not be read as replacement patterns. Regex mode keeps $1.
  const result = options?.useRegex
    ? text.replace(pattern, replace)
    : text.replace(pattern, () => replace);
  return { result, count: matches ? matches.length : 0 };
}

export type ReverseMode = 'characters' | 'words' | 'lines';

export function reverseText(text: string, mode: ReverseMode): string {
  if (mode === 'words') return text.split(/(\s+)/).reverse().join('');
  if (mode === 'lines') return text.split('\n').reverse().join('\n');
  return [...text].reverse().join('');
}

/* ------------------------------------------------------------ Text sorting */

export type SortMode = 'az' | 'za' | 'numeric' | 'length' | 'length-desc' | 'reverse' | 'shuffle';

export interface SortLinesOptions {
  mode: SortMode;
  dedupe?: 'none' | 'first' | 'last';
  ignoreCase?: boolean;
  trim?: boolean;
  blanks?: 'keep' | 'remove' | 'one';
}

export interface SortedLines {
  lines: string[];
  totalLines: number;
  nonBlank: number;
  distinct: number;
  duplicateOccurrences: number;
  duplicateGroups: number;
}

const bnCollator = new Intl.Collator('bn');
function banglaAwareCompare(a: string, b: string): number {
  // Bangla-aware collation: Intl.Collator('bn') orders Bangla correctly;
  // falls back gracefully for mixed text. Never sort Bangla with English collation.
  return bnCollator.compare(a, b);
}

/**
 * Sort/dedupe lines. `shuffle` uses crypto randomness when available
 * (falls back to Math.random only for ordering, never for secrets).
 * Hand-check: ["10","2","1"] numeric -> ["1","2","10"].
 */
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

/** Number at the start of a line, Bangla digits and commas included. */
function leadingNumber(line: string): number | null {
  const latin = line.trim().replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
  const m = /^[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|^[+-]?\.\d+/.exec(latin);
  if (!m) return null;
  const n = Number(m[0].replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}

export function sortTextLines(text: string, options: SortLinesOptions): SortedLines {
  const { mode, dedupe = 'none', ignoreCase = false, trim = false, blanks = 'keep' } = options;
  let lines = splitLines(text);
  const totalLines = lines.length;
  if (trim) lines = lines.map((l) => l.trim());
  const key = (l: string) => (ignoreCase ? l.toLowerCase() : l).normalize('NFC');
  const counts = new Map<string, number>();
  // Blank lines are not duplicates of each other (distinct excludes
  // them too, and dedupe keeps them) — counting them inflated the tiles.
  for (const l of lines) {
    if (l.trim() === '') continue;
    counts.set(key(l), (counts.get(key(l)) ?? 0) + 1);
  }
  const nonBlank = lines.filter((l) => l.trim() !== '').length;
  const distinct = new Set(lines.filter((l) => l.trim() !== '').map(key)).size;
  let duplicateOccurrences = 0;
  let duplicateGroups = 0;
  counts.forEach((c) => {
    if (c > 1) {
      duplicateGroups += 1;
      duplicateOccurrences += c - 1;
    }
  });
  if (dedupe !== 'none') {
    const seen = new Set<string>();
    const kept: string[] = [];
    const order = dedupe === 'last' ? [...lines].reverse() : lines;
    for (const l of order) {
      const k = key(l);
      if (l.trim() === '' || !seen.has(k)) {
        seen.add(k);
        kept.push(l);
      }
    }
    lines = dedupe === 'last' ? kept.reverse() : kept;
  }
  if (blanks === 'remove') lines = lines.filter((l) => l.trim() !== '');
  else if (blanks === 'one') {
    const out: string[] = [];
    let prevBlank = false;
    for (const l of lines) {
      const blank = l.trim() === '';
      if (blank && prevBlank) continue;
      out.push(l);
      prevBlank = blank;
    }
    lines = out;
  }
  const compare = (a: string, b: string): number =>
    banglaAwareCompare(ignoreCase ? a.toLowerCase() : a, ignoreCase ? b.toLowerCase() : b);
  const numericAware = (a: string, b: string): number => {
    const na = leadingNumber(a);
    const nb = leadingNumber(b);
    // Numbered lines first in numeric order; a blank line is not zero,
    // and unnumbered lines follow in alphabetical order.
    if (na !== null && nb !== null) return na - nb || compare(a, b);
    if (na !== null) return -1;
    if (nb !== null) return 1;
    if (a.trim() === '' && b.trim() !== '') return 1;
    if (b.trim() === '' && a.trim() !== '') return -1;
    return compare(a, b);
  };
  switch (mode) {
    case 'az':
      lines = [...lines].sort(compare);
      break;
    case 'za':
      lines = [...lines].sort((a, b) => compare(b, a));
      break;
    case 'numeric':
      lines = [...lines].sort(numericAware);
      break;
    case 'length':
    case 'length-desc': {
      // Graphemes (visible letters), not UTF-16 units: ক্ষ is one letter.
      const dir = mode === 'length' ? 1 : -1;
      const lengths = new Map(lines.map((l) => [l, countGraphemes(l)]));
      lines = [...lines].sort((a, b) => dir * ((lengths.get(a) ?? 0) - (lengths.get(b) ?? 0)) || compare(a, b));
      break;
    }
    case 'reverse':
      lines = [...lines].reverse();
      break;
    case 'shuffle': {
      lines = [...lines];
      const cryptoObj = typeof globalThis.crypto !== 'undefined' ? globalThis.crypto : null;
      for (let idx = lines.length - 1; idx > 0; idx -= 1) {
        let j: number;
        if (cryptoObj) {
          const buf = new Uint32Array(1);
          cryptoObj.getRandomValues(buf);
          j = buf[0] % (idx + 1);
        } else {
          j = Math.floor(Math.random() * (idx + 1));
        }
        [lines[idx], lines[j]] = [lines[j], lines[idx]];
      }
      break;
    }
    default:
      break;
  }
  return { lines, totalLines, nonBlank, distinct, duplicateOccurrences, duplicateGroups };
}
