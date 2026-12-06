// Eduvelto — Color Shades Generator engine tests (Design batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { generateShades, shadesToCss, hexToOklch, oklchToHex, parseHexColor, hexLuminance, SHADE_STEPS } from '../../tools/colorShades';

describe('parseHexColor', () => {
  it('parses 6-digit and 3-digit hex', () => {
    expect(parseHexColor('#2563eb')).toEqual({ r: 37, g: 99, b: 235 });
    expect(parseHexColor('#f00')).toEqual({ r: 255, g: 0, b: 0 });
    expect(parseHexColor('2563eb')).toEqual({ r: 37, g: 99, b: 235 });
  });

  it('rejects bad hex', () => {
    expect(parseHexColor('red')).toBeNull();
    expect(parseHexColor('#12')).toBeNull();
    expect(parseHexColor('#gggggg')).toBeNull();
  });
});

describe('generateShades', () => {
  it('builds eleven steps and keeps the base colour exactly at 500', () => {
    const shades = generateShades('#2563eb');
    expect(shades.map((s) => s.step)).toEqual([...SHADE_STEPS]);
    expect(shades.find((s) => s.step === 500)?.hex).toBe('#2563eb');
  });

  it('keeps the base colour at a moved base step', () => {
    const shades = generateShades('#f59e0b', 200);
    expect(shades.find((s) => s.step === 200)?.hex).toBe('#f59e0b');
  });

  it('lightness falls from step 50 to step 950', () => {
    const shades = generateShades('#2563eb');
    const lum = shades.map((s) => hexLuminance(s.hex));
    for (let i = 1; i < lum.length; i++) {
      expect(lum[i]).toBeLessThanOrEqual(lum[i - 1] + 0.001);
    }
    expect(lum[0]).toBeGreaterThan(0.8);
    expect(lum[lum.length - 1]).toBeLessThan(0.05);
  });

  it('throws on an invalid colour or base step', () => {
    expect(() => generateShades('red')).toThrow();
    expect(() => generateShades('#2563eb', 550)).toThrow();
  });
});

describe('oklch round-trip', () => {
  it('converts a colour to OKLCH and back within a couple of units', () => {
    for (const hex of ['#ff0000', '#00c853', '#2563eb', '#f59e0b']) {
      const oklch = hexToOklch(hex)!;
      const back = parseHexColor(oklchToHex(oklch.l, oklch.c, oklch.h))!;
      const orig = parseHexColor(hex)!;
      expect(Math.abs(back.r - orig.r)).toBeLessThanOrEqual(2);
      expect(Math.abs(back.g - orig.g)).toBeLessThanOrEqual(2);
      expect(Math.abs(back.b - orig.b)).toBeLessThanOrEqual(2);
    }
  });
});

describe('shadesToCss', () => {
  it('writes a :root block with all eleven variables', () => {
    const css = shadesToCss('brand', generateShades('#2563eb'));
    expect(css).toContain(':root {');
    expect(css).toContain('--brand-50:');
    expect(css).toContain('--brand-500: #2563eb;');
    expect(css).toContain('--brand-950:');
  });

  it('falls back to "color" for an empty name', () => {
    const css = shadesToCss('', generateShades('#2563eb'));
    expect(css).toContain('--color-500:');
  });
});
