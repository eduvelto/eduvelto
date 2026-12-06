// Eduvelto — Text Shadow Generator engine tests (Design batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { buildTextShadow, textShadowCss } from '../../tools/textShadow';

describe('buildTextShadow', () => {
  it('builds a drop shadow with offset, blur and rgba colour', () => {
    expect(buildTextShadow({ offsetX: 2, offsetY: 2, blur: 4, color: '#000000', opacity: 0.5 }))
      .toBe('2px 2px 4px rgba(0, 0, 0, 0.5)');
  });

  it('builds a glow with zero offsets', () => {
    expect(buildTextShadow({ offsetX: 0, offsetY: 0, blur: 12, color: '#d9a441', opacity: 0.8 }))
      .toBe('0px 0px 12px rgba(217, 164, 65, 0.8)');
  });

  it('keeps negative offsets and never writes a negative blur', () => {
    expect(buildTextShadow({ offsetX: -2, offsetY: -2, blur: -3, color: '#000000', opacity: 0.5 }))
      .toBe('-2px -2px 0px rgba(0, 0, 0, 0.5)');
  });

  it('has no spread value, unlike box-shadow', () => {
    const value = buildTextShadow({ offsetX: 2, offsetY: 2, blur: 4, color: '#000000', opacity: 0.5 });
    // Three px lengths (offset-x, offset-y, blur) then the colour — box-shadow has four.
    expect(value.split('px ')).toHaveLength(4);
    expect(value.split('px ')[3]).toMatch(/^rgba\(/);
  });

  it('writes the full CSS line', () => {
    expect(textShadowCss({ offsetX: 2, offsetY: 2, blur: 4, color: '#000000', opacity: 0.5 }))
      .toBe('text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);');
  });
});
