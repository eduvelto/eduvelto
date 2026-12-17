import { describe, expect, it } from 'vitest';
import { cashNoteCounterSpec } from '../../tools/specs/cashNoteCounter';
import { chessEloCalculatorSpec } from '../../tools/specs/chessEloCalculator';
import { childHeightPredictorSpec } from '../../tools/specs/childHeightPredictor';
import { corrugatedTinSheetCalculatorSpec } from '../../tools/specs/corrugatedTinSheetCalculator';
import { fertilizerDoseCalculatorSpec } from '../../tools/specs/fertilizerDoseCalculator';
import { irregularPlotAreaSpec } from '../../tools/specs/irregularPlotArea';
import { inventoryEoqCalculatorSpec } from '../../tools/specs/inventoryEoqCalculator';
import { leaveAccrualCalculatorSpec } from '../../tools/specs/leaveAccrualCalculator';

// Depth23 slice A: cash note counter, chess Elo, child height,
// corrugated tin, fertilizer dose, irregular plot, inventory EOQ,
// leave accrual. Guards (blank/boolean/Bangla digits/prototype
// selects), whole-unit fields, tiny-result formatting, float-ceil
// overbuy and overflow guards.

const specs = [
  cashNoteCounterSpec,
  chessEloCalculatorSpec,
  childHeightPredictorSpec,
  corrugatedTinSheetCalculatorSpec,
  fertilizerDoseCalculatorSpec,
  irregularPlotAreaSpec,
  inventoryEoqCalculatorSpec,
  leaveAccrualCalculatorSpec,
];

describe('depth23A examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
});

describe('depth23A cash note counter', () => {
  const base = { ...cashNoteCounterSpec.example.inputs };
  it('blank count is an error, never silently 0', () => {
    expect(cashNoteCounterSpec.compute({ ...base, count1000: '' }).ok).toBe(false);
  });
  it('boolean count is not 1', () => {
    expect(cashNoteCounterSpec.compute({ ...base, count1000: true }).ok).toBe(false);
  });
  it('Bangla-digit counts give the example total', () => {
    const r = cashNoteCounterSpec.compute({
      count1000: '২', count500: '৩', count200: '১', count100: '৪', count50: '২',
      count20: '৩', count10: '৫', count5: '৪', count2: '৩', count1: '৬',
    });
    expect(r.ok && r.headline).toBe('৳4,342');
  });
  it('fractional count still rejected', () => {
    expect(cashNoteCounterSpec.compute({ ...base, count100: 1.5 }).ok).toBe(false);
  });
});

describe('depth23A chess Elo', () => {
  const base = { playerRating: 1600, opponentRating: 1600, score: '1', kFactor: '20' };
  it('blank score is an error, never silently a loss', () => {
    expect(chessEloCalculatorSpec.compute({ ...base, score: '' }).ok).toBe(false);
  });
  it('boolean rating is not 1, boolean score is not a win', () => {
    expect(chessEloCalculatorSpec.compute({ ...base, playerRating: true }).ok).toBe(false);
    expect(chessEloCalculatorSpec.compute({ ...base, score: true }).ok).toBe(false);
  });
  it('Bangla-digit ratings recompute the example', () => {
    const r = chessEloCalculatorSpec.compute({ ...base, playerRating: '১৬০০', opponentRating: '১৬০০' });
    expect(r.ok && r.headline).toBe('1,610');
  });
  it('fractional ratings rejected; prototype-chain score rejected', () => {
    expect(chessEloCalculatorSpec.compute({ ...base, playerRating: 1600.5 }).ok).toBe(false);
    expect(chessEloCalculatorSpec.compute({ ...base, score: 'constructor' }).ok).toBe(false);
    expect(chessEloCalculatorSpec.compute({ ...base, kFactor: '__proto__' }).ok).toBe(false);
  });
  it('tiny change against a far weaker opponent is not a fake +0', () => {
    const r = chessEloCalculatorSpec.compute({
      playerRating: 4000, opponentRating: 1, score: '1', kFactor: '10',
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.tiles[0].value).toBe('0.999999999899');
      expect(r.tiles[1].value).toContain('+0.000000001');
    }
  });
});

describe('depth23A child height predictor', () => {
  const cm = {
    unit: 'cm', fatherCm: 175, motherCm: 160,
    fatherFeet: 5, fatherInches: 9, motherFeet: 5, motherInches: 3, sex: 'boy',
  };
  it('blank inches and boolean inches are errors, never 0 or 1', () => {
    expect(childHeightPredictorSpec.compute({ ...cm, unit: 'ftin', fatherInches: '' }).ok).toBe(false);
    expect(childHeightPredictorSpec.compute({ ...cm, unit: 'ftin', fatherInches: true }).ok).toBe(false);
    expect(childHeightPredictorSpec.compute({ ...cm, fatherCm: '' }).ok).toBe(false);
  });
  it('Bangla-digit cm heights recompute the example', () => {
    const r = childHeightPredictorSpec.compute({ ...cm, fatherCm: '১৭৫', motherCm: '১৬০' });
    expect(r.ok && r.headline).toBe('174 cm');
  });
  it('fractional feet rejected (feet are whole, inches carry the part)', () => {
    expect(childHeightPredictorSpec.compute({ ...cm, unit: 'ftin', fatherFeet: 5.5 }).ok).toBe(false);
  });
  it('inches rounding to 12 carries into feet, never "4 ft 12 in"', () => {
    // Predicted (150 + 141.56 + 13) / 2 = 152.28 cm = 4 ft 11.95 in.
    const r = childHeightPredictorSpec.compute({ ...cm, fatherCm: 150, motherCm: 141.56 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.tiles[1].value).toBe('5 ft 0 in');
  });
  it('prototype-chain unit/sex rejected', () => {
    expect(childHeightPredictorSpec.compute({ ...cm, unit: 'constructor' }).ok).toBe(false);
    expect(childHeightPredictorSpec.compute({ ...cm, sex: '__proto__' }).ok).toBe(false);
  });
});

describe('depth23A corrugated tin sheets', () => {
  const base = {
    roofLengthFt: 30, roofWidthFt: 20, sheetLengthFt: 10, sheetWidthFt: 3,
    endOverlapIn: 6, sideOverlapIn: 3, pricePerSheet: 1500,
  };
  it('blank overlap/price are errors, never silently 0', () => {
    expect(corrugatedTinSheetCalculatorSpec.compute({ ...base, endOverlapIn: '' }).ok).toBe(false);
    expect(corrugatedTinSheetCalculatorSpec.compute({ ...base, pricePerSheet: '' }).ok).toBe(false);
    expect(corrugatedTinSheetCalculatorSpec.compute({ ...base, pricePerSheet: true }).ok).toBe(false);
  });
  it('Bangla-digit sizes recompute the example', () => {
    const r = corrugatedTinSheetCalculatorSpec.compute({ ...base, roofLengthFt: '৩০', roofWidthFt: '২০' });
    expect(r.ok && r.headline).toBe('32');
  });
  it('float-ceil overbuy fixed: exact 5.7 / 1.9 is 3 sheets, not 4', () => {
    const r = corrugatedTinSheetCalculatorSpec.compute({
      roofLengthFt: 5.7, roofWidthFt: 1.9, sheetLengthFt: 1.9, sheetWidthFt: 1.9,
      endOverlapIn: 0, sideOverlapIn: 0, pricePerSheet: 0,
    });
    expect(r.ok && r.headline).toBe('3');
  });
  it('absurdly small sheet errors instead of headlining Infinity', () => {
    expect(corrugatedTinSheetCalculatorSpec.compute({ ...base, sheetLengthFt: 1e-300 }).ok).toBe(false);
  });
  it('tiny roof area is not a fake 0', () => {
    const r = corrugatedTinSheetCalculatorSpec.compute({
      ...base, roofLengthFt: 0.01, roofWidthFt: 0.01, endOverlapIn: 0, sideOverlapIn: 0, pricePerSheet: 0,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.tiles[2].value).toContain('0.0001');
  });
});

describe('depth23A fertilizer dose', () => {
  const base = { doseKg: 1.2, doseUnit: 'decimal', areaValue: 33, areaUnit: 'decimal', splits: 2 };
  it('blank/boolean dose, area and splits are errors', () => {
    expect(fertilizerDoseCalculatorSpec.compute({ ...base, doseKg: '' }).ok).toBe(false);
    expect(fertilizerDoseCalculatorSpec.compute({ ...base, doseKg: true }).ok).toBe(false);
    expect(fertilizerDoseCalculatorSpec.compute({ ...base, splits: true }).ok).toBe(false);
    expect(fertilizerDoseCalculatorSpec.compute({ ...base, areaValue: '' }).ok).toBe(false);
  });
  it('Bangla-digit dose and area recompute the example', () => {
    const r = fertilizerDoseCalculatorSpec.compute({ ...base, doseKg: '১.২', areaValue: '৩৩' });
    expect(r.ok && r.headline).toBe('39.6 kg');
  });
  it('exact 50 kg is 1 bag, not 2 (float conversion overbuy)', () => {
    // 2 kg/decimal × 25 decimal = 50 kg; through sq-ft conversion it
    // computed as 50.000000000000014 and ceil gave 2 bags.
    const r = fertilizerDoseCalculatorSpec.compute({
      doseKg: 2, doseUnit: 'decimal', areaValue: 25, areaUnit: 'decimal', splits: 1,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('50 kg');
      expect(r.tiles[1].value).toBe('1');
    }
  });
  it('tiny total is not a fake 0 kg; prototype unit rejected', () => {
    const r = fertilizerDoseCalculatorSpec.compute({ ...base, doseKg: 0.001, areaValue: 0.001, splits: 1 });
    expect(r.ok && r.headline).toBe('0.000001 kg');
    expect(fertilizerDoseCalculatorSpec.compute({ ...base, doseUnit: 'constructor' }).ok).toBe(false);
    expect(fertilizerDoseCalculatorSpec.compute({ ...base, splits: 1.5 }).ok).toBe(false);
  });
});

describe('depth23A irregular plot area', () => {
  const base = { sideA: 30, sideB: 40, sideC: 30, sideD: 40, diagonal: 50 };
  it('blank/boolean sides are errors, never 0 or 1', () => {
    expect(irregularPlotAreaSpec.compute({ ...base, sideA: '' }).ok).toBe(false);
    expect(irregularPlotAreaSpec.compute({ ...base, sideA: true }).ok).toBe(false);
  });
  it('Bangla-digit sides recompute the example', () => {
    const r = irregularPlotAreaSpec.compute({
      sideA: '৩০', sideB: '৪০', sideC: '৩০', sideD: '৪০', diagonal: '৫০',
    });
    expect(r.ok && r.headline).toBe('1,200 বর্গফুট');
  });
  it('tiny plot area is not a fake 0', () => {
    // Two equilateral triangles of side 0.001 ft: total √3/2 × 1e-6.
    const r = irregularPlotAreaSpec.compute({
      sideA: 0.001, sideB: 0.001, sideC: 0.001, sideD: 0.001, diagonal: 0.001,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toContain('0.000000866');
  });
  it('needle-shaped triangles still give a positive area', () => {
    const r = irregularPlotAreaSpec.compute({
      sideA: 1, sideB: 1, sideC: 1, sideD: 1, diagonal: 1.999999999,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline.startsWith('0 ')).toBe(false);
  });
});

describe('depth23A inventory EOQ', () => {
  const base = { annualDemand: 10000, orderCost: 500, holdingCostPerUnitYear: 10 };
  it('blank/boolean inputs are errors, never 0 or 1', () => {
    expect(inventoryEoqCalculatorSpec.compute({ ...base, annualDemand: true }).ok).toBe(false);
    expect(inventoryEoqCalculatorSpec.compute({ ...base, orderCost: '' }).ok).toBe(false);
    expect(inventoryEoqCalculatorSpec.compute({ ...base, holdingCostPerUnitYear: true }).ok).toBe(false);
  });
  it('Bangla-digit demand recomputes the example', () => {
    const r = inventoryEoqCalculatorSpec.compute({ ...base, annualDemand: '১০০০০' });
    expect(r.ok && r.headline).toBe('1,000');
  });
  it('costs below the 0.01 field minimum are rejected', () => {
    expect(inventoryEoqCalculatorSpec.compute({ ...base, orderCost: 0.001 }).ok).toBe(false);
    expect(inventoryEoqCalculatorSpec.compute({ ...base, holdingCostPerUnitYear: 1e-12 }).ok).toBe(false);
  });
  it('whole-units-to-order tile rounds the EOQ to nearest unit', () => {
    // √(2×1000×100/30) = 81.65 → order 82 whole units.
    const r = inventoryEoqCalculatorSpec.compute({
      annualDemand: 1000, orderCost: 100, holdingCostPerUnitYear: 30,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('81.65');
      expect(r.tiles[r.tiles.length - 1].value).toBe('82');
    }
  });
  it('tiny EOQ is not a fake 0', () => {
    const r = inventoryEoqCalculatorSpec.compute({
      annualDemand: 1, orderCost: 0.01, holdingCostPerUnitYear: 100000000,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toContain('0.0000141');
  });
});

describe('depth23A leave accrual', () => {
  const base = {
    annualLeaveDays: 20, mode: 'months', monthsWorked: 6,
    startDate: '2026-01-01', endDate: '2026-07-01', usedLeaveDays: 3,
  };
  it('blank months/used and boolean values are errors, never 0 or 1', () => {
    expect(leaveAccrualCalculatorSpec.compute({ ...base, monthsWorked: '' }).ok).toBe(false);
    expect(leaveAccrualCalculatorSpec.compute({ ...base, usedLeaveDays: '' }).ok).toBe(false);
    expect(leaveAccrualCalculatorSpec.compute({ ...base, usedLeaveDays: true }).ok).toBe(false);
    expect(leaveAccrualCalculatorSpec.compute({ ...base, annualLeaveDays: true }).ok).toBe(false);
  });
  it('Bangla-digit inputs recompute the example', () => {
    const r = leaveAccrualCalculatorSpec.compute({
      ...base, annualLeaveDays: '২০', monthsWorked: '৬', usedLeaveDays: '৩',
    });
    expect(r.ok && r.headline).toBe('7 দিন');
  });
  it('366-day leap-year span accrues at most the annual entitlement', () => {
    const r = leaveAccrualCalculatorSpec.compute({
      ...base, mode: 'dates', startDate: '2024-01-01', endDate: '2025-01-01', usedLeaveDays: 0,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('20 দিন');
      expect(r.tiles[0].value).toBe('20 days');
    }
  });
  it('years 0000-0099 are accepted as written', () => {
    const r = leaveAccrualCalculatorSpec.compute({
      ...base, annualLeaveDays: 365, mode: 'dates',
      startDate: '0099-01-01', endDate: '0099-07-01', usedLeaveDays: 0,
    });
    expect(r.ok && r.headline).toBe('181 দিন');
  });
  it('tiny balance is not a fake 0; prototype mode rejected', () => {
    const r = leaveAccrualCalculatorSpec.compute({
      ...base, annualLeaveDays: 1, monthsWorked: 0.001, usedLeaveDays: 0,
    });
    expect(r.ok && r.headline).toContain('0.0000833');
    expect(leaveAccrualCalculatorSpec.compute({ ...base, mode: 'constructor' }).ok).toBe(false);
  });
});
