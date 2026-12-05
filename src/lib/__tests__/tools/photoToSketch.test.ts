// Photo to Sketch — unit tests (Images batch, 6 Dec 2026).
import { describe, it, expect } from 'vitest';
import {
  boxBlurGray, colorDodge, sketchImageData, toGrayscale, validateSketchOptions,
} from '../../tools/photoToSketch';

/** 4x4 RGBA image filled with one grey value. */
function grey(w: number, h: number, v: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i += 1) {
    data[i * 4] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  return data;
}

describe('toGrayscale / boxBlurGray', () => {
  it('grayscale uses Rec. 601 weights', () => {
    const data = new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 255, 255]);
    const gray = toGrayscale(data, 2, 2);
    expect(gray[0]).toBeCloseTo(0.299 * 255, 0);
    expect(gray[1]).toBeCloseTo(0.587 * 255, 0);
    expect(gray[2]).toBeCloseTo(0.114 * 255, 0);
    expect(gray[3]).toBeCloseTo(255, 0);
  });

  it('box blur radius 0 is the identity; a flat image stays flat', () => {
    const flat = new Float32Array(16).fill(100);
    expect(Array.from(boxBlurGray(flat, 4, 4, 0))).toEqual(Array.from(flat));
    expect(Array.from(boxBlurGray(flat, 4, 4, 2))).toEqual(Array.from(flat));
  });

  it('box blur spreads a single bright pixel', () => {
    const src = new Float32Array(25);
    src[12] = 225; // centre of a 5x5 image
    const out = boxBlurGray(src, 5, 5, 1);
    expect(out[12]).toBeCloseTo(25, 0); // 225 / 9
    expect(out[11]).toBeCloseTo(25, 0);
    expect(out[0]).toBe(0);
  });
});

describe('colorDodge', () => {
  it('white blend stays white; black blend keeps the base', () => {
    expect(colorDodge(100, 255)).toBe(255);
    expect(colorDodge(100, 0)).toBe(100);
    expect(colorDodge(128, 128)).toBe(255); // 128*255/127 overflows, clamped to white
    expect(colorDodge(50, 200)).toBeCloseTo(50 * 255 / 55, 0);
  });
});

describe('sketchImageData', () => {
  it('a flat photo becomes white paper (no edges, no lines)', () => {
    const data = grey(8, 8, 128);
    sketchImageData(data, 8, 8, 4, 1);
    for (let i = 0; i < 64; i += 1) {
      expect(data[i * 4]).toBe(255);
      expect(data[i * 4 + 1]).toBe(255);
      expect(data[i * 4 + 2]).toBe(255);
      expect(data[i * 4 + 3]).toBe(255); // alpha kept
    }
  });

  it('a hard black/white edge stays as a dark line', () => {
    const data = new Uint8ClampedArray(8 * 8 * 4);
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        const i = (y * 8 + x) * 4;
        const v = x < 4 ? 0 : 255;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
    }
    sketchImageData(data, 8, 8, 1, 1);
    const edge = data[(4 * 8 + 3) * 4]; // just left of the edge
    const far = data[(4 * 8 + 0) * 4]; // deep in the black half
    expect(edge).toBeLessThan(far);
    expect(edge).toBeLessThan(200);
    expect(far).toBe(255); // flat black far from the edge dodges to white
  });

  it('darkness 2 is darker than darkness 1 on the same edge', () => {
    const make = (): Uint8ClampedArray => {
      const data = new Uint8ClampedArray(8 * 8 * 4);
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          const i = (y * 8 + x) * 4;
          const v = x < 4 ? 0 : 255;
          data[i] = v;
          data[i + 1] = v;
          data[i + 2] = v;
          data[i + 3] = 255;
        }
      }
      return data;
    };
    const a = make();
    const b = make();
    sketchImageData(a, 8, 8, 1, 1);
    sketchImageData(b, 8, 8, 1, 2);
    expect(b[(4 * 8 + 3) * 4]).toBeLessThanOrEqual(a[(4 * 8 + 3) * 4]);
  });

  it('rejects bad blur / darkness / data', () => {
    const data = grey(4, 4, 128);
    expect(() => sketchImageData(data, 4, 4, 0, 1)).toThrow(/softness/);
    expect(() => sketchImageData(data, 4, 4, 21, 1)).toThrow(/softness/);
    expect(() => sketchImageData(data, 4, 4, 4, 0.4)).toThrow(/darkness/);
    expect(() => sketchImageData(data, 4, 4, 4, 2.1)).toThrow(/darkness/);
    expect(() => sketchImageData(new Uint8ClampedArray(4), 4, 4, 4, 1)).toThrow(/match/);
    expect(() => validateSketchOptions(4, 1)).not.toThrow();
  });
});
