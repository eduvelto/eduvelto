// Eduvelto — Text to Handwriting pure logic (pi7 image-tools build, 5 Dec 2026).
//
// Wraps text into lines of at most maxCharsPerLine characters (word-aware,
// long words are hard-broken) and computes the canvas height for the
// wrapped lines. The component draws the lines on a canvas; English is
// rendered in the Caveat handwriting font, Bangla in a neat Bengali font
// (labelled honestly in the UI — Bangla is neat print, not handwriting).

export interface HandwritingLayout {
  lines: string[];
  lineCount: number;
  /** Canvas height in px for these lines at the given font/line-height. */
  heightPx: number;
}

/** Wrap text into lines of at most `maxCharsPerLine` characters. Pure. */
export function wrapText(text: string, maxCharsPerLine: number): string[] {
  if (!Number.isFinite(maxCharsPerLine) || maxCharsPerLine <= 0) {
    throw new Error('maxCharsPerLine must be above 0');
  }
  const max = Math.floor(maxCharsPerLine);
  const out: string[] = [];
  for (const rawLine of String(text ?? '').split('\n')) {
    const line = rawLine.trim();
    if (line === '') {
      out.push('');
      continue;
    }
    const words = line.split(/\s+/);
    let current = '';
    for (const word of words) {
      // Hard-break a single word longer than the line.
      let rest = word;
      while (rest.length > max) {
        if (current) {
          out.push(current);
          current = '';
        }
        out.push(rest.slice(0, max));
        rest = rest.slice(max);
      }
      if (!current) {
        current = rest;
      } else if (current.length + 1 + rest.length <= max) {
        current += ` ${rest}`;
      } else {
        out.push(current);
        current = rest;
      }
    }
    if (current) out.push(current);
  }
  // Drop the phantom line after one trailing newline: "a\n" is one
  // line and "a\n\n" is "a" plus one real blank line, not two.
  if (out.length > 1 && out[out.length - 1] === '' && String(text).endsWith('\n')) {
    out.pop();
  }
  return out;
}

/** Number of lines the text wraps to. Pure. */
export function countWrappedLines(text: string, maxCharsPerLine: number): number {
  return wrapText(text, maxCharsPerLine).length;
}

/** Canvas height (px) for `lineCount` lines. Pure. */
export function handwritingHeightPx(
  lineCount: number,
  fontSizePx: number,
  lineHeight: number,
  paddingPx = 40,
): number {
  if (!Number.isFinite(lineCount) || lineCount < 0) throw new Error('lineCount must be 0 or more');
  if (!Number.isFinite(fontSizePx) || fontSizePx <= 0) throw new Error('fontSizePx must be above 0');
  if (!Number.isFinite(lineHeight) || lineHeight <= 0) throw new Error('lineHeight must be above 0');
  return Math.round(lineCount * fontSizePx * lineHeight + paddingPx * 2);
}

/** Full layout: wrapped lines + canvas height. Pure. */
export function computeHandwritingLayout(
  text: string,
  maxCharsPerLine: number,
  fontSizePx: number,
  lineHeight: number,
): HandwritingLayout {
  const lines = wrapText(text, maxCharsPerLine);
  return { lines, lineCount: lines.length, heightPx: handwritingHeightPx(lines.length, fontSizePx, lineHeight) };
}

/** Rough chars-per-line estimate for a canvas width at a font size. Pure. */
export function charsPerLineForWidth(canvasWidthPx: number, fontSizePx: number, paddingPx = 40): number {
  if (!Number.isFinite(canvasWidthPx) || canvasWidthPx <= 0) throw new Error('canvasWidthPx must be above 0');
  if (!Number.isFinite(fontSizePx) || fontSizePx <= 0) throw new Error('fontSizePx must be above 0');
  return Math.max(10, Math.floor((canvasWidthPx - paddingPx * 2) / (fontSizePx * 0.55)));
}
