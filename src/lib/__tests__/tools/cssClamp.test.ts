// Eduvelto — CSS Clamp Generator engine tests (Design batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { buildClamp, clampSizeAt } from '../../tools/cssClamp';

describe('buildClamp', () => {
  it('builds the classic 16px@320 to 32px@1280 fluid size', () => {
    const result = buildClamp({ minPx: 16, maxPx: 32, minVw: 320, maxVw: 1280 });
    expect(result.value).toBe('clamp(1rem, 0.6667rem + 1.6667vw, 2rem)');
    expect(result.css).toBe('font-size: clamp(1rem, 0.6667rem + 1.6667vw, 2rem);');
    expect(result.midWidthPx).toBe(800);
    expect(result.midSizePx).toBe(24);
  });

  it('resolves to the smallest size below the range and the largest above it', () => {
    expect(clampSizeAt(200, 16, 32, 320, 1280)).toBe(16);
    expect(clampSizeAt(2000, 16, 32, 320, 1280)).toBe(32);
    expect(clampSizeAt(800, 16, 32, 320, 1280)).toBe(24);
  });

  it('allows a decreasing clamp when the largest size is smaller', () => {
    const result = buildClamp({ minPx: 32, maxPx: 16, minVw: 320, maxVw: 1280 });
    expect(result.slopeVw).toBeLessThan(0);
    // Bounds stay low..high: clamp(2rem, …, 1rem) is a constant 2rem in CSS.
    expect(result.value).toBe('clamp(1rem, 2.3333rem - 1.6667vw, 2rem)');
  });

  it('uses a custom root size and property', () => {
    const result = buildClamp({ minPx: 16, maxPx: 32, minVw: 320, maxVw: 1280, rootPx: 10, property: 'padding' });
    expect(result.css).toBe('padding: clamp(1.6rem, 1.0667rem + 1.6667vw, 3.2rem);');
  });

  it('throws on bad sizes or widths', () => {
    expect(() => buildClamp({ minPx: 0, maxPx: 32, minVw: 320, maxVw: 1280 })).toThrow();
    expect(() => buildClamp({ minPx: 16, maxPx: 32, minVw: 1280, maxVw: 320 })).toThrow();
    expect(() => buildClamp({ minPx: 16, maxPx: 32, minVw: 320, maxVw: 320 })).toThrow();
  });
});

describe('depth13 css clamp property names', () => {
  it('accepts vendor-prefixed and custom properties', () => {
    expect(
      buildClamp({ minPx: 16, maxPx: 24, minVw: 320, maxVw: 1200, property: '-webkit-thing' }).css,
    ).toContain('-webkit-thing: clamp(');
    expect(
      buildClamp({ minPx: 16, maxPx: 24, minVw: 320, maxVw: 1200, property: '--my-size' }).css,
    ).toContain('--my-size: clamp(');
  });
});
