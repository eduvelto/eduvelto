// Round Corners — unit tests (Images batch, 6 Dec 2026).
import { describe, it, expect } from 'vitest';
import {
  applyRoundedCorners, radiusPxFor, roundedMime, roundedOutputName, validateRoundedFormat,
} from '../../tools/imageRoundCorners';

/** 20x10 opaque white image, alpha channel readable at (x, y). */
function image(w: number, h: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i += 1) {
    data[i * 4] = 255;
    data[i * 4 + 1] = 255;
    data[i * 4 + 2] = 255;
    data[i * 4 + 3] = 255;
  }
  return data;
}

function alpha(data: Uint8ClampedArray, w: number, x: number, y: number): number {
  return data[(y * w + x) * 4 + 3];
}

describe('radiusPxFor', () => {
  it('percent is measured on the shorter side; 50% makes a circle', () => {
    expect(radiusPxFor(50, 'percent', 100, 100)).toBe(50);
    expect(radiusPxFor(20, 'percent', 200, 100)).toBe(20);
    expect(radiusPxFor(10, 'percent', 33, 100)).toBe(3);
  });

  it('pixels clamp to half the shorter side', () => {
    expect(radiusPxFor(500, 'px', 100, 60)).toBe(30);
    expect(radiusPxFor(0, 'px', 100, 60)).toBe(0);
  });

  it('rejects bad radius / size / unit', () => {
    expect(() => radiusPxFor(51, 'percent', 100, 100)).toThrow(/50 or less/);
    expect(() => radiusPxFor(-1, 'px', 100, 100)).toThrow(/0 or more/);
    expect(() => radiusPxFor(10, 'px', 0, 100)).toThrow(/above 0/);
    expect(() => radiusPxFor(10, 'cm' as never, 100, 100)).toThrow(/unit/);
  });
});

describe('applyRoundedCorners', () => {
  it('radius 0 changes nothing', () => {
    const data = image(20, 10);
    applyRoundedCorners(data, 20, 10, 0);
    expect(alpha(data, 20, 0, 0)).toBe(255);
    expect(alpha(data, 20, 19, 9)).toBe(255);
  });

  it('corner pixels become transparent, centre pixels stay opaque', () => {
    const data = image(20, 12);
    applyRoundedCorners(data, 20, 12, 5);
    expect(alpha(data, 20, 0, 0)).toBe(0);
    expect(alpha(data, 20, 19, 0)).toBe(0);
    expect(alpha(data, 20, 0, 11)).toBe(0);
    expect(alpha(data, 20, 19, 11)).toBe(0);
    expect(alpha(data, 20, 10, 6)).toBe(255);
    expect(alpha(data, 20, 5, 0)).toBe(255);
    expect(alpha(data, 20, 0, 6)).toBe(255);
  });

  it('edge pixels are partly transparent (anti-aliased, not jagged)', () => {
    const data = image(20, 10);
    applyRoundedCorners(data, 20, 10, 5);
    // (4,0): just inside the corner arc — mostly kept.
    const edge = alpha(data, 20, 4, 0);
    expect(edge).toBeGreaterThan(200);
    expect(edge).toBeLessThanOrEqual(255);
    // (1,0): deep in the corner — fully gone.
    expect(alpha(data, 20, 1, 0)).toBe(0);
  });

  it('50% on a square leaves a circle: side midpoints stay, corners go', () => {
    const data = image(21, 21);
    applyRoundedCorners(data, 21, 21, 10);
    expect(alpha(data, 21, 10, 0)).toBe(255);
    expect(alpha(data, 21, 0, 10)).toBe(255);
    expect(alpha(data, 21, 0, 0)).toBe(0);
    expect(alpha(data, 21, 10, 10)).toBe(255);
  });

  it('scales existing alpha instead of overwriting it', () => {
    const data = image(20, 10);
    data[(0 * 20 + 0) * 4 + 3] = 128; // corner pixel, half transparent already
    data[(5 * 20 + 5) * 4 + 3] = 128; // centre pixel
    applyRoundedCorners(data, 20, 10, 5);
    expect(alpha(data, 20, 0, 0)).toBe(0);
    expect(alpha(data, 20, 5, 5)).toBe(128);
  });

  it('rejects mismatched pixel data', () => {
    expect(() => applyRoundedCorners(new Uint8ClampedArray(10), 20, 10, 5)).toThrow(/match/);
  });
});

describe('naming', () => {
  it('names the rounded copy; JPG is refused', () => {
    expect(roundedOutputName('photo.jpg', 'png')).toBe('photo-rounded.png');
    expect(roundedOutputName('a/b/icon.webp', 'webp')).toBe('icon-rounded.webp');
    expect(() => roundedOutputName('a.png', 'jpeg' as never)).toThrow(/PNG or WebP/);
    expect(roundedMime('webp')).toBe('image/webp');
    expect(() => validateRoundedFormat('jpg')).toThrow();
  });
});
