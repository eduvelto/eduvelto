// Eduvelto — Unicode character inspector (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Lists every character in a text with its Unicode code point, its kind
// (general category), its UTF-8 bytes, its UTF-16 code units and an HTML
// code. Invisible characters and look-alikes are named instead of
// looking like nothing. Pure logic, unit-testable in Node.

export const UNICODE_INSPECT_LIMIT = 2000;

export interface UnicodeCharInfo {
  /** Code-point index in the text (0-based). */
  index: number;
  char: string;
  codePoint: number;
  /** e.g. "U+0041". */
  codePointHex: string;
  /** Unicode general-category key, e.g. "Lu", "Nd", "Zs", "So". */
  kind: string;
  /** UTF-8 bytes, e.g. [0x41] or [0xf0, 0x9f, 0x91, 0x8d]. */
  utf8Bytes: number[];
  /** UTF-8 bytes as hex, e.g. "41" or "F0 9F 91 8D". */
  utf8Hex: string;
  /** UTF-16 code units (one, or two for a surrogate pair). */
  utf16Units: number[];
  /** HTML numeric code, e.g. "&#65;". */
  htmlEntity: string;
  /** Known name for invisible / special characters, else null. */
  name: string | null;
  /** True for characters that are invisible or look like nothing. */
  isInvisible: boolean;
}

export interface InspectUnicodeResult {
  chars: UnicodeCharInfo[];
  /** Code points found in total (before the limit). */
  total: number;
  /** True when the table was cut at the limit. */
  truncated: boolean;
  /** Total UTF-8 bytes of the inspected text. */
  totalUtf8Bytes: number;
  /** JavaScript string length (UTF-16 code units). */
  jsLength: number;
}

/** Known names for invisible and special characters (English names are standard). */
export const KNOWN_INVISIBLE_NAMES: Record<number, string> = {
  0x0000: 'Null',
  0x0009: 'Character Tabulation (Tab)',
  0x000a: 'Line Feed (LF)',
  0x000d: 'Carriage Return (CR)',
  0x0020: 'Space',
  0x00a0: 'No-Break Space',
  0x00ad: 'Soft Hyphen',
  0x034f: 'Combining Grapheme Joiner',
  0x061c: 'Arabic Letter Mark',
  0x180e: 'Mongolian Vowel Separator',
  0x2000: 'En Quad',
  0x2001: 'Em Quad',
  0x2002: 'En Space',
  0x2003: 'Em Space',
  0x2004: 'Three-Per-Em Space',
  0x2005: 'Four-Per-Em Space',
  0x2006: 'Six-Per-Em Space',
  0x2007: 'Figure Space',
  0x2008: 'Punctuation Space',
  0x2009: 'Thin Space',
  0x200a: 'Hair Space',
  0x200b: 'Zero Width Space',
  0x200c: 'Zero Width Non-Joiner',
  0x200d: 'Zero Width Joiner',
  0x200e: 'Left-to-Right Mark',
  0x200f: 'Right-to-Left Mark',
  0x2028: 'Line Separator',
  0x2029: 'Paragraph Separator',
  0x202a: 'Left-to-Right Embedding',
  0x202b: 'Right-to-Left Embedding',
  0x202c: 'Pop Directional Formatting',
  0x202d: 'Left-to-Right Override',
  0x202e: 'Right-to-Left Override',
  0x202f: 'Narrow No-Break Space',
  0x205f: 'Medium Mathematical Space',
  0x2060: 'Word Joiner',
  0x2061: 'Function Application (invisible operator)',
  0x2062: 'Invisible Times',
  0x2063: 'Invisible Separator',
  0x2064: 'Invisible Plus',
  0x2800: 'Braille Pattern Blank',
  0x3000: 'Ideographic Space',
  0x3164: 'Hangul Filler',
  0xfeff: 'Byte Order Mark (Zero Width No-Break Space)',
  0xffa0: 'Halfwidth Hangul Filler',
  0xfff9: 'Interlinear Annotation Anchor',
  0xfffa: 'Interlinear Annotation Separator',
  0xfffb: 'Interlinear Annotation Terminator',
};

const CATEGORY_TESTS: Array<[RegExp, string]> = [
  [/^\p{Lu}$/u, 'Lu'],
  [/^\p{Ll}$/u, 'Ll'],
  [/^\p{Lt}$/u, 'Lt'],
  [/^\p{Lm}$/u, 'Lm'],
  [/^\p{Lo}$/u, 'Lo'],
  [/^\p{Mn}$/u, 'Mn'],
  [/^\p{Mc}$/u, 'Mc'],
  [/^\p{Me}$/u, 'Me'],
  [/^\p{Nd}$/u, 'Nd'],
  [/^\p{Nl}$/u, 'Nl'],
  [/^\p{No}$/u, 'No'],
  [/^\p{Pc}$/u, 'Pc'],
  [/^\p{Pd}$/u, 'Pd'],
  [/^\p{Ps}$/u, 'Ps'],
  [/^\p{Pe}$/u, 'Pe'],
  [/^\p{Pi}$/u, 'Pi'],
  [/^\p{Pf}$/u, 'Pf'],
  [/^\p{Po}$/u, 'Po'],
  [/^\p{Sm}$/u, 'Sm'],
  [/^\p{Sc}$/u, 'Sc'],
  [/^\p{Sk}$/u, 'Sk'],
  [/^\p{So}$/u, 'So'],
  [/^\p{Zs}$/u, 'Zs'],
  [/^\p{Zl}$/u, 'Zl'],
  [/^\p{Zp}$/u, 'Zp'],
  [/^\p{Cc}$/u, 'Cc'],
  [/^\p{Cf}$/u, 'Cf'],
  [/^\p{Cs}$/u, 'Cs'],
  [/^\p{Co}$/u, 'Co'],
  [/^\p{Cn}$/u, 'Cn'],
];

/** Unicode general-category key for one character (e.g. "Lu", "Nd", "So"). */
export function unicodeCategory(char: string): string {
  for (const [pattern, key] of CATEGORY_TESTS) {
    if (pattern.test(char)) return key;
  }
  return 'Cn';
}

/** UTF-8 bytes for a code point, computed directly (no TextEncoder needed). */
export function utf8BytesOf(codePoint: number): number[] {
  // A lone surrogate has no UTF-8 encoding; encoders emit U+FFFD.
  if (codePoint >= 0xd800 && codePoint <= 0xdfff) return [0xef, 0xbf, 0xbd];
  if (codePoint <= 0x7f) return [codePoint];
  if (codePoint <= 0x7ff) {
    return [0xc0 | (codePoint >> 6), 0x80 | (codePoint & 0x3f)];
  }
  if (codePoint <= 0xffff) {
    return [0xe0 | (codePoint >> 12), 0x80 | ((codePoint >> 6) & 0x3f), 0x80 | (codePoint & 0x3f)];
  }
  return [
    0xf0 | (codePoint >> 18),
    0x80 | ((codePoint >> 12) & 0x3f),
    0x80 | ((codePoint >> 6) & 0x3f),
    0x80 | (codePoint & 0x3f),
  ];
}

function inspectOne(char: string, index: number): UnicodeCharInfo {
  const codePoint = char.codePointAt(0) ?? 0;
  const utf8Bytes = utf8BytesOf(codePoint);
  const utf16Units: number[] = [];
  for (let i = 0; i < char.length; i += 1) utf16Units.push(char.charCodeAt(i));
  const name =
    KNOWN_INVISIBLE_NAMES[codePoint] ??
    (codePoint >= 0xd800 && codePoint <= 0xdfff ? 'Lone surrogate (invalid)' : null);
  const kind = unicodeCategory(char);
  const isInvisible =
    name !== null ||
    kind === 'Cc' ||
    kind === 'Cf' ||
    kind === 'Zs' ||
    kind === 'Zl' ||
    kind === 'Zp' ||
    (codePoint >= 0xfe00 && codePoint <= 0xfe0f) ||
    (codePoint >= 0xe0100 && codePoint <= 0xe01ef);
  return {
    index,
    char,
    codePoint,
    codePointHex: `U+${codePoint.toString(16).toUpperCase().padStart(4, '0')}`,
    kind,
    utf8Bytes,
    utf8Hex: utf8Bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' '),
    utf16Units,
    htmlEntity: `&#${codePoint};`,
    name,
    isInvisible,
  };
}

/**
 * Inspect a text, one row per code point, in order. The table shows the
 * first 2,000 characters (source limit); the totals still cover the
 * whole text.
 */
export function inspectUnicode(text: string, limit: number = UNICODE_INSPECT_LIMIT): InspectUnicodeResult {
  const codePoints = [...text];
  const total = codePoints.length;
  const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : UNICODE_INSPECT_LIMIT;
  const shown = codePoints.slice(0, safeLimit);
  const chars = shown.map((char, index) => inspectOne(char, index));
  const totalUtf8Bytes = codePoints.reduce((sum, char) => sum + utf8BytesOf(char.codePointAt(0) ?? 0).length, 0);
  return {
    chars,
    total,
    truncated: total > safeLimit,
    totalUtf8Bytes,
    jsLength: text.length,
  };
}

function csvCell(value: string): string {
  const guarded =
    /^[=+\-@]/.test(value) && !/^-\d+(\.\d+)?$/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
}

/** CSV export of the table: index, character, code point, kind, UTF-8 bytes, UTF-16 units, HTML code. */
export function unicodeToCsv(chars: UnicodeCharInfo[]): string {
  const lines = ['index,character,code_point,kind,utf8_bytes,utf16_units,html_code'];
  for (const c of chars) {
    lines.push(
      [
        String(c.index),
        csvCell(c.char),
        c.codePointHex,
        c.kind,
        c.utf8Hex,
        c.utf16Units.map((u) => `U+${u.toString(16).toUpperCase().padStart(4, '0')}`).join(' '),
        c.htmlEntity,
      ].join(','),
    );
  }
  return lines.join('\n');
}
