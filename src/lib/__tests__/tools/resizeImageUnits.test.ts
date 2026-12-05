import { describe, it, expect } from 'vitest';
import { computeUnitsDimensions, getUnitsPresetDims, RESIZE_UNITS_PRESETS } from '../../tools/resizeImageUnits';

describe('computeUnitsDimensions', () => {
  it('converts cm/mm/inch at DPI', () => {
    expect(computeUnitsDimensions(3.5, 4.5, 'cm', 300)).toEqual({ width: 413, height: 531 });
    expect(computeUnitsDimensions(2, 2, 'in', 300)).toEqual({ width: 600, height: 600 });
    expect(computeUnitsDimensions(50, 20, 'mm', 300)).toEqual({ width: 591, height: 236 });
    expect(computeUnitsDimensions(300, 80, 'px', 300)).toEqual({ width: 300, height: 80 });
  });
});

describe('resize-units presets', () => {
  it('2x2 inch @300dpi is 600x600 and A4 @300dpi is 2480x3508', () => {
    expect(getUnitsPresetDims('photo2x2in')).toEqual({ width: 600, height: 600 });
    expect(getUnitsPresetDims('a4')).toEqual({ width: 2480, height: 3508 });
    expect(getUnitsPresetDims('photo35x45cm')).toEqual({ width: 413, height: 531 });
    expect(RESIZE_UNITS_PRESETS.photo4x6in).toEqual({ width: 4, height: 6, unit: 'in', dpi: 300 });
  });
  it('rejects unknown presets', () => {
    // @ts-expect-error testing an invalid preset name
    expect(() => getUnitsPresetDims('nope')).toThrow(/Unknown preset/);
  });
});
