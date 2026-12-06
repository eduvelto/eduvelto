// Eduvelto — Instagram Line Breaks engine (Social batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Instagram squeezes out blank lines between paragraphs, so a caption
// typed with spacing collapses into one block. This tool puts a
// character on every blank line that Instagram does not strip — by
// default the Braille blank U+2800, which looks like nothing at all —
// and trims trailing spaces from every line. Pure functions only:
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
  if (text.length === 0) return { output: '', blankLines: 0, charCount: 0 };
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  let blankLines = 0;
  const out = lines.map((line) => {
    const trimmed = line.replace(/[ \t]+$/, '');
    if (trimmed.length === 0) {
      blankLines += 1;
      return fill;
    }
    return trimmed;
  });
  const output = out.join('\n');
  return { output, blankLines, charCount: [...output].length };
}
