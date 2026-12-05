import { describe, it, expect } from 'vitest';
import { planUpscaleSteps } from '../../tools/increaseImageSize';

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
