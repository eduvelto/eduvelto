// Eduvelto — Gold Value Calculator logic (2 Dec 2026).
//
// Weight conversions between bhori / ana / ratti / gram, and the value
// of gold at a USER-ENTERED per-bhori rate, scaled by purity.
//
// Verified facts baked in here:
// - 1 bhori = 11.664 g = 16 ana; 1 ana = 0.729 g = 6 ratti;
//   1 ratti = 0.1215 g.
// - Purity scaling off the pure-gold (24k) rate: 24k = 24/24, 22k =
//   22/24, 21k = 21/24, 18k = 18/24.
// - NO hardcoded gold price anywhere in this file: the user ENTERS the
//   per-bhori rate (the BAJUS rate changes daily), so the tool never
//   shows a "live" price. The result is an estimate only.
// Pure logic: no React, no network, no storage.

/** Grams in one bhori. */
export const GRAMS_PER_BHORI = 11.664;
/** Grams in one ana. */
export const GRAMS_PER_ANA = 0.729;
/** Grams in one ratti. */
export const GRAMS_PER_RATTI = 0.1215;
/** Ana in one bhori. */
export const ANA_PER_BHORI = 16;
/** Ratti in one ana. */
export const RATTI_PER_ANA = 6;

export type GoldKarat = 24 | 22 | 21 | 18;

/** Purity factor of each karat against the pure-gold (24k) rate. */
export const KARAT_PURITY: Record<GoldKarat, number> = {
  24: 24 / 24,
  22: 22 / 24,
  21: 21 / 24,
  18: 18 / 24,
};

export interface GoldWeightInput {
  bhori?: number;
  ana?: number;
  ratti?: number;
  grams?: number;
}

function validateWeightPart(value: number | undefined, name: string): number {
  if (value === undefined) return 0;
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${name} must be a number of 0 or more`);
  }
  return value;
}

/**
 * Combined weight in grams. Hand-check: 1 bhori + 8 ana
 * = 11.664 + 5.832 = 17.496 g.
 */
export function weightToGrams(weight: GoldWeightInput): number {
  const bhori = validateWeightPart(weight.bhori, 'bhori');
  const ana = validateWeightPart(weight.ana, 'ana');
  const ratti = validateWeightPart(weight.ratti, 'ratti');
  const grams = validateWeightPart(weight.grams, 'grams');
  const total = bhori * GRAMS_PER_BHORI + ana * GRAMS_PER_ANA + ratti * GRAMS_PER_RATTI + grams;
  const rounded = Math.round((total + Number.EPSILON) * 10000) / 10000;
  if (!Number.isFinite(rounded)) throw new Error('weight is too large to show exactly');
  return rounded;
}

/** Grams → bhori. Hand-check: 11.664 g → 1 bhori. */
export function gramsToBhori(grams: number): number {
  if (!Number.isFinite(grams) || grams < 0) {
    throw new Error('grams must be a number of 0 or more');
  }
  return Math.round((grams / GRAMS_PER_BHORI + Number.EPSILON) * 10000) / 10000;
}

/** Weight in bhori, for pricing. Hand-check: 2 bhori → 2. */
export function weightToBhori(weight: GoldWeightInput): number {
  return gramsToBhori(weightToGrams(weight));
}

export interface GoldValueInput extends GoldWeightInput {
  /** Per-bhori rate in BDT, entered by the user. Must be > 0. */
  ratePerBhori: number;
  /** Karat of the gold. */
  karat: GoldKarat;
}

export interface GoldValueResult {
  /** Weight in grams. */
  grams: number;
  /** Weight in bhori. */
  bhori: number;
  /** Purity factor applied (e.g. 22/24). */
  purityFactor: number;
  /** Effective per-bhori rate after the purity factor. */
  effectiveRatePerBhori: number;
  /** Estimated value in BDT. */
  valueBdt: number;
}

/**
 * Estimated value = weight in bhori × rate per bhori × purity factor.
 * Hand-check: 2 bhori of 22k at ৳150,000/bhori
 * = 2 × 150,000 × 22/24 = ৳275,000.
 */
export function calculateGoldValue(input: GoldValueInput): GoldValueResult {
  if (!Number.isFinite(input.ratePerBhori) || input.ratePerBhori <= 0) {
    throw new Error('ratePerBhori must be a number greater than 0');
  }
  const purityFactor = KARAT_PURITY[input.karat];
  if (purityFactor === undefined) {
    throw new Error('karat must be 24, 22, 21 or 18');
  }
  const grams = weightToGrams(input);
  if (grams <= 0) throw new Error('weight must be greater than 0');
  const bhori = gramsToBhori(grams);
  const effectiveRatePerBhori = Math.round((input.ratePerBhori * purityFactor + Number.EPSILON) * 100) / 100;
  // Value from grams, not the 4-decimal rounded bhori: for tiny weights
  // the rounded bhori overstated value by double-digit percent.
  const valueBdt = Math.round(((grams / GRAMS_PER_BHORI) * input.ratePerBhori * purityFactor + Number.EPSILON) * 100) / 100;
  if (!Number.isFinite(valueBdt) || !Number.isFinite(effectiveRatePerBhori)) {
    throw new Error('result is too large to show exactly');
  }
  return { grams, bhori, purityFactor, effectiveRatePerBhori, valueBdt };
}
