// Image watermark geometry — unit tests (depth-4, 17 Dec 2026).
import { describe, it, expect } from 'vitest';
import { watermarkAnchor, watermarkFontSize } from '../../tools/imageWatermark';

describe('watermarkFontSize', () => {
  it('base size is canvasWidth/14 at scale 1 when the text fits', () => {
    // 1400/14 = 100; text 700px at 100px font fits in 92% of 1400.
    expect(watermarkFontSize(1400, 1, 700)).toBe(100);
  });

  it('size scale grows and shrinks the base size', () => {
    expect(watermarkFontSize(1400, 2, 700)).toBe(184); // fit limit 1288/7
    expect(watermarkFontSize(1400, 0.5, 700)).toBe(50);
  });

  it('long text shrinks to fit instead of running off the sides', () => {
    // Text 2000px at 100px font: fit = floor(1288 / 20) = 64.
    expect(watermarkFontSize(1400, 1, 2000)).toBe(64);
    // At that size the text is 2000 * 64/100 = 1280 <= 1288 (92%).
    expect(2000 * (64 / 100)).toBeLessThanOrEqual(1400 * 0.92);
  });

  it('rejects bad inputs', () => {
    expect(() => watermarkFontSize(0, 1, 700)).toThrow(/positive/);
    expect(() => watermarkFontSize(1400, 3, 700)).toThrow(/between 0.5 and 2/);
    expect(() => watermarkFontSize(1400, 1, 0)).toThrow(/positive/);
  });
});

describe('watermarkAnchor', () => {
  it('anchors each corner inside the padding', () => {
    // canvas 1000x800, text 300 wide, font 60, pad 25.
    expect(watermarkAnchor('bottom-right', 1000, 800, 300, 60, 25)).toEqual({ x: 675, y: 775 });
    expect(watermarkAnchor('bottom-left', 1000, 800, 300, 60, 25)).toEqual({ x: 25, y: 775 });
    expect(watermarkAnchor('top-left', 1000, 800, 300, 60, 25)).toEqual({ x: 25, y: 85 });
    expect(watermarkAnchor('top-right', 1000, 800, 300, 60, 25)).toEqual({ x: 675, y: 85 });
  });

  it('never anchors left of the padding for very wide text', () => {
    expect(watermarkAnchor('bottom-right', 400, 300, 390, 40, 12).x).toBe(12);
  });
});
