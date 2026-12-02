// Gold Value Calculator — unit tests.
// Every expected value below is hand-computed from the weight table.
import { describe, it, expect } from 'vitest';
import {
  ANA_PER_BHORI,
  GRAMS_PER_ANA,
  GRAMS_PER_BHORI,
  GRAMS_PER_RATTI,
  KARAT_PURITY,
  RATTI_PER_ANA,
  calculateGoldValue,
  gramsToBhori,
  weightToBhori,
  weightToGrams,
} from '../../tools/goldValue';

describe('weight constants', () => {
  it('1 bhori = 11.664 g = 16 ana; 1 ana = 0.729 g = 6 ratti; 1 ratti = 0.1215 g', () => {
    expect(GRAMS_PER_BHORI).toBe(11.664);
    expect(GRAMS_PER_ANA).toBe(0.729);
    expect(GRAMS_PER_RATTI).toBe(0.1215);
    expect(ANA_PER_BHORI).toBe(16);
    expect(RATTI_PER_ANA).toBe(6);
    // Cross-check: 16 ana × 0.729 g = 11.664 g; 6 ratti × 0.1215 g = 0.729 g.
    expect(16 * GRAMS_PER_ANA).toBe(11.664);
    expect(6 * GRAMS_PER_RATTI).toBe(0.729);
  });

  it('purity factors are karat / 24', () => {
    expect(KARAT_PURITY[24]).toBe(1);
    expect(KARAT_PURITY[22]).toBe(22 / 24);
    expect(KARAT_PURITY[21]).toBe(21 / 24);
    expect(KARAT_PURITY[18]).toBe(18 / 24);
  });
});

describe('weightToGrams / gramsToBhori', () => {
  it('1 bhori is 11.664 g', () => {
    expect(weightToGrams({ bhori: 1 })).toBe(11.664);
    expect(gramsToBhori(11.664)).toBe(1);
  });

  it('1 bhori + 8 ana is 17.496 g', () => {
    // 11.664 + 8 × 0.729 = 11.664 + 5.832 = 17.496.
    expect(weightToGrams({ bhori: 1, ana: 8 })).toBe(17.496);
  });

  it('6 ratti is 0.729 g (1 ana)', () => {
    expect(weightToGrams({ ratti: 6 })).toBe(0.729);
  });

  it('plain grams pass through', () => {
    expect(weightToGrams({ grams: 5 })).toBe(5);
    expect(weightToBhori({ grams: 23.328 })).toBe(2);
  });

  it('rejects a negative weight', () => {
    expect(() => weightToGrams({ bhori: -1 })).toThrow(/bhori/);
  });
});

describe('calculateGoldValue', () => {
  it('2 bhori of 22k at ৳150,000/bhori is ৳275,000', () => {
    // 2 × 150,000 × 22/24 = 300,000 × 0.9166... = 275,000.
    const r = calculateGoldValue({ bhori: 2, ratePerBhori: 150000, karat: 22 });
    expect(r.valueBdt).toBe(275000);
    expect(r.grams).toBe(23.328);
    expect(r.bhori).toBe(2);
    expect(r.purityFactor).toBe(22 / 24);
    // Effective rate: 150,000 × 22/24 = 137,500.
    expect(r.effectiveRatePerBhori).toBe(137500);
  });

  it('24k pays the full rate', () => {
    const r = calculateGoldValue({ bhori: 1, ratePerBhori: 150000, karat: 24 });
    expect(r.valueBdt).toBe(150000);
  });

  it('18k pays 18/24 of the rate', () => {
    // 1 × 150,000 × 18/24 = 112,500.
    const r = calculateGoldValue({ bhori: 1, ratePerBhori: 150000, karat: 18 });
    expect(r.valueBdt).toBe(112500);
  });

  it('ana weight prices as a fraction of a bhori', () => {
    // 8 ana = 0.5 bhori of 24k at ৳150,000 = ৳75,000.
    const r = calculateGoldValue({ ana: 8, ratePerBhori: 150000, karat: 24 });
    expect(r.bhori).toBe(0.5);
    expect(r.valueBdt).toBe(75000);
  });

  it('rejects a rate of 0 or below', () => {
    expect(() => calculateGoldValue({ bhori: 1, ratePerBhori: 0, karat: 22 })).toThrow(/ratePerBhori/);
  });
});
