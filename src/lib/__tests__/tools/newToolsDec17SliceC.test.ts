// Eduvelto — new verified tools slice C (17 Dec 2026): ND filter
// exposure, resistor colour code, leave accrual, child height.
// Every expected value below is hand-computed from the formula in
// the spec header, not copied from the implementation's output.
import { describe, expect, it } from 'vitest';
import { ndFilterExposureCalculatorSpec, formatShutterTime } from '../../tools/specs/ndFilterExposureCalculator';
import { resistorColorCodeCalculatorSpec, formatOhms } from '../../tools/specs/resistorColorCodeCalculator';
import { leaveAccrualCalculatorSpec } from '../../tools/specs/leaveAccrualCalculator';
import { childHeightPredictorSpec } from '../../tools/specs/childHeightPredictor';

describe('nd-filter-exposure-calculator', () => {
  const compute = ndFilterExposureCalculatorSpec.compute;

  it('1/60 + 6 stops = 1s nominal, ND64, exact 1.07s', () => {
    // 64/60 = 1.0666… s; nominal standard scale lands on 1s.
    const r = compute({ baseSpeed: '1/60', customSeconds: 0, stops: '6' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('1s');
      expect(r.tiles[0].value).toBe('ND64');
      expect(r.tiles[1].value).toBe('1.07s');
      expect(r.tiles[2].value).toBe('1.56%'); // 100/64 = 1.5625
    }
  });

  it('1/250 + 3 stops = 1/30s nominal (ND8)', () => {
    const r = compute({ baseSpeed: '1/250', customSeconds: 0, stops: '3' });
    expect(r.ok && r.headline).toBe('1/30s');
    if (r.ok) expect(r.tiles[0].value).toBe('ND8');
  });

  it('custom 0.5s + 4 stops = 8s exactly', () => {
    const r = compute({ baseSpeed: 'custom', customSeconds: 0.5, stops: '4' });
    expect(r.ok && r.headline).toBe('8s');
  });

  it('30s + 4 stops runs past the scale: 480s = 8 min', () => {
    const r = compute({ baseSpeed: '30', customSeconds: 0, stops: '4' });
    expect(r.ok && r.headline).toBe('8 min');
  });

  it('rejects zero/negative custom time, bad stops and unknown speeds', () => {
    expect(compute({ baseSpeed: 'custom', customSeconds: 0, stops: '6' }).ok).toBe(false);
    expect(compute({ baseSpeed: 'custom', customSeconds: -1, stops: '6' }).ok).toBe(false);
    expect(compute({ baseSpeed: 'custom', customSeconds: Number.NaN, stops: '6' }).ok).toBe(false);
    expect(compute({ baseSpeed: '1/60', customSeconds: 0, stops: '17' }).ok).toBe(false);
    expect(compute({ baseSpeed: '1/60', customSeconds: 0, stops: '0' }).ok).toBe(false);
    expect(compute({ baseSpeed: '1/45', customSeconds: 0, stops: '6' }).ok).toBe(false);
  });

  it('formats shutter times humanly', () => {
    expect(formatShutterTime(1 / 250)).toBe('1/250s');
    expect(formatShutterTime(2.5)).toBe('2.5s');
    expect(formatShutterTime(90)).toBe('1 min 30s');
    expect(formatShutterTime(7200)).toBe('2 hr');
    expect(formatShutterTime(0)).toBe('—');
    expect(formatShutterTime(Number.POSITIVE_INFINITY)).toBe('—');
  });
});

describe('resistor-color-code-calculator', () => {
  const compute = resistorColorCodeCalculatorSpec.compute;
  const base = { bands: '4', digit1: 'brown', digit2: 'black', digit3: 'black', multiplier: 'red', tolerance: 'gold' };

  it('brown-black-red-gold = 1 kΩ ±5% (950–1050 Ω)', () => {
    const r = compute(base);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('1 kΩ ±5%');
      expect(r.tiles[0].value).toBe('1,000 Ω');
      expect(r.tiles[1].value).toBe('950 Ω');
      expect(r.tiles[2].value).toBe('1.05 kΩ');
    }
  });

  it('5-band yellow-violet-black-brown-brown = 4.7 kΩ ±1%', () => {
    // 470 × 10 = 4700 Ω; ±1% → 4653–4747 Ω.
    const r = compute({ bands: '5', digit1: 'yellow', digit2: 'violet', digit3: 'black', multiplier: 'brown', tolerance: 'brown' });
    expect(r.ok && r.headline).toBe('4.7 kΩ ±1%');
    if (r.ok) {
      expect(r.tiles[1].value).toBe('4.653 kΩ');
      expect(r.tiles[2].value).toBe('4.747 kΩ');
    }
  });

  it('gold multiplier: red-red-gold-gold = 2.2 Ω ±5%', () => {
    const r = compute({ ...base, digit1: 'red', digit2: 'red', multiplier: 'gold' });
    expect(r.ok && r.headline).toBe('2.2 Ω ±5%');
  });

  it('orange-orange-orange-silver = 33 kΩ ±10%; no band = ±20%', () => {
    const r = compute({ ...base, digit1: 'orange', digit2: 'orange', multiplier: 'orange', tolerance: 'silver' });
    expect(r.ok && r.headline).toBe('33 kΩ ±10%');
    const none = compute({ ...base, tolerance: 'none' });
    expect(none.ok && none.headline).toBe('1 kΩ ±20%');
  });

  it('megohm formatting: brown-black-green-gold = 1 MΩ ±5%', () => {
    const r = compute({ ...base, multiplier: 'green' });
    expect(r.ok && r.headline).toBe('1 MΩ ±5%');
    expect(formatOhms(470)).toBe('470 Ω');
    expect(formatOhms(4_700_000)).toBe('4.7 MΩ');
  });

  it('rejects a black first band and unknown colours', () => {
    expect(compute({ ...base, digit1: 'black' }).ok).toBe(false);
    expect(compute({ ...base, digit1: 'pink' }).ok).toBe(false);
    expect(compute({ ...base, bands: '6' }).ok).toBe(false);
    expect(compute({ ...base, tolerance: 'orange' }).ok).toBe(false);
  });
});

describe('leave-accrual-calculator', () => {
  const compute = leaveAccrualCalculatorSpec.compute;
  const base = {
    annualLeaveDays: 20, mode: 'months', monthsWorked: 6,
    startDate: '2026-01-01', endDate: '2026-07-01', usedLeaveDays: 3,
  };

  it('20 days/year, 6 months, 3 taken: accrued 10, balance 7', () => {
    const r = compute(base);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('7 দিন');
      expect(r.tiles[0].value).toBe('10 days');
      expect(r.tiles[3].value).toBe('1.67 days'); // 20/12 = 1.666…
    }
  });

  it('date mode: 24 days/year over 182 days accrues 11.97 days', () => {
    // 2026-01-01 → 2026-07-02 is 182 days; 24 × 182/365 = 11.967…
    const r = compute({ ...base, annualLeaveDays: 24, mode: 'dates', endDate: '2026-07-02', usedLeaveDays: 0 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.tiles[0].value).toBe('11.97 days');
      expect(r.tiles[2].value).toBe('182 days');
    }
  });

  it('negative balance is shown honestly', () => {
    // 12 × 3/12 = 3 accrued, 5 taken → −2.
    const r = compute({ ...base, annualLeaveDays: 12, monthsWorked: 3, usedLeaveDays: 5 });
    expect(r.ok && r.headline).toBe('-2 দিন');
  });

  it('rejects out-of-range and impossible inputs', () => {
    expect(compute({ ...base, annualLeaveDays: 0 }).ok).toBe(false);
    expect(compute({ ...base, annualLeaveDays: -5 }).ok).toBe(false);
    expect(compute({ ...base, monthsWorked: 13 }).ok).toBe(false);
    expect(compute({ ...base, usedLeaveDays: -1 }).ok).toBe(false);
    expect(compute({ ...base, annualLeaveDays: Number.NaN }).ok).toBe(false);
    expect(compute({ ...base, mode: 'dates', startDate: '2026-07-01', endDate: '2026-01-01' }).ok).toBe(false);
    expect(compute({ ...base, mode: 'dates', startDate: '2026-02-31', endDate: '2026-07-01' }).ok).toBe(false);
    expect(compute({ ...base, mode: 'dates', startDate: '2025-01-01', endDate: '2026-07-01' }).ok).toBe(false);
  });
});

describe('child-height-predictor', () => {
  const compute = childHeightPredictorSpec.compute;
  const base = {
    unit: 'cm', fatherCm: 175, motherCm: 160,
    fatherFeet: 5, fatherInches: 9, motherFeet: 5, motherInches: 3,
    sex: 'boy',
  };

  it('father 175 + mother 160, boy: (335 + 13)/2 = 174 cm, range 165.5–182.5', () => {
    const r = compute(base);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('174 cm');
      expect(r.tiles[0].value).toBe('165.5–182.5 cm');
      expect(r.tiles[1].value).toBe('5 ft 8.5 in'); // 174/2.54 = 68.5 in
      expect(r.tiles[3].value).toBe('167.5 cm');
    }
  });

  it('same parents, girl: (335 − 13)/2 = 161 cm, range 152.5–169.5', () => {
    const r = compute({ ...base, sex: 'girl' });
    expect(r.ok && r.headline).toBe('161 cm');
    if (r.ok) expect(r.tiles[0].value).toBe('152.5–169.5 cm');
  });

  it('feet/inches mode: 5 ft 9 in + 5 ft 3 in, boy ≈ 174.1 cm', () => {
    // 69 in = 175.26 cm, 63 in = 160.02 cm; (335.28 + 13)/2 = 174.14.
    const r = compute({ ...base, unit: 'ftin' });
    expect(r.ok && r.headline).toBe('174.1 cm');
  });

  it('rejects impossible heights and units', () => {
    expect(compute({ ...base, fatherCm: 0 }).ok).toBe(false);
    expect(compute({ ...base, motherCm: 300 }).ok).toBe(false);
    expect(compute({ ...base, fatherCm: Number.NaN }).ok).toBe(false);
    expect(compute({ ...base, unit: 'ftin', fatherInches: 12 }).ok).toBe(false);
    expect(compute({ ...base, unit: 'ftin', motherFeet: 1 }).ok).toBe(false);
    expect(compute({ ...base, unit: 'metres' }).ok).toBe(false);
    expect(compute({ ...base, sex: 'unknown' }).ok).toBe(false);
  });
});
