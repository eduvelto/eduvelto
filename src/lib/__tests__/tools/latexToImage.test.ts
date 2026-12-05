import { describe, it, expect } from 'vitest';
import { validateLatex, LATEX_EXAMPLES } from '../../tools/latexToImage';

describe('validateLatex', () => {
  it('accepts a simple fraction and a sum', () => {
    expect(validateLatex('\\frac{a}{b}').valid).toBe(true);
    expect(validateLatex('\\sum_{i=1}^{n} i').valid).toBe(true);
  });
  it('rejects empty input', () => {
    expect(validateLatex('   ')).toEqual({ valid: false, error: 'empty' });
  });
  it('rejects unbalanced braces and brackets', () => {
    expect(validateLatex('\\frac{a}{b').valid).toBe(false);
    expect(validateLatex('x^{2').valid).toBe(false);
    expect(validateLatex('(a+b').valid).toBe(false);
    expect(validateLatex('a}').valid).toBe(false);
  });
  it('allows escaped braces', () => {
    expect(validateLatex('\\{a\\}').valid).toBe(true);
  });
  it('ships usable examples', () => {
    expect(LATEX_EXAMPLES.length).toBeGreaterThanOrEqual(2);
    for (const ex of LATEX_EXAMPLES) expect(validateLatex(ex.latex).valid).toBe(true);
  });
});
