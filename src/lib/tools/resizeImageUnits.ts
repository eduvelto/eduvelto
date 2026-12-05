// Eduvelto — Resize Image by Units pure logic (pi7 image-tools build, 5 Dec 2026).
//
// Width/height in px/cm/mm/inch + DPI → pixel dimensions, via the shared
// unitToPx helper, plus the preset table (3.5×4.5cm, 2×2in, 3×4in, 4×6in,
// A4 21×29.7cm).

import { unitToPx, type LengthUnit } from './imageCanvas';

export type ResizeUnitsPresetName = 'photo35x45cm' | 'photo2x2in' | 'photo3x4in' | 'photo4x6in' | 'a4';

export const RESIZE_UNITS_PRESETS: Record<
  ResizeUnitsPresetName,
  { width: number; height: number; unit: LengthUnit; dpi: number }
> = {
  photo35x45cm: { width: 3.5, height: 4.5, unit: 'cm', dpi: 300 },
  photo2x2in: { width: 2, height: 2, unit: 'in', dpi: 300 },
  photo3x4in: { width: 3, height: 4, unit: 'in', dpi: 300 },
  photo4x6in: { width: 4, height: 6, unit: 'in', dpi: 300 },
  a4: { width: 21, height: 29.7, unit: 'cm', dpi: 300 },
};

/** Pixel dimensions for width/height given in `unit` at `dpi`. Pure. */
export function computeUnitsDimensions(
  width: number,
  height: number,
  unit: LengthUnit,
  dpi: number,
): { width: number; height: number } {
  return { width: unitToPx(width, unit, dpi), height: unitToPx(height, unit, dpi) };
}

/** Pixel dimensions for a named preset. Pure. */
export function getUnitsPresetDims(name: ResizeUnitsPresetName): { width: number; height: number } {
  const preset = RESIZE_UNITS_PRESETS[name];
  if (!preset) throw new Error(`Unknown preset: ${String(name)}`);
  return computeUnitsDimensions(preset.width, preset.height, preset.unit, preset.dpi);
}
