// Eduvelto — new tools slice E (17 Dec 2026): fertilizer dose
// scaler, wedding guest food. Every expected value below is
// hand-computed from the formula in the spec header, not copied
// from the implementation's output.
import { describe, expect, it } from 'vitest';
import { fertilizerDoseCalculatorSpec } from '../../tools/specs/fertilizerDoseCalculator';
import { weddingGuestFoodCalculatorSpec } from '../../tools/specs/weddingGuestFoodCalculator';

describe('fertilizer-dose-calculator', () => {
  const compute = fertilizerDoseCalculatorSpec.compute;
  const base = { doseKg: 1.2, doseUnit: 'decimal', areaValue: 33, areaUnit: 'decimal', splits: 2 };

  it('1.2 kg/decimal × 33 decimal = 39.6 kg, 19.8 kg per split, 1 bag', () => {
    // 1.2 × 33 = 39.6; 39.6 ÷ 2 = 19.8; ceil(39.6 ÷ 50) = 1.
    // 33 decimal = 14,374.8 sq ft = 14,374.8 ÷ 107,636.76 ≈ 0.1335 hectare.
    const r = compute(base);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('39.6 kg');
      expect(r.tiles[0].value).toBe('19.8 kg');
      expect(r.tiles[1].value).toBe('1');
      expect(r.tiles[2].value).toBe('33 decimal');
      expect(r.tiles[3].value).toBe('0.1335 hectare');
    }
  });

  it('dose per hectare scales to land in bigha: 100 kg/ha × 1 bigha ≈ 13.35 kg', () => {
    // 1 bigha = 14,374.8 sq ft; 14,374.8 ÷ 107,636.76 = 0.133546… ha;
    // × 100 kg/ha = 13.3546… → 13.35 kg. One split, one 50 kg bag.
    const r = compute({ doseKg: 100, doseUnit: 'hectare', areaValue: 1, areaUnit: 'bigha', splits: 1 });
    expect(r.ok && r.headline).toBe('13.35 kg');
    if (r.ok) {
      expect(r.tiles[0].value).toBe('13.35 kg');
      expect(r.tiles[1].value).toBe('1');
      expect(r.tiles[2].value).toBe('33 decimal');
    }
  });

  it('dose per decimal scales to land in hectare: 1 kg/decimal × 1 ha = 247.1 kg, 5 bags', () => {
    // 1 ha = 107,636.76 sq ft ÷ 435.6 = 247.1 decimal exactly
    // (435.6 × 247 = 107,593.2, remainder 43.56 = 0.1 × 435.6);
    // ceil(247.1 ÷ 50) = ceil(4.942) = 5; 247.1 ÷ 3 = 82.366… → 82.37.
    const r = compute({ doseKg: 1, doseUnit: 'decimal', areaValue: 1, areaUnit: 'hectare', splits: 3 });
    expect(r.ok && r.headline).toBe('247.1 kg');
    if (r.ok) {
      expect(r.tiles[0].value).toBe('82.37 kg');
      expect(r.tiles[1].value).toBe('5');
    }
  });

  it('bag count rounds up: 100.1 kg needs 3 × 50 kg bags', () => {
    // 10.01 kg/decimal × 10 decimal = 100.1 kg; ceil(100.1 ÷ 50) = 3.
    const r = compute({ doseKg: 10.01, doseUnit: 'decimal', areaValue: 10, areaUnit: 'decimal', splits: 1 });
    expect(r.ok && r.headline).toBe('100.1 kg');
    if (r.ok) expect(r.tiles[1].value).toBe('3');
  });

  it('rejects zero/negative/NaN dose and area, bad splits and unknown units', () => {
    expect(compute({ ...base, doseKg: 0 }).ok).toBe(false);
    expect(compute({ ...base, doseKg: -1 }).ok).toBe(false);
    expect(compute({ ...base, doseKg: Number.NaN }).ok).toBe(false);
    expect(compute({ ...base, doseKg: Number.POSITIVE_INFINITY }).ok).toBe(false);
    expect(compute({ ...base, areaValue: 0 }).ok).toBe(false);
    expect(compute({ ...base, areaValue: Number.NaN }).ok).toBe(false);
    expect(compute({ ...base, splits: 0 }).ok).toBe(false);
    expect(compute({ ...base, splits: 2.5 }).ok).toBe(false);
    expect(compute({ ...base, splits: 25 }).ok).toBe(false);
    expect(compute({ ...base, doseUnit: 'bigha' }).ok).toBe(false);
    expect(compute({ ...base, areaUnit: 'acre' }).ok).toBe(false);
  });
});

describe('wedding-guest-food-calculator', () => {
  const compute = weddingGuestFoodCalculatorSpec.compute;
  const base = {
    guests: 200, riceGrams: 120, meatGrams: 150, potatoGrams: 80,
    onionGrams: 40, oilMl: 30, wastagePercent: 10,
  };

  it('200 guests, defaults, 10% buffer: rice 26.4 kg, meat 33 kg, oil 6.6 litre', () => {
    // Factor = 200 × 1.1 ÷ 1000 = 0.22. Rice 120 × 0.22 = 26.4 kg;
    // meat 150 × 0.22 = 33 kg; potato 80 × 0.22 = 17.6 kg;
    // onion 40 × 0.22 = 8.8 kg; oil 30 × 0.22 = 6.6 litre.
    const r = compute(base);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('26.4 kg');
      expect(r.tiles[0].value).toBe('33 kg');
      expect(r.tiles[1].value).toBe('17.6 kg');
      expect(r.tiles[2].value).toBe('8.8 kg');
      expect(r.tiles[3].value).toBe('6.6 litre');
      expect(r.tiles[4].value).toBe('200 + 10%');
    }
  });

  it('no buffer: 100 guests at 120 g rice = 12 kg, 150 g meat = 15 kg', () => {
    const r = compute({ ...base, guests: 100, wastagePercent: 0 });
    expect(r.ok && r.headline).toBe('12 kg');
    if (r.ok) expect(r.tiles[0].value).toBe('15 kg');
  });

  it('50% buffer: 10 guests at 100 g rice = 1.5 kg', () => {
    // 10 × 100 × 1.5 ÷ 1000 = 1.5 kg.
    const r = compute({ ...base, guests: 10, riceGrams: 100, wastagePercent: 50 });
    expect(r.ok && r.headline).toBe('1.5 kg');
  });

  it('an item set to 0 is left out; all items 0 is an error', () => {
    const r = compute({ ...base, riceGrams: 0 });
    // depth23B: headline is the first included item, not a fake "0 kg" rice.
    expect(r.ok && r.headline).toBe('33 kg');
    if (r.ok) expect(r.tiles[0].value).toBe('33 kg');
    expect(compute({
      guests: 200, riceGrams: 0, meatGrams: 0, potatoGrams: 0,
      onionGrams: 0, oilMl: 0, wastagePercent: 10,
    }).ok).toBe(false);
  });

  it('rejects bad guest counts, negative/NaN amounts and out-of-range buffer', () => {
    expect(compute({ ...base, guests: 0 }).ok).toBe(false);
    expect(compute({ ...base, guests: 2.5 }).ok).toBe(false);
    expect(compute({ ...base, guests: Number.NaN }).ok).toBe(false);
    expect(compute({ ...base, riceGrams: -10 }).ok).toBe(false);
    expect(compute({ ...base, meatGrams: Number.NaN }).ok).toBe(false);
    expect(compute({ ...base, oilMl: Number.POSITIVE_INFINITY }).ok).toBe(false);
    expect(compute({ ...base, wastagePercent: -1 }).ok).toBe(false);
    expect(compute({ ...base, wastagePercent: 101 }).ok).toBe(false);
  });
});
