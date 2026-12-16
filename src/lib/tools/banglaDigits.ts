/**
 * Bangla digit normalisation — shared by numeric parsers so a user
 * typing ০-৯ (Bangla keyboard) gets the same result as 0-9.
 * Pure string mapping; anything else is left untouched.
 */
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

export function normalizeBanglaDigits(text: string): string {
  return text.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}
