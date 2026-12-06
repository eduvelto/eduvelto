// Eduvelto — Color Blindness Simulator engine tests (Design batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { simulatePixel, simulatePixels, BLINDNESS_TYPES, type BlindnessType } from '../../tools/colorBlindness';

describe('simulatePixel', () => {
  it('leaves white and black unchanged for every type', () => {
    for (const type of BLINDNESS_TYPES) {
      expect(simulatePixel(255, 255, 255, type)).toEqual([255, 255, 255]);
      expect(simulatePixel(0, 0, 0, type)).toEqual([0, 0, 0]);
    }
  });

  it('turns colours grey under achromatopsia', () => {
    const [r, g, b] = simulatePixel(255, 0, 0, 'achromatopsia');
    expect(r).toBe(g);
    expect(g).toBe(b);
    expect(r).toBeGreaterThan(100);
    expect(r).toBeLessThan(160);
    const [r2, g2] = simulatePixel(0, 0, 255, 'achromatopsia');
    expect(r2).toBe(g2);
    expect(r2).toBeLessThan(100);
  });

  it('shifts red under protanopia and deuteranopia', () => {
    for (const type of ['protanopia', 'deuteranopia'] as BlindnessType[]) {
      const [r, g, b] = simulatePixel(255, 0, 0, type);
      expect(r).toBeLessThan(255);
      expect(g).toBeGreaterThan(0);
      expect(b).toBe(0);
    }
  });

  it('shifts blue under tritanopia', () => {
    const [, g, b] = simulatePixel(0, 0, 255, 'tritanopia');
    expect(b).toBeLessThan(255);
    expect(g).toBeGreaterThan(0);
  });
});

describe('simulatePixels', () => {
  it('simulates a whole RGBA image and keeps the alpha channel', () => {
    const data = new Uint8ClampedArray([255, 0, 0, 128, 0, 255, 0, 255]);
    const out = simulatePixels(data, 'achromatopsia');
    expect(out.length).toBe(8);
    expect(out[3]).toBe(128);
    expect(out[7]).toBe(255);
    expect(out[0]).toBe(out[1]);
    expect(out[1]).toBe(out[2]);
    expect(out[4]).toBe(out[5]);
  });

  it('rejects data whose length is not a multiple of 4', () => {
    expect(() => simulatePixels([255, 0, 0], 'protanopia')).toThrow();
  });
});
