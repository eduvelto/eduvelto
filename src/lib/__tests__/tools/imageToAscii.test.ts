// Image to ASCII — unit tests (Images batch, 6 Dec 2026).
import { describe, it, expect } from 'vitest';
import {
  ASCII_CHARSETS, asciiCharFor, imageDataToAscii, pixelLuminance,
  validateAsciiCharset, validateAsciiWidth,
} from '../../tools/imageToAscii';

/** Solid-colour RGBA image (opaque unless alpha given). */
function solid(w: number, h: number, r: number, g: number, b: number, a = 255): Uint8ClampedArray {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i += 1) {
    data[i * 4] = r;
    data[i * 4 + 1] = g;
    data[i * 4 + 2] = b;
    data[i * 4 + 3] = a;
  }
  return data;
}

describe('asciiCharFor', () => {
  it('maps white to a space and black to @ in the simple ramp', () => {
    expect(asciiCharFor(255, 'simple', false)).toBe(' ');
    expect(asciiCharFor(0, 'simple', false)).toBe('@');
    expect(asciiCharFor(128, 'simple', false)).toBe('=');
  });

  it('invert flips the ramp', () => {
    expect(asciiCharFor(255, 'simple', true)).toBe('@');
    expect(asciiCharFor(0, 'simple', true)).toBe(' ');
    expect(asciiCharFor(128, 'simple', true)).toBe('+'); // ramp flips: '=' (index 4) becomes '+' (index 5)
  });

  it('clamps out-of-range luminance', () => {
    expect(asciiCharFor(999, 'simple', false)).toBe(' ');
    expect(asciiCharFor(-5, 'simple', false)).toBe('@');
  });

  it('detailed and blocks ramps run light to dark too', () => {
    expect(asciiCharFor(255, 'detailed', false)).toBe(' ');
    expect(asciiCharFor(0, 'detailed', false)).toBe('$');
    expect(asciiCharFor(255, 'blocks', false)).toBe(' ');
    expect(asciiCharFor(0, 'blocks', false)).toBe('█');
  });
});

describe('pixelLuminance', () => {
  it('uses Rec. 601 weights; transparency composites over white', () => {
    expect(pixelLuminance(255, 255, 255, 255)).toBeCloseTo(255);
    expect(pixelLuminance(0, 0, 0, 255)).toBeCloseTo(0);
    expect(pixelLuminance(0, 0, 0, 0)).toBeCloseTo(255); // fully transparent = white
    expect(pixelLuminance(255, 0, 0, 255)).toBeCloseTo(0.299 * 255, 0);
  });
});

describe('imageDataToAscii', () => {
  it('renders a black square as @ and a white square as blank', () => {
    const black = imageDataToAscii(solid(40, 40, 0, 0, 0), 40, 40, 20, 'simple', false);
    expect(black.split('\n').length).toBe(10); // rows halved: 40px / (2px per char row)
    expect(black).toMatch(/^@+$/m);
    const white = imageDataToAscii(solid(40, 40, 255, 255, 255), 40, 40, 20, 'simple', false);
    expect(white.trim()).toBe('');
  });

  it('renders a left-black / right-white split', () => {
    const data = new Uint8ClampedArray(40 * 40 * 4);
    for (let y = 0; y < 40; y += 1) {
      for (let x = 0; x < 40; x += 1) {
        const i = (y * 40 + x) * 4;
        const v = x < 20 ? 0 : 255;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
    }
    const art = imageDataToAscii(data, 40, 40, 20, 'simple', false);
    const first = art.split('\n')[0];
    expect(first.slice(0, 10)).toBe('@'.repeat(10));
    expect(first.slice(10)).toBe('');
  });

  it('trims trailing spaces and drops trailing blank rows', () => {
    const art = imageDataToAscii(solid(40, 40, 255, 255, 255), 40, 40, 20, 'simple', false);
    expect(art).toBe('');
  });

  it('rejects bad width, charset and mismatched data', () => {
    expect(() => imageDataToAscii(solid(40, 40, 0, 0, 0), 40, 40, 10, 'simple', false)).toThrow(/20–300/);
    expect(() => imageDataToAscii(solid(40, 40, 0, 0, 0), 40, 40, 301, 'simple', false)).toThrow(/20–300/);
    expect(() => imageDataToAscii(solid(40, 40, 0, 0, 0), 40, 40, 20, 'fancy' as never, false)).toThrow(/character set/);
    expect(() => imageDataToAscii(new Uint8ClampedArray(4), 40, 40, 20, 'simple', false)).toThrow(/match/);
    expect(() => validateAsciiWidth(19)).toThrow();
    expect(() => validateAsciiCharset('x')).toThrow();
    expect(ASCII_CHARSETS.simple.chars[0]).toBe(' ');
  });
});
