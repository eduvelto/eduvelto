// Eduvelto — Resize Signature pure logic (pi7 image-tools build, 5 Dec 2026).
//
// Preset table + mm/DPI → pixel dimensions via the shared unitToPx helper.
// 6cm×2cm @300dpi = 709×236px; 50mm×20mm @300dpi = 591×236px (rounded).

import { unitToPx } from './imageCanvas';

export type SignaturePresetName = 'sixCmTwoCm' | 'fiftyMmTwentyMm' | 'teletalk300x80';

export const SIGNATURE_PRESETS: Record<
  SignaturePresetName,
  { widthMm: number; heightMm: number; dpi: number; widthPx: number; heightPx: number }
> = {
  sixCmTwoCm: { widthMm: 60, heightMm: 20, dpi: 300, widthPx: 709, heightPx: 236 },
  fiftyMmTwentyMm: { widthMm: 50, heightMm: 20, dpi: 300, widthPx: 591, heightPx: 236 },
  teletalk300x80: { widthMm: 25.4, heightMm: 6.77, dpi: 300, widthPx: 300, heightPx: 80 },
};

export function getSignaturePresetDims(name: SignaturePresetName): { width: number; height: number } {
  const preset = SIGNATURE_PRESETS[name];
  if (!preset) throw new Error(`Unknown signature preset: ${String(name)}`);
  return { width: preset.widthPx, height: preset.heightPx };
}

/** Pixel size for a custom signature size in mm at the given DPI. Pure. */
export function signatureDimsFromMm(widthMm: number, heightMm: number, dpi: number): { width: number; height: number } {
  return { width: unitToPx(widthMm, 'mm', dpi), height: unitToPx(heightMm, 'mm', dpi) };
}

/**
 * Fit-or-stretch dimensions for a source image into a target box. Pure.
 * keepAspect=true fits inside the box (no stretch); false gives the exact box.
 */
export function computeSignatureDims(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
  keepAspect: boolean,
): { width: number; height: number } {
  if (!Number.isFinite(sourceWidth) || sourceWidth <= 0 || !Number.isFinite(sourceHeight) || sourceHeight <= 0) {
    throw new Error('Source dimensions must be above 0');
  }
  if (!Number.isFinite(targetWidth) || targetWidth <= 0 || !Number.isFinite(targetHeight) || targetHeight <= 0) {
    throw new Error('Target dimensions must be above 0');
  }
  if (!keepAspect) return { width: Math.round(targetWidth), height: Math.round(targetHeight) };
  const scale = Math.min(targetWidth / sourceWidth, targetHeight / sourceHeight);
  return { width: Math.round(sourceWidth * scale), height: Math.round(sourceHeight * scale) };
}
