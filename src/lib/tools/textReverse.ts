// Eduvelto — Reverse Text logic (Text batch, 6 Dec 2026, PrintxPDF replication).
//
// Pure functions, no DOM. Four kinds of reversal, mirroring the
// PrintxPDF Reverse Text page: characters (the whole text mirrored),
// words (word order reversed, each word kept whole), each-word (the
// letters inside every word reversed, word order kept), and lines
// (last line first). Emoji and accented letters stay intact: reversal
// works on grapheme clusters (Intl.Segmenter when available, code
// points as the fallback), so flags and skin-tone emoji are reversed
// as one unit instead of breaking apart.
//
// NOTE: src/lib/tools/reverseText.ts / textUtils.reverseText() already
// cover three modes for the older Reverse Text Generator tool; this
// file is the new tool's own engine because it adds the fourth
// (each-word) mode and grapheme-safe reversal, and existing files are
// not edited by batch workers.

export type TextReverseMode = 'characters' | 'words' | 'each-word' | 'lines';

export const TEXT_REVERSE_MODES: TextReverseMode[] = ['characters', 'words', 'each-word', 'lines'];

/** Minimal structural type for Intl.Segmenter (not in the ES2020 lib). */
interface GraphemeSegmenter {
  segment(text: string): Iterable<{ segment: string }>;
}

type GraphemeSegmenterCtor = new (
  locale: string,
  options: { granularity: 'grapheme' },
) => GraphemeSegmenter;

function graphemeSegmenter(): GraphemeSegmenter | null {
  const ctor = (globalThis as { Intl?: { Segmenter?: GraphemeSegmenterCtor } }).Intl?.Segmenter;
  if (typeof ctor !== 'function') return null;
  try {
    return new ctor('en', { granularity: 'grapheme' });
  } catch {
    return null;
  }
}

/** Split into grapheme clusters (emoji-safe); falls back to code points. */
export function splitGraphemes(text: string): string[] {
  const segmenter = graphemeSegmenter();
  if (segmenter) {
    const out: string[] = [];
    for (const part of segmenter.segment(text)) out.push(part.segment);
    return out;
  }
  return [...text];
}

/** Reverse the graphemes of one string (whole text, or one word). */
export function reverseGraphemes(text: string): string {
  return splitGraphemes(text).reverse().join('');
}

/**
 * Reverse text in the chosen mode.
 * - characters: every character mirrored, so "abc def" becomes "fed cba".
 * - words: word order reversed, each word kept whole, spacing kept.
 * - each-word: word order kept, the letters inside each word reversed.
 * - lines: line order reversed, last line first.
 * Spaces and punctuation are moved along with the text, never removed.
 */
export function reverseTextFull(text: string, mode: TextReverseMode): string {
  if (mode === 'words') return text.split(/(\s+)/).reverse().join('');
  if (mode === 'each-word') {
    return text
      .split(/(\s+)/)
      .map((part) => (/^\s+$/.test(part) || part === '' ? part : reverseGraphemes(part)))
      .join('');
  }
  if (mode === 'lines') return text.split(/\r\n|\r|\n/).reverse().join('\n');
  return reverseGraphemes(text);
}
