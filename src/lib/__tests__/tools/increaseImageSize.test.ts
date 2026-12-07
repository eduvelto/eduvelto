import { describe, it, expect } from 'vitest';
import { planUpscaleSteps, refineUpscaleScale } from '../../tools/increaseImageSize';

describe('planUpscaleSteps', () => {
  it('already met when current >= target', () => {
    expect(planUpscaleSteps(100, 100)).toEqual({ alreadyMet: true, steps: [], reached: true, estimatedKb: 100 });
    expect(planUpscaleSteps(250, 100).alreadyMet).toBe(true);
  });
  it('50 KB to 100 KB needs 1.25x then 1.5x (1.5^2 x 50 = 112.5)', () => {
    const plan = planUpscaleSteps(50, 100);
    expect(plan.alreadyMet).toBe(false);
    expect(plan.steps).toEqual([1.25, 1.5]);
    expect(plan.reached).toBe(true);
    expect(plan.estimatedKb).toBe(112.5);
  });
  it('small file to a big target uses all steps and reports not reached', () => {
    const plan = planUpscaleSteps(10, 500);
    expect(plan.steps).toEqual([1.25, 1.5, 2, 3]);
    expect(plan.reached).toBe(false);
    expect(plan.estimatedKb).toBe(90);
  });
  it('throws for non-positive inputs', () => {
    expect(() => planUpscaleSteps(0, 100)).toThrow(/above 0/);
    expect(() => planUpscaleSteps(50, 0)).toThrow(/above 0/);
  });
});

describe('refineUpscaleScale (measure-and-adjust, 7 Dec 2026)', () => {
  it('solves the scale that lands on the target from two measured points', () => {
    // Exact square law: 1.0x @ 100 KB, 2.0x @ 400 KB, target 200 KB -> sqrt(2).
    expect(refineUpscaleScale(1, 100, 2, 400, 200)).toBeCloseTo(1.41, 2);
  });
  it('clamps the fitted exponent and lands between the two scales', () => {
    // 1.0x @ 50 KB, 1.25x @ 136 KB, target 100 KB -> alpha ~4.5 clamped to 4 -> ~1.19.
    const s = refineUpscaleScale(1, 50, 1.25, 136, 100);
    expect(s).toBeCloseTo(1.19, 2);
    expect(s).toBeGreaterThan(1);
    expect(s).toBeLessThan(1.25);
  });
  it('falls back to the geometric mean for degenerate inputs', () => {
    expect(refineUpscaleScale(1, 100, 2, 100, 150)).toBeCloseTo(1.41, 2);
    expect(refineUpscaleScale(1, 50, 1.25, 136, 300)).toBeCloseTo(1.12, 2);
  });
});
