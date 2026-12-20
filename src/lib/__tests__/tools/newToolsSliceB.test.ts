// Eduvelto — new tools slice B logic tests (17 Dec 2026).
//
// Rainwater harvesting, septic tank size, inventory EOQ and chess
// Elo: hand-checked worked examples beyond the spec headlines, plus
// the error paths a user can actually hit (zero, negative, NaN,
// out-of-range coefficient / score / K).
import { describe, expect, it } from 'vitest';
import { rainwaterHarvestingCalculatorSpec } from '../../tools/specs/rainwaterHarvestingCalculator';
import { septicTankSizeCalculatorSpec } from '../../tools/specs/septicTankSizeCalculator';
import { inventoryEoqCalculatorSpec } from '../../tools/specs/inventoryEoqCalculator';
import { chessEloCalculatorSpec } from '../../tools/specs/chessEloCalculator';

describe('rainwater harvesting calculator', () => {
  it('computes litres, tank percentage and days (100 m² × 50 mm × 0.8)', () => {
    const r = rainwaterHarvestingCalculatorSpec.compute({
      roofArea: 100, areaUnit: 'sqm', rainfallMm: 50,
      runoffCoefficient: 0.8, tankSizeLitres: 5000, dailyUseLitres: 200,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('4,000 লিটার');
      expect(r.tiles[1].value).toBe('4 m³');
      expect(r.tiles[2].value).toBe('80%');
      expect(r.tiles[3].value).toBe('20 দিন');
    }
  });

  it('converts square feet (1,000 sq ft × 25 mm × 0.8 = 1,858.06 litres)', () => {
    const r = rainwaterHarvestingCalculatorSpec.compute({
      roofArea: 1000, areaUnit: 'sqft', rainfallMm: 25,
      runoffCoefficient: 0.8, tankSizeLitres: 0, dailyUseLitres: 0,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      // 1000 × 0.09290304 = 92.90304 m²; 92.90304 × 25 × 0.8 = 1858.0608
      expect(r.headline).toBe('1,858.06 লিটার');
      expect(r.tiles[0].value).toBe('92.9 m²');
      expect(r.tiles[2].value).toBe('—');
      expect(r.tiles[3].value).toBe('—');
    }
  });

  it('rejects a runoff coefficient above 1, zero rainfall and NaN', () => {
    const base = {
      roofArea: 100, areaUnit: 'sqm', rainfallMm: 50,
      runoffCoefficient: 0.8, tankSizeLitres: 0, dailyUseLitres: 0,
    };
    expect(rainwaterHarvestingCalculatorSpec.compute({ ...base, runoffCoefficient: 1.2 }).ok).toBe(false);
    expect(rainwaterHarvestingCalculatorSpec.compute({ ...base, runoffCoefficient: 0 }).ok).toBe(false);
    expect(rainwaterHarvestingCalculatorSpec.compute({ ...base, rainfallMm: 0 }).ok).toBe(false);
    expect(rainwaterHarvestingCalculatorSpec.compute({ ...base, roofArea: -5 }).ok).toBe(false);
    expect(rainwaterHarvestingCalculatorSpec.compute({ ...base, roofArea: Number.NaN }).ok).toBe(false);
    expect(rainwaterHarvestingCalculatorSpec.compute({ ...base, areaUnit: 'acre' }).ok).toBe(false);
  });
});

describe('septic tank size calculator', () => {
  it('computes volume, cubic feet and suggested size (10 × 100 × 2 × 1.25)', () => {
    const r = septicTankSizeCalculatorSpec.compute({
      users: 10, perCapitaLitres: 100, retentionDays: 2,
      sludgeAllowancePercent: 25, depthFt: 5,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('2,500 লিটার');
      // 2500 / 28.316846592 = 88.2866… ft³; area 17.66 sq ft at 5 ft,
      // width √(17.6573/2) = 2.97 ft, length 5.94 ft.
      expect(r.tiles[0].value).toBe('88.29 ft³');
      expect(r.tiles[1].value).toBe('2.5 m³');
      // Ceil-up (depth23B): 5.94×2.97×5=88.21 ft³ < required 88.29 ft³.
      expect(r.tiles[2].value).toBe('5.95 × 2.98 × 5 ft');
      expect(r.tiles[3].value).toBe('1,000 লিটার');
    }
  });

  it('works with no sludge allowance (5 × 80 × 1.5 = 600 litres)', () => {
    const r = septicTankSizeCalculatorSpec.compute({
      users: 5, perCapitaLitres: 80, retentionDays: 1.5,
      sludgeAllowancePercent: 0, depthFt: 4,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('600 লিটার');
  });

  it('rejects zero users, fractional users, negative allowance and NaN', () => {
    const base = {
      users: 10, perCapitaLitres: 100, retentionDays: 2,
      sludgeAllowancePercent: 25, depthFt: 5,
    };
    expect(septicTankSizeCalculatorSpec.compute({ ...base, users: 0 }).ok).toBe(false);
    expect(septicTankSizeCalculatorSpec.compute({ ...base, users: 2.5 }).ok).toBe(false);
    expect(septicTankSizeCalculatorSpec.compute({ ...base, perCapitaLitres: 0 }).ok).toBe(false);
    expect(septicTankSizeCalculatorSpec.compute({ ...base, sludgeAllowancePercent: -10 }).ok).toBe(false);
    expect(septicTankSizeCalculatorSpec.compute({ ...base, depthFt: Number.NaN }).ok).toBe(false);
  });
});

describe('inventory EOQ calculator', () => {
  it('computes EOQ, orders, cycle and costs (D=10,000, S=500, H=10)', () => {
    const r = inventoryEoqCalculatorSpec.compute({
      annualDemand: 10000, orderCost: 500, holdingCostPerUnitYear: 10,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      // √(2×10000×500/10) = √1,000,000 = 1,000; orders 10; cycle 36.5 days;
      // ordering 10×500 = 5,000; holding 500×10 = 5,000; total 10,000.
      expect(r.headline).toBe('1,000'); // language-neutral; label carries the unit (depth15B)
      expect(r.tiles[0].value).toBe('10');
      expect(r.tiles[1].value).toBe('36.5');
      expect(r.tiles[2].value).toBe('৳5,000');
      expect(r.tiles[3].value).toBe('৳5,000');
      expect(r.tiles[4].value).toBe('৳10,000');
    }
  });

  it('computes a non-round EOQ (D=1,200, S=100, H=6 → √40,000 = 200)', () => {
    const r = inventoryEoqCalculatorSpec.compute({
      annualDemand: 1200, orderCost: 100, holdingCostPerUnitYear: 6,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('200');
      expect(r.tiles[0].value).toBe('6');
      expect(r.tiles[4].value).toBe('৳1,200');
    }
  });

  it('rejects zero or negative demand and costs, and NaN', () => {
    const base = { annualDemand: 10000, orderCost: 500, holdingCostPerUnitYear: 10 };
    expect(inventoryEoqCalculatorSpec.compute({ ...base, annualDemand: 0 }).ok).toBe(false);
    expect(inventoryEoqCalculatorSpec.compute({ ...base, orderCost: 0 }).ok).toBe(false);
    expect(inventoryEoqCalculatorSpec.compute({ ...base, holdingCostPerUnitYear: -1 }).ok).toBe(false);
    expect(inventoryEoqCalculatorSpec.compute({ ...base, annualDemand: Number.NaN }).ok).toBe(false);
    expect(inventoryEoqCalculatorSpec.compute({ ...base, annualDemand: Number.POSITIVE_INFINITY }).ok).toBe(false);
  });
});

describe('chess Elo calculator', () => {
  it('equal ratings, win, K=20: expected 0.5, change +10, new 1,610', () => {
    const r = chessEloCalculatorSpec.compute({
      playerRating: 1600, opponentRating: 1600, score: '1', kFactor: '20',
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('1,610');
      expect(r.tiles[0].value).toBe('0.5');
      expect(r.tiles[1].value).toBe('+10');
    }
  });

  it('beating a 200-point stronger opponent gains more (1600 vs 1800)', () => {
    const r = chessEloCalculatorSpec.compute({
      playerRating: 1600, opponentRating: 1800, score: '1', kFactor: '20',
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      // Expected = 1/(1+10^0.5) = 0.24025…; change = 20×0.75975 = 15.19.
      expect(r.tiles[0].value).toBe('0.24');
      expect(r.tiles[1].value).toBe('+15.19');
      expect(r.headline).toBe('1,615.19');
    }
  });

  it('a draw against a stronger opponent still gains; a loss to a weaker one costs', () => {
    const draw = chessEloCalculatorSpec.compute({
      playerRating: 1600, opponentRating: 1800, score: '0.5', kFactor: '20',
    });
    expect(draw.ok).toBe(true);
    if (draw.ok) expect(draw.tiles[1].value).toBe('+5.19');
    const loss = chessEloCalculatorSpec.compute({
      playerRating: 1800, opponentRating: 1600, score: '0', kFactor: '40',
    });
    expect(loss.ok).toBe(true);
    if (loss.ok) {
      // Expected = 1/(1+10^-0.5) = 0.75975…; change = 40×(0−0.75975) = −30.39.
      expect(loss.tiles[1].value).toBe('-30.39');
      expect(loss.headline).toBe('1,769.61');
    }
  });

  it('rejects out-of-range ratings, bad score and bad K', () => {
    const base = { playerRating: 1600, opponentRating: 1600, score: '1', kFactor: '20' };
    expect(chessEloCalculatorSpec.compute({ ...base, playerRating: 0 }).ok).toBe(false);
    expect(chessEloCalculatorSpec.compute({ ...base, opponentRating: 5000 }).ok).toBe(false);
    expect(chessEloCalculatorSpec.compute({ ...base, playerRating: Number.NaN }).ok).toBe(false);
    expect(chessEloCalculatorSpec.compute({ ...base, score: '2' }).ok).toBe(false);
    expect(chessEloCalculatorSpec.compute({ ...base, kFactor: '15' }).ok).toBe(false);
  });
});
