// Eduvelto — Box Shadow Generator engine tests (Design batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { buildBoxShadow, boxShadowCss, hexToRgba, formatPx } from '../../tools/boxShadow';

describe('hexToRgba', () => {
  it('combines colour and opacity', () => {
    expect(hexToRgba('#000000', 0.25)).toBe('rgba(0, 0, 0, 0.25)');
    expect(hexToRgba('#ff0000', 1)).toBe('rgba(255, 0, 0, 1)');
    expect(hexToRgba('#fff', 0.5)).toBe('rgba(255, 255, 255, 0.5)');
  });

  it('clamps opacity to 0..1 and throws on a bad colour', () => {
    expect(hexToRgba('#000000', 2)).toBe('rgba(0, 0, 0, 1)');
    expect(hexToRgba('#000000', -1)).toBe('rgba(0, 0, 0, 0)');
    expect(() => hexToRgba('red', 0.5)).toThrow();
  });
});

describe('buildBoxShadow', () => {
  it('builds an outside shadow', () => {
    expect(buildBoxShadow({ offsetX: 10, offsetY: 10, blur: 20, spread: 0, color: '#000000', opacity: 0.25, inset: false }))
      .toBe('10px 10px 20px 0px rgba(0, 0, 0, 0.25)');
  });

  it('prefixes inset shadows and keeps negative offsets and spread', () => {
    expect(buildBoxShadow({ offsetX: -4, offsetY: 2, blur: 8, spread: -2, color: '#0a3d2c', opacity: 0.15, inset: true }))
      .toBe('inset -4px 2px 8px -2px rgba(10, 61, 44, 0.15)');
  });

  it('never writes a negative blur', () => {
    expect(buildBoxShadow({ offsetX: 0, offsetY: 0, blur: -5, spread: 0, color: '#000000', opacity: 0.5, inset: false }))
      .toContain('0px rgba(0, 0, 0, 0.5)');
  });

  it('writes the full CSS line', () => {
    expect(boxShadowCss({ offsetX: 0, offsetY: 4, blur: 12, spread: 0, color: '#000000', opacity: 0.2, inset: false }))
      .toBe('box-shadow: 0px 4px 12px 0px rgba(0, 0, 0, 0.2);');
  });
});

describe('formatPx', () => {
  it('drops trailing zeros', () => {
    expect(formatPx(2.5)).toBe('2.5');
    expect(formatPx(2)).toBe('2');
    expect(formatPx(2.55)).toBe('2.55');
  });
});
