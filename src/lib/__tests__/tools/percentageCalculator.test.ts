// Percentage Calculator spec tests (tools QA fix, 16 Dec 2026).
// Regression: the Bangla label for mode "of" was swapped — it read
// "25-এর 200%" (200% of 25) while the result was 25% of 200 = 50.
import { describe, expect, it } from 'vitest';
import { percentageCalculatorSpec } from '../../tools/specs/percentageCalculator';

describe('percentageCalculatorSpec', () => {
  it('labels X% of Y correctly in Bangla and English', () => {
    const r = percentageCalculatorSpec.compute({ mode: 'of', x: 25, y: 200 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('50');
      expect(r.headlineLabel).toEqual({ bn: '200-এর 25%', en: '25% of 200' });
    }
  });

  it('rejects negative inputs instead of calculating (fields declare min 0)', () => {
    expect(percentageCalculatorSpec.compute({ mode: 'of', x: -5, y: 200 }).ok).toBe(false);
    expect(percentageCalculatorSpec.compute({ mode: 'change', x: 100, y: -5 }).ok).toBe(false);
  });
});
