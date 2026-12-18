/**
 * Income Tax Calculator — pure logic.
 *
 * The tax slabs are EDITABLE DATA, never hardcoded as fact: the
 * caller passes the slabs, and the UI lets the user change every
 * limit and rate. The default below is a STARTING VALUE ONLY, taken
 * from the general individual slabs for assessment years 2026-27
 * and 2027-28 (National Board of Revenue budget speech 2025-26,
 * Annex B, 2 June 2025; maintained in the 2026 budget) — rates
 * change with every budget, so the tool labels the result
 * "আনুমানিক" (estimated) and tells the user to check the current
 * NBR slabs before filing. It is NOT tax advice.
 *
 *   slab upTo = cumulative upper limit of the slab (null = no limit)
 *   tax = sum over slabs of (income inside the slab x slab rate)
 *
 * Pure functions only: no network, no storage, no DOM.
 */

/** Dated source label for the default slabs (shown in the UI). */
export const BD_TAX_SOURCE_BN =
  'উৎস: জাতীয় রাজস্ব বোর্ড (NBR) — করবর্ষ ২০২৬-২৭ ও ২০২৭-২৮-এর স্ল্যাব (বাজেট বক্তৃতা ২০২৫-২৬, পরিশিষ্ট খ, ২ জুন ২০২৫; ১৮ ডিসেম্বর ২০২৬-এ যাচাই)। হার প্রতি বাজেটে বদলাতে পারে; দাখিলের আগে NBR-এ যাচাই করুন।';
export const BD_TAX_SOURCE_EN =
  'Source: National Board of Revenue (NBR) — slabs for assessment years 2026-27 and 2027-28 (Budget Speech 2025-26, Annex B, 2 June 2025; verified 18 Dec 2026). Rates change with every budget; check the current NBR slabs before filing.';

export interface TaxSlab {
  /** Cumulative upper income limit of this slab; null = no upper limit. */
  upTo: number | null;
  /** Tax rate for this slab, in percent. */
  ratePercent: number;
}

/**
 * Default slabs (STARTING VALUES ONLY — editable in the UI).
 * General individual taxpayer (AY 2026-27 / 2027-28): first
 * ৳375,000 tax-free, then 10% on the next ৳300,000 (up to
 * ৳675,000), 15% on the next ৳400,000 (up to ৳1,075,000), 20% on
 * the next ৳500,000 (up to ৳1,575,000), 25% on the next
 * ৳2,000,000 (up to ৳3,575,000), and 30% on the remainder. This is the ONE slab table for the site:
 * the salary-net-pay spec imports it too, so the two tools cannot
 * drift apart (they disagreed above ৳38.5 lakh before 17 Dec 2026
 * because this table was missing the 30% top slab).
 * Different categories (women, senior
 * citizens, third gender, persons with disabilities, gazetted
 * freedom fighters) have different tax-free limits — the UI's
 * editable first slab covers that.
 */
export const DEFAULT_BD_TAX_SLABS_2026_27: TaxSlab[] = [
  { upTo: 375000, ratePercent: 0 },
  { upTo: 675000, ratePercent: 10 },
  { upTo: 1075000, ratePercent: 15 },
  { upTo: 1575000, ratePercent: 20 },
  { upTo: 3575000, ratePercent: 25 },
  { upTo: null, ratePercent: 30 },
];

export interface IncomeTaxInput {
  /** Total annual income. */
  annualIncome: number;
  /** Slabs to apply, in order (editable data — see above). */
  slabs: TaxSlab[];
}

export interface SlabBreakdown {
  /** Human-readable slab range, e.g. "৳375,001 – ৳675,000" (labels built by the caller/UI). */
  upTo: number | null;
  ratePercent: number;
  /** Income falling inside this slab. */
  taxableInSlab: number;
  /** Tax from this slab. */
  taxInSlab: number;
}

export interface IncomeTaxResult {
  /** Total estimated annual tax. */
  tax: number;
  /** Same tax spread over 12 months. */
  monthlyTax: number;
  /** Effective rate: tax / income x 100 (0 when income is 0). */
  effectiveRatePercent: number;
  /** Income above the tax-free (0%-rate) slabs. */
  taxableIncome: number;
  /** Per-slab breakdown. */
  breakdown: SlabBreakdown[];
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function validateSlabs(slabs: TaxSlab[]): void {
  if (!Array.isArray(slabs) || slabs.length === 0) {
    throw new Error('slabs must be a non-empty array');
  }
  let prevUpTo = 0;
  slabs.forEach((slab, i) => {
    if (!Number.isFinite(slab.ratePercent) || slab.ratePercent < 0 || slab.ratePercent > 100) {
      throw new Error(`slabs[${i}].ratePercent must be between 0 and 100, got ${slab.ratePercent}`);
    }
    if (slab.upTo !== null) {
      if (!Number.isFinite(slab.upTo) || slab.upTo <= prevUpTo) {
        throw new Error(`slabs[${i}].upTo must be above the previous slab limit, got ${slab.upTo}`);
      }
      prevUpTo = slab.upTo;
    } else if (i !== slabs.length - 1) {
      throw new Error('only the last slab may have upTo null');
    }
  });
}

/**
 * Calculate estimated income tax from editable slabs.
 *
 * Hand-check (default slabs): income 600,000 -> first 375,000 at
 * 0% = 0; remaining 225,000 at 10% = 22,500; total tax 22,500;
 * monthly 1,875; effective rate 3.75%.
 * Income 300,000 -> tax 0 (inside the tax-free slab).
 */
export function calculateIncomeTax(input: IncomeTaxInput): IncomeTaxResult {
  if (!Number.isFinite(input.annualIncome) || input.annualIncome < 0) {
    throw new Error(`annualIncome must be a finite number >= 0, got ${input.annualIncome}`);
  }
  validateSlabs(input.slabs);
  let lower = 0;
  let tax = 0;
  let taxableIncome = 0;
  const breakdown: SlabBreakdown[] = input.slabs.map((slab) => {
    const upper = slab.upTo ?? Number.POSITIVE_INFINITY;
    const inSlab = Math.max(0, Math.min(input.annualIncome, upper) - lower);
    const taxInSlab = (inSlab * slab.ratePercent) / 100;
    if (slab.ratePercent > 0) taxableIncome += inSlab;
    tax += taxInSlab;
    lower = upper;
    return {
      upTo: slab.upTo,
      ratePercent: slab.ratePercent,
      taxableInSlab: roundMoney(inSlab),
      taxInSlab: roundMoney(taxInSlab),
    };
  });
  return {
    tax: roundMoney(tax),
    monthlyTax: roundMoney(tax / 12),
    effectiveRatePercent:
      input.annualIncome === 0 ? 0 : Math.round((tax / input.annualIncome) * 10000) / 100,
    taxableIncome: roundMoney(taxableIncome),
    breakdown,
  };
}
