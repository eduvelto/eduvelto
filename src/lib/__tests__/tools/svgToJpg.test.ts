// SVG to JPG — unit tests (Images batch, 6 Dec 2026).
//
// The rasterize step needs the DOM (DOMParser + canvas), so it runs
// in the browser only; Node verifies size/quality validation, the
// aspect-ratio helper and output naming here.
import { describe, it, expect } from 'vitest';
import {
  assertSvgText, svgJpgFileName, svgJpgSizeForHeight,
  validateSvgJpgQuality, validateSvgJpgSize,
} from '../../tools/svgToJpg';

const SQUARE_SVG = '<svg width="400" height="300" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"></svg>';

describe('validateSvgJpgSize / validateSvgJpgQuality', () => {
  it('accepts 1–8192 sizes and 0.1–1 quality', () => {
    expect(() => validateSvgJpgSize(512, 512)).not.toThrow();
    expect(() => validateSvgJpgSize(1, 8192)).not.toThrow();
    expect(() => validateSvgJpgQuality(0.9)).not.toThrow();
    expect(() => validateSvgJpgQuality(0.1)).not.toThrow();
  });

  it('rejects out-of-range sizes and quality', () => {
    expect(() => validateSvgJpgSize(0, 100)).toThrow(/width/);
    expect(() => validateSvgJpgSize(8193, 100)).toThrow(/width/);
    expect(() => validateSvgJpgSize(100, 0)).toThrow(/height/);
    expect(() => validateSvgJpgSize(100.5, 100)).toThrow(/width/);
    expect(() => validateSvgJpgQuality(0.05)).toThrow(/quality/);
    expect(() => validateSvgJpgQuality(1.5)).toThrow(/quality/);
    expect(() => validateSvgJpgQuality(Number.NaN)).toThrow(/quality/);
  });
});

describe('svgJpgSizeForHeight / assertSvgText / svgJpgFileName', () => {
  it('keeps the SVG aspect ratio for a target height', () => {
    expect(svgJpgSizeForHeight(SQUARE_SVG, 150)).toBe(200); // 400x300 -> 200x150
    expect(svgJpgSizeForHeight('<svg></svg>', 150)).toBeNull();
    expect(svgJpgSizeForHeight('', 150)).toBeNull();
  });

  it('accepts real SVG text and rejects the rest', () => {
    expect(() => assertSvgText(SQUARE_SVG)).not.toThrow();
    expect(() => assertSvgText('not svg at all')).toThrow(/SVG/);
    expect(() => assertSvgText('<div>hello</div>')).toThrow(/SVG/);
  });

  it('names the JPG from the SVG name', () => {
    expect(svgJpgFileName('logo.svg')).toBe('logo.jpg');
    expect(svgJpgFileName('a/b/Logo.SVG')).toBe('Logo.jpg');
    expect(svgJpgFileName('plain')).toBe('plain.jpg');
  });
});
