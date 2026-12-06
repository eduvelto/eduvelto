// Eduvelto — Placeholder Image Generator engine tests (Design batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { buildPlaceholderSvg, placeholderLabel, placeholderFontSize, placeholderFileName, placeholderSvgDataUrl } from '../../tools/placeholderImage';

describe('placeholderLabel', () => {
  it('defaults to the dimensions', () => {
    expect(placeholderLabel({ width: 800, height: 600, bg: '#cccccc', fg: '#333333' })).toBe('800 × 600');
    expect(placeholderLabel({ width: 800, height: 600, bg: '#cccccc', fg: '#333333', text: '  ' })).toBe('800 × 600');
  });

  it('uses your own label when given', () => {
    expect(placeholderLabel({ width: 800, height: 600, bg: '#cccccc', fg: '#333333', text: 'Hero image' })).toBe('Hero image');
  });
});

describe('placeholderFontSize', () => {
  it('starts near a tenth of the shorter side', () => {
    expect(placeholderFontSize(800, 600, '800 × 600')).toBe(60);
  });

  it('shrinks a long label to fit the width', () => {
    const small = placeholderFontSize(200, 200, 'A very long hero image label that must shrink');
    expect(small).toBeLessThan(20);
    expect(small).toBeGreaterThanOrEqual(8);
  });
});

describe('buildPlaceholderSvg', () => {
  it('builds an SVG with the size, colours and label', () => {
    const svg = buildPlaceholderSvg({ width: 800, height: 600, bg: '#0a3d2c', fg: '#ffffff', text: 'Hero image' });
    expect(svg).toContain('<svg');
    expect(svg).toContain('width="800" height="600"');
    expect(svg).toContain('fill="#0a3d2c"');
    expect(svg).toContain('fill="#ffffff"');
    expect(svg).toContain('>Hero image</text>');
  });

  it('escapes label text', () => {
    const svg = buildPlaceholderSvg({ width: 100, height: 100, bg: '#cccccc', fg: '#333333', text: 'A & B <C>' });
    expect(svg).toContain('A &amp; B &lt;C&gt;');
  });

  it('rejects sizes over 8000 or below 1', () => {
    expect(() => buildPlaceholderSvg({ width: 8001, height: 600, bg: '#cccccc', fg: '#333333' })).toThrow();
    expect(() => buildPlaceholderSvg({ width: 0, height: 600, bg: '#cccccc', fg: '#333333' })).toThrow();
    expect(() => buildPlaceholderSvg({ width: 800.5, height: 600, bg: '#cccccc', fg: '#333333' })).toThrow();
  });
});

describe('placeholderSvgDataUrl / placeholderFileName', () => {
  it('encodes the SVG as a data URL', () => {
    const url = placeholderSvgDataUrl({ width: 100, height: 100, bg: '#cccccc', fg: '#333333' });
    expect(url.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
  });

  it('names files by size and format', () => {
    expect(placeholderFileName({ width: 800, height: 600, bg: '#cccccc', fg: '#333333' }, 'png')).toBe('placeholder-800x600.png');
    expect(placeholderFileName({ width: 800, height: 600, bg: '#cccccc', fg: '#333333' }, 'svg')).toBe('placeholder-800x600.svg');
  });
});
