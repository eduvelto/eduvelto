// Eduvelto — Extract Numbers logic (Text batch, 6 Dec 2026, PrintxPDF replication).
//
// Pure functions, no DOM. Finds every number in a block of text and
// lists them one per line. Whole numbers, decimals with a full stop,
// a leading minus or plus sign, exponents such as 3e2 and commas
// grouping thousands (1,250.50) are all recognised. A hyphen inside
// a word, as in COVID-19, is not read as a minus sign. A comma is
// read as a thousands separator, so 3,5 comes out as two numbers —
// text written with decimal commas will not come out right. Each
// group of digits in a phone number is found as a separate number.
// Options: remove duplicates, sort by value (not alphabetically),
// drop thousands separators so the list pastes cleanly into a
// spreadsheet. A version (1.2.3), IP address or dotted date is not
// split into fragment numbers.

export interface ExtractNumbersOptions {
  /** Drop repeats (compared after separators are stripped, if set). Default false. */
  dedupe?: boolean;
  /** Order by numeric value instead of order found. Default false. */
  sortByValue?: boolean;
  /** Remove commas used as thousands separators. Default false. */
  stripSeparators?: boolean;
}

export interface ExtractNumbersResult {
  /** Display strings, one per line. */
  items: string[];
  /** Numbers found before deduping. */
  found: number;
  /** Repeats dropped by deduping. */
  duplicatesRemoved: number;
}

/**
 * A sign counts only when it is not glued to a letter or digit
 * (lookbehind) — that is what keeps the "-" in COVID-19 from becoming
 * a minus sign. Thousands groups must be exactly three digits, so
 * "1,25" is found as "1" and "25", while "1,250.50" stays whole.
 */
const NUMBER_RE =
  // Western grouping (1,250,000) and lakh grouping (12,50,000) both
  // stay whole — Bangladesh writes large amounts the second way.
  /(?<![\p{L}\p{N}])(?<!\d\.)[+-]?(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d{1,2}(?:,\d{2})+,\d{3}(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?(?!\d)(?!\.\d)/gu;

export function extractNumbers(text: string, options?: ExtractNumbersOptions): ExtractNumbersResult {
  const dedupe = options?.dedupe ?? false;
  const sortByValue = options?.sortByValue ?? false;
  const stripSeparators = options?.stripSeparators ?? false;
  // Bangla digits (০-৯) are normalised to ASCII first, so numbers in
  // Bangla text (সাল ২০২৬, দাম ১,২৫০) are found instead of missed.
  const normalised = text.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  const raw = normalised.match(NUMBER_RE) ?? [];
  const display = raw.map((n) => (stripSeparators ? n.replace(/,/g, '') : n));
  let items = [...display];
  let duplicatesRemoved = 0;
  if (dedupe) {
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const item of items) {
      // 1, 1.0, 01, +1 and 1e0 are the same number written five ways.
      // Non-finite spellings (1e999) keep their raw form as the key so
      // distinct huge exponents are not collapsed into one Infinity.
      const value = Number(item.replace(/,/g, ''));
      const key = Number.isFinite(value) ? `n:${value}` : `raw:${item.replace(/,/g, '').toLowerCase()}`;
      if (seen.has(key)) {
        duplicatesRemoved += 1;
        continue;
      }
      seen.add(key);
      unique.push(item);
    }
    items = unique;
  }
  if (sortByValue) {
    items = [...items].sort((a, b) => {
      const va = Number(a.replace(/,/g, ''));
      const vb = Number(b.replace(/,/g, ''));
      if (va !== vb) return va < vb ? -1 : 1;
      // Both overflow to the same Infinity (1e999 vs 2e999): order by
      // decimal magnitude (exponent + log10 of the mantissa) instead
      // of a NaN comparator result.
      if (!Number.isFinite(va)) {
        const mag = (s: string): number => {
          const m = /^[+-]?([\d.]+)(?:[eE]([+-]?\d+))?$/.exec(s.replace(/,/g, ''));
          if (!m) return 0;
          const mantissa = Number(m[1]);
          return (m[2] ? Number(m[2]) : 0) + (mantissa > 0 ? Math.log10(mantissa) : 0);
        };
        const d = mag(a) - mag(b);
        if (d !== 0) return va > 0 ? d : -d;
      }
      return a.localeCompare(b);
    });
  }
  return { items, found: raw.length, duplicatesRemoved };
}
