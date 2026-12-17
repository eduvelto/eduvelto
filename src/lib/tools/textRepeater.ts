// Eduvelto — Text Repeater logic (Text batch, 6 Dec 2026, PrintxPDF replication).
//
// Pure functions, no DOM. Copies a word, a line or a whole paragraph
// as many times as needed, joined by new lines, spaces, commas,
// nothing, or a separator you type. Typing \n in a custom separator
// gives a line break and \t gives a tab. The separator goes only
// between copies, never after the last one.
// Limits (same as the source page): at most 100,000 copies and at
// most 20 million characters in total, so the browser tab stays
// responsive.

export type TextRepeatSeparator = 'none' | 'newline' | 'space' | 'comma' | 'custom';

export const TEXT_REPEAT_MAX_COPIES = 100000;
export const TEXT_REPEAT_MAX_CHARS = 20_000_000;

export const TEXT_REPEAT_SEPARATORS: TextRepeatSeparator[] = ['newline', 'space', 'comma', 'none', 'custom'];

/**
 * Turn a typed custom separator into its real characters: \n is a
 * line break, \t is a tab, \\ is one backslash. Anything else after
 * a backslash is kept literally.
 */
export function decodeCustomSeparator(raw: string): string {
  // Single left-to-right scan: the old placeholder swap turned a
  // literal NUL character in the input into a backslash.
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === '\\' && i + 1 < raw.length) {
      const next = raw[i + 1];
      if (next === 'n') { out += '\n'; i++; continue; }
      if (next === 't') { out += '\t'; i++; continue; }
      if (next === '\\') { out += '\\'; i++; continue; }
    }
    out += raw[i];
  }
  return out;
}

export function separatorFor(kind: TextRepeatSeparator, customRaw?: string): string {
  switch (kind) {
    case 'newline':
      return '\n';
    case 'space':
      return ' ';
    case 'comma':
      return ', ';
    case 'custom':
      return decodeCustomSeparator(customRaw ?? '');
    case 'none':
    default:
      return '';
  }
}

/**
 * Repeat `text` `count` times joined by `separator`. Throws when the
 * count is outside 1–100,000 or the result would pass 20 million
 * characters. An empty text repeats to an empty result.
 */
export function repeatText(text: string, count: number, separator: string): string {
  if (!Number.isInteger(count) || count < 1 || count > TEXT_REPEAT_MAX_COPIES) {
    throw new Error(`Copy count must be between 1 and ${TEXT_REPEAT_MAX_COPIES.toLocaleString('en-US')}.`);
  }
  const total = text.length * count + separator.length * (count - 1);
  if (total > TEXT_REPEAT_MAX_CHARS) {
    throw new Error(
      `The result would be over ${TEXT_REPEAT_MAX_CHARS.toLocaleString('en-US')} characters — use fewer copies or shorter text.`,
    );
  }
  if (text === '') return '';
  return Array.from({ length: count }, () => text).join(separator);
}
