// Eduvelto — Border Radius Generator engine tests (Design batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { buildBorderRadius, borderRadiusCss } from '../../tools/borderRadius';

describe('buildBorderRadius', () => {
  it('collapses equal corners to one value', () => {
    expect(buildBorderRadius({ topLeft: 8, topRight: 8, bottomRight: 8, bottomLeft: 8 }, 'px')).toBe('8px');
  });

  it('collapses to two values when diagonal pairs match', () => {
    expect(buildBorderRadius({ topLeft: 8, topRight: 16, bottomRight: 8, bottomLeft: 16 }, 'px')).toBe('8px 16px');
  });

  it('collapses to three values when top-right equals bottom-left', () => {
    expect(buildBorderRadius({ topLeft: 8, topRight: 16, bottomRight: 24, bottomLeft: 16 }, 'px')).toBe('8px 16px 24px');
  });

  it('keeps four values when nothing matches', () => {
    expect(buildBorderRadius({ topLeft: 4, topRight: 8, bottomRight: 12, bottomLeft: 16 }, 'px')).toBe('4px 8px 12px 16px');
  });

  it('supports percent and rem units, and 50% makes a circle', () => {
    expect(buildBorderRadius({ topLeft: 50, topRight: 50, bottomRight: 50, bottomLeft: 50 }, '%')).toBe('50%');
    expect(buildBorderRadius({ topLeft: 1, topRight: 1, bottomRight: 1, bottomLeft: 1 }, 'rem')).toBe('1rem');
  });

  it('never writes a negative radius', () => {
    expect(buildBorderRadius({ topLeft: -4, topRight: 8, bottomRight: 8, bottomLeft: 8 }, 'px')).toBe('0px 8px 8px');
  });

  it('writes the full CSS line', () => {
    expect(borderRadiusCss({ topLeft: 8, topRight: 8, bottomRight: 8, bottomLeft: 8 }, 'px')).toBe('border-radius: 8px;');
  });
});
