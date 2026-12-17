// Eduvelto — Instagram Line Breaks engine (Social batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Instagram squeezes out blank lines between paragraphs, so a caption
// typed with spacing collapses into one block. This tool puts a
// character on every blank line that Instagram does not strip — by
// default the Braille blank U+2800, which looks like nothing at all —
// and trims trailing spaces from every line. Blank lines at the
// very start/end are trimmed away, and passing Instagram's
// 2,200-character caption limit is flagged. Pure functions only:
// no network, no storage, no DOM.

/** Which character is put on a blank line. */
export type LineBreakFiller = 'invisible' | 'dot' | 'fullstop';

/** The character used for each filler kind. */
export const FILLER_CHARS: Record<LineBreakFiller, string> = {
  /** Braille blank U+2800 — looks like nothing at all. */
  invisible: '⠀',
  /** Middle dot, for a small visible mark. */
  dot: '·',
  /** A full stop, for a visible mark. */
  fullstop: '.',
};

export interface LineBreakResult {
  /** The caption with a filler character on every blank line. */
  output: string;
  /** How many blank lines were filled. */
  blankLines: number;
  /** Total characters in the output (each filler counts as one). */
  charCount: number;
  /** True when the output passes Instagram's 2,200-character caption limit. */
  overLimit: boolean;
}

/**
 * Fill every blank line of a caption with the chosen filler and trim
 * trailing spaces from every line. CRLF input is normalised to LF.
 * A line that holds only spaces counts as blank.
 */
export function addInstagramLineBreaks(
  text: string,
  filler: LineBreakFiller = 'invisible',
): LineBreakResult {
  const fill = FILLER_CHARS[filler];
  if (text.length === 0) return { output: '', blankLines: 0, charCount: 0, overLimit: false };
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  // A line holding only spaces, NBSP, zero-width characters or an old
  // filler from a previous run counts as blank — re-running the tool
  // (or switching filler) re-fills it instead of stacking characters.
  const isBlank = (line: string): boolean =>
    /^[ \t\u00a0\u200b\u200c\u200d\ufeff\u2800\u00b7.]*$/.test(line) &&
    !/[\p{L}\p{N}]/u.test(line);
  // Blank lines at the very start/end are trimmed away, not filled:
  // a caption does not begin or end with an invisible paragraph.
  let start = 0;
  let end = lines.length;
  while (start < end && isBlank(lines[start])) start += 1;
  while (end > start && isBlank(lines[end - 1])) end -= 1;
  let blankLines = 0;
  const out = lines.slice(start, end).map((line) => {
    if (isBlank(line)) {
      blankLines += 1;
      return fill;
    }
    return line.replace(/[ \t\u00a0]+$/, '');
  });
  const output = out.join('\n');
  const charCount = [...output].length;
  return { output, blankLines, charCount, overLimit: charCount > 2200 };
}
