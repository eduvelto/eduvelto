import { describe, it, expect } from 'vitest';
import { wrapText, countWrappedLines, handwritingHeightPx, computeHandwritingLayout, charsPerLineForWidth } from '../../tools/textToHandwriting';

describe('wrapText', () => {
  it('wraps on word boundaries', () => {
    expect(wrapText('hello world from eduvelto', 10)).toEqual(['hello', 'world from', 'eduvelto']);
  });
  it('keeps explicit newlines as separate lines', () => {
    expect(wrapText('line one\nline two', 20)).toEqual(['line one', 'line two']);
  });
  it('hard-breaks a word longer than the line', () => {
    expect(wrapText('abcdefghij', 4)).toEqual(['abcd', 'efgh', 'ij']);
  });
  it('handles Bangla text', () => {
    const lines = wrapText('আমি বাংলায় লিখছি', 5);
    expect(lines.join('')).toContain('আমি');
    expect(lines.every((l) => l.length <= 5)).toBe(true);
  });
  it('throws for a non-positive limit', () => {
    expect(() => wrapText('x', 0)).toThrow(/above 0/);
  });
});

describe('handwriting layout math', () => {
  it('counts lines and height', () => {
    expect(countWrappedLines('hello world', 5)).toBe(2);
    expect(handwritingHeightPx(2, 32, 1.6)).toBe(Math.round(2 * 32 * 1.6 + 80));
    const layout = computeHandwritingLayout('hello world', 5, 32, 1.6);
    expect(layout.lines).toEqual(['hello', 'world']);
    expect(layout.lineCount).toBe(2);
  });
  it('charsPerLineForWidth shrinks with bigger fonts', () => {
    expect(charsPerLineForWidth(800, 32)).toBeGreaterThan(charsPerLineForWidth(800, 64));
    expect(charsPerLineForWidth(800, 32)).toBeGreaterThanOrEqual(10);
  });
});
