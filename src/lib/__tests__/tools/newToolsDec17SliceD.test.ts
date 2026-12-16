// Eduvelto — new tools slice D (17 Dec 2026): pH calculator,
// qurbani share meat calculator. Every expected value below is
// hand-computed from the formula in the spec header, not copied
// from the implementation's output.
import { describe, expect, it } from 'vitest';
import { phCalculatorSpec, formatConcentration, classifyPh } from '../../tools/specs/phCalculator';
import { qurbaniShareMeatCalculatorSpec } from '../../tools/specs/qurbaniShareMeatCalculator';

describe('ph-calculator', () => {
  const compute = phCalculatorSpec.compute;

  it('0.001 mol/L -> pH 3, pOH 11, acidic', () => {
    // -log10(0.001) = 3; pOH = 14 - 3 = 11; [OH-] = 10^-11.
    const r = compute({ mode: 'fromConcentration', concentration: 0.001, phValue: 3 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('pH 3');
      expect(r.tiles[0].value).toBe('11');
      expect(r.tiles[1].value).toBe('0.001 mol/L');
      expect(r.tiles[2].value).toBe('1.00e-11 mol/L');
      expect(r.tiles[3].value).toContain('Acidic');
    }
  });

  it('scientific notation value 1e-3 gives the same pH 3', () => {
    const r = compute({ mode: 'fromConcentration', concentration: 1e-3, phValue: 3 });
    expect(r.ok && r.headline).toBe('pH 3');
  });

  it('1e-7 mol/L is neutral pH 7', () => {
    const r = compute({ mode: 'fromConcentration', concentration: 1e-7, phValue: 3 });
    expect(r.ok && r.headline).toBe('pH 7');
    if (r.ok) expect(r.tiles[3].value).toContain('Neutral');
  });

  it('reverse: pH 11 -> [H+] 1e-11 mol/L, pOH 3, alkaline', () => {
    const r = compute({ mode: 'fromPh', concentration: 0.001, phValue: 11 });
    expect(r.ok && r.headline).toBe('pH 11');
    if (r.ok) {
      expect(r.tiles[0].value).toBe('3');
      expect(r.tiles[1].value).toBe('1.00e-11 mol/L');
      expect(r.tiles[3].value).toContain('Alkaline');
    }
  });

  it('reverse bounds: pH -1 -> 10 mol/L, pH 15 accepted', () => {
    const low = compute({ mode: 'fromPh', concentration: 0.001, phValue: -1 });
    expect(low.ok).toBe(true);
    if (low.ok) expect(low.tiles[1].value).toBe('10 mol/L');
    expect(compute({ mode: 'fromPh', concentration: 0.001, phValue: 15 }).ok).toBe(true);
  });

  it('rejects zero/negative/oversized concentration and out-of-range pH', () => {
    expect(compute({ mode: 'fromConcentration', concentration: 0, phValue: 3 }).ok).toBe(false);
    expect(compute({ mode: 'fromConcentration', concentration: -0.1, phValue: 3 }).ok).toBe(false);
    expect(compute({ mode: 'fromConcentration', concentration: Number.NaN, phValue: 3 }).ok).toBe(false);
    expect(compute({ mode: 'fromConcentration', concentration: 101, phValue: 3 }).ok).toBe(false);
    expect(compute({ mode: 'fromPh', concentration: 0.001, phValue: 16 }).ok).toBe(false);
    expect(compute({ mode: 'fromPh', concentration: 0.001, phValue: -2 }).ok).toBe(false);
    expect(compute({ mode: 'bogus', concentration: 0.001, phValue: 3 }).ok).toBe(false);
  });

  it('formats concentrations and classifies honestly', () => {
    expect(formatConcentration(0.01)).toBe('0.01 mol/L');
    expect(formatConcentration(1e-9)).toBe('1.00e-9 mol/L');
    expect(formatConcentration(0)).toBe('—');
    expect(formatConcentration(Number.POSITIVE_INFINITY)).toBe('—');
    expect(classifyPh(6.99).en).toBe('Acidic');
    expect(classifyPh(7).en).toBe('Neutral');
    expect(classifyPh(7.01).en).toBe('Alkaline');
  });
});

describe('qurbani-share-meat-calculator', () => {
  const compute = qurbaniShareMeatCalculatorSpec.compute;

  it('140 kg over 7 shares = 20 kg per share', () => {
    const r = compute({ totalMeatKg: 140, shares: 7, bonePercent: 0, offalPercent: 0, totalPrice: 0 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('20 kg');
      expect(r.tiles[0].value).toBe('20,000 g');
      expect(r.tiles).toHaveLength(3); // no price tile when price is 0
    }
  });

  it('bone 20% + offal 10% on 140 kg -> net 98 kg, 14 kg per share', () => {
    // 140 x (1 - 0.30) = 98; 98 / 7 = 14.
    const r = compute({ totalMeatKg: 140, shares: 7, bonePercent: 20, offalPercent: 10, totalPrice: 0 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.tiles[1].value).toBe('98 kg');
      expect(r.tiles[2].value).toBe('14 kg');
    }
  });

  it('total price 140,000 over 7 shares = 20,000 per share', () => {
    const r = compute({ totalMeatKg: 140, shares: 7, bonePercent: 0, offalPercent: 0, totalPrice: 140000 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.tiles[3].value).toBe('৳20,000');
  });

  it('goat: 18 kg, 1 share = 18 kg', () => {
    const r = compute({ totalMeatKg: 18, shares: 1, bonePercent: 0, offalPercent: 0, totalPrice: 0 });
    expect(r.ok && r.headline).toBe('18 kg');
  });

  it('rejects bad meat, shares, percentages and price', () => {
    const base = { totalMeatKg: 140, shares: 7, bonePercent: 0, offalPercent: 0, totalPrice: 0 };
    expect(compute({ ...base, totalMeatKg: 0 }).ok).toBe(false);
    expect(compute({ ...base, totalMeatKg: Number.NaN }).ok).toBe(false);
    expect(compute({ ...base, shares: 0 }).ok).toBe(false);
    expect(compute({ ...base, shares: 2.5 }).ok).toBe(false);
    expect(compute({ ...base, bonePercent: 60, offalPercent: 40 }).ok).toBe(false);
    expect(compute({ ...base, bonePercent: -5 }).ok).toBe(false);
    expect(compute({ ...base, totalPrice: -1 }).ok).toBe(false);
  });
});
