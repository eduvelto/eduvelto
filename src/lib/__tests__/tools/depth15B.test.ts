import { describe, expect, it } from 'vitest';
import {
  calculateCpm,
  calculateCtr,
  calculateEngagementRate,
  calculateRoi,
} from '../../tools/financeHealthTools';
import { bazarBudgetCalculatorSpec } from '../../tools/specs/bazarBudgetCalculator';
import { dividendYieldCalculatorSpec } from '../../tools/specs/dividendYieldCalculator';
import { stockAverageCalculatorSpec } from '../../tools/specs/stockAverageCalculator';
import { inventoryEoqCalculatorSpec } from '../../tools/specs/inventoryEoqCalculator';

// Depth15 slice B probe: bazar/cpm/ctr/dividend (original) +
// roi/engagement/stock-average/inventory-eoq (swaps for the four
// already depth-covered tools: break-even, budget-planner,
// bank-emi-dps-fdr in depth8; credit-card-validator in depth10).

describe('depth15B CPM/CTR/engagement/ROI engines', () => {
  it('guide examples recompute', () => {
    expect(calculateCpm(5000, 250000)).toEqual({ cpm: 20 });
    expect(calculateCtr(500, 50000)).toEqual({ ctrPercent: 1 });
    expect(calculateEngagementRate(1200, 10000)).toEqual({ ratePercent: 12 });
    expect(calculateRoi(10000, 12000, 2)).toEqual({
      profit: 2000,
      roiPercent: 20,
      annualizedRoiPercent: 9.54,
    });
  });

  it('counts must be whole numbers', () => {
    expect(calculateCpm(500, 1000.5)).toBeNull();
    expect(calculateCtr(1.5, 100)).toBeNull();
    expect(calculateCtr(10, 100.5)).toBeNull();
    expect(calculateEngagementRate(1.5, 100)).toBeNull();
    expect(calculateEngagementRate(10, 100.5)).toBeNull();
  });

  it('never returns an Infinity headline', () => {
    expect(calculateCpm(1e308, 1)).toBeNull();
    expect(calculateEngagementRate(1e308, 1)).toBeNull();
  });

  it('tiny non-zero rates do not round to exactly 0', () => {
    expect(calculateCpm(1, 1000000)?.cpm).toBeGreaterThan(0);
    expect(calculateCtr(1, 1000000)?.ctrPercent).toBeGreaterThan(0);
    expect(calculateEngagementRate(1, 1000000)?.ratePercent).toBeGreaterThan(0);
    expect(calculateRoi(1000000, 1000001)?.roiPercent).toBeGreaterThan(0);
  });
});

describe('depth15B bazar spec', () => {
  const example = bazarBudgetCalculatorSpec.example.inputs;
  it('guide example recomputes to ৳1,100', () => {
    const r = bazarBudgetCalculatorSpec.compute(example);
    expect(r.ok && r.headline).toBe('৳1,100');
  });
  it('price fields start blank, not silently 0', () => {
    for (const f of bazarBudgetCalculatorSpec.fields) {
      if (f.key.endsWith('Price')) expect(f.defaultValue, f.key).toBeUndefined();
    }
  });
  it('quantity above 0 with a 0 price is an error, not a free item', () => {
    expect(bazarBudgetCalculatorSpec.compute({ ...example, ricePrice: 0 }).ok).toBe(false);
  });
  it('enforces the declared field maxima', () => {
    // eggDozen field max is 20 dozen
    expect(bazarBudgetCalculatorSpec.compute({ ...example, eggDozen: 21 }).ok).toBe(false);
    expect(bazarBudgetCalculatorSpec.compute({ ...example, ricePrice: 1001 }).ok).toBe(false);
  });
});

describe('depth15B dividend spec', () => {
  it('guide example recomputes to 4%', () => {
    const r = dividendYieldCalculatorSpec.compute(dividendYieldCalculatorSpec.example.inputs);
    expect(r.ok && r.headline).toBe('4%');
  });
  it('share count must be whole', () => {
    expect(
      dividendYieldCalculatorSpec.compute({ dividend: 2, price: 50, shares: 2.5 }).ok,
    ).toBe(false);
  });
  it('a positive price below one paisa is not called zero', () => {
    const r = dividendYieldCalculatorSpec.compute({ dividend: 0.001, price: 0.005, shares: 100 });
    expect(r.ok).toBe(true);
  });
  it('tiny yield does not display as 0%', () => {
    const r = dividendYieldCalculatorSpec.compute({ dividend: 0.01, price: 10000, shares: 100 });
    expect(r.ok && r.headline).not.toBe('0%');
  });
});

describe('depth15B stock average spec', () => {
  const example = stockAverageCalculatorSpec.example.inputs;
  it('guide example recomputes to ৳106.67', () => {
    const r = stockAverageCalculatorSpec.compute(example);
    expect(r.ok && r.headline).toBe('৳106.67');
  });
  it('share counts must be whole', () => {
    expect(stockAverageCalculatorSpec.compute({ ...example, shares1: 2.5 }).ok).toBe(false);
  });
  it('a lot with shares but no price is an error, not free shares diluting the average', () => {
    expect(
      stockAverageCalculatorSpec.compute({ ...example, shares3: 10, price3: 0 }).ok,
    ).toBe(false);
  });
  it('tiny average price does not display as ৳0', () => {
    const r = stockAverageCalculatorSpec.compute({
      shares1: 10, price1: 0.001, shares2: 0, price2: 0, shares3: 0, price3: 0,
    });
    expect(r.ok && r.headline).not.toBe('৳0');
  });
});

describe('depth15B EOQ spec', () => {
  const example = inventoryEoqCalculatorSpec.example.inputs;
  it('guide example recomputes (1,000 units, 10 orders, 36.5 days, ৳10,000)', () => {
    const r = inventoryEoqCalculatorSpec.compute(example);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toContain('1,000');
      expect(r.tiles.map((t) => t.value)).toContain('10');
      expect(r.tiles.some((t) => t.value.includes('36.5'))).toBe(true);
      expect(r.tiles.some((t) => t.value.includes('10,000'))).toBe(true);
    }
  });
  it('annual demand in units must be whole', () => {
    expect(inventoryEoqCalculatorSpec.compute({ ...example, annualDemand: 100.5 }).ok).toBe(false);
  });
  it('headline and day tile carry no Bangla-only unit (bn+en parity)', () => {
    const r = inventoryEoqCalculatorSpec.compute(example);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).not.toMatch(/[অ-হা-ৌ]/);
      for (const tile of r.tiles) expect(tile.value).not.toMatch(/[অ-হা-ৌ]/);
    }
  });
  it('tiny EOQ does not display as 0', () => {
    const r = inventoryEoqCalculatorSpec.compute({
      annualDemand: 1, orderCost: 0.01, holdingCostPerUnitYear: 100000000,
    });
    expect(r.ok && r.headline).not.toMatch(/^0(\s|$)/);
  });
});
