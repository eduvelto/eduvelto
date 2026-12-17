/**
 * Bangla digit normalisation — shared by numeric parsers so a user
 * typing ০-৯ (Bangla keyboard) gets the same result as 0-9.
 * Pure string mapping; anything else is left untouched.
 */
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

export function normalizeBanglaDigits(text: string): string {
  return text.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/**
 * Render a number (or numeric string) with Bangla digits ০-৯ for
 * Bangla UI text — e.g. 32 -> "৩২", "67.5" -> "৬৭.৫". Non-digit
 * characters (decimal point, minus, separators) pass through.
 */
export function toBanglaDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

/**
 * Parse a user-typed number from a text input, accepting Bangla
 * digits (০-৯), thousand-separator commas and surrounding spaces —
 * e.g. "১,২৩,৪৫৬.৫০" -> 123456.5. Returns null for blank or
 * non-numeric text (never NaN/Infinity), so callers can show a
 * friendly error instead of a broken result.
 *
 * Depth upgrade 17 Dec 2026: <input type="number"> silently rejects
 * Bangla digits in browsers, so numeric tool fields use
 * type="text" + inputMode="decimal" with this parser.
 */
export function parseLocalizedNumber(raw: string): number | null {
  const cleaned = normalizeBanglaDigits(raw).replace(/[,\s]/g, '');
  if (cleaned === '' || !/^-?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}
