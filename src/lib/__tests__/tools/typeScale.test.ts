// Eduvelto — Type Scale Generator engine tests (Design batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { buildTypeScale, typeScaleToCss, typeScaleToCsv, TYPE_RATIOS } from '../../tools/typeScale';

describe('buildTypeScale', () => {
  it('builds nine steps from -2 to 6 with a 16px base and 1.25 ratio', () => {
    const steps = buildTypeScale(16, 1.25);
    expect(steps.map((s) => s.step)).toEqual([-2, -1, 0, 1, 2, 3, 4, 5, 6]);
    expect(steps[2]).toEqual({ step: 0, name: '--step-0', px: 16, rem: 1 });
    expect(steps[3].px).toBe(20);
    expect(steps[4].px).toBe(25);
    expect(steps[5].px).toBe(31.25);
    expect(steps[1].px).toBe(12.8);
    expect(steps[0].px).toBe(10.24);
    expect(steps[3].rem).toBe(1.25);
  });

  it('names negative steps with an n prefix', () => {
    const steps = buildTypeScale(16, 1.25);
    expect(steps[0].name).toBe('--step-n2');
    expect(steps[1].name).toBe('--step-n1');
    expect(steps[6].name).toBe('--step-4');
  });

  it('converts rem with a custom root size', () => {
    const steps = buildTypeScale(16, 1.25, 10);
    expect(steps[2].rem).toBe(1.6);
  });

  it('throws on a bad base, ratio or root', () => {
    expect(() => buildTypeScale(0, 1.25)).toThrow();
    expect(() => buildTypeScale(16, 1)).toThrow();
    expect(() => buildTypeScale(16, 1.25, 0)).toThrow();
  });
});

describe('typeScaleToCss / typeScaleToCsv', () => {
  it('writes CSS variables --step-n2 to --step-6', () => {
    const css = typeScaleToCss(buildTypeScale(16, 1.25));
    expect(css).toContain(':root {');
    expect(css).toContain('--step-n2: 10.24px;');
    expect(css).toContain('--step-0: 16px;');
    expect(css).toContain('--step-6: 61.04px;');
  });

  it('writes a CSV table with a header row', () => {
    const csv = typeScaleToCsv(buildTypeScale(16, 1.25));
    expect(csv.split('\n')[0]).toBe('step,px,rem');
    expect(csv).toContain('0,16,1');
    expect(csv).toContain('3,31.25,1.9531');
  });
});

describe('TYPE_RATIOS', () => {
  it('runs from the minor second to the golden ratio', () => {
    expect(TYPE_RATIOS[0].value).toBe(1.067);
    expect(TYPE_RATIOS[TYPE_RATIOS.length - 1].value).toBe(1.618);
    expect(TYPE_RATIOS.length).toBe(8);
  });
});

describe('depth13 type scale rem rounding', () => {
  it('derives rem from the exact size, not the rounded px', () => {
    const base = buildTypeScale(15.555, 1.067, 16).find((s) => s.step === 0);
    expect(base?.px).toBe(15.55);
    expect(base?.rem).toBe(0.9722);
  });
});
