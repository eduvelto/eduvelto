/**
 * Image watermark geometry — pure helpers for the watermark maker
 * (depth-4, 17 Dec 2026). The canvas drawing stays in the tool
 * component; the sizing/anchoring maths lives here so it is unit
 * testable and shared by the preview and the full-size export
 * (they previously duplicated the drawing code and could drift).
 */

export type WatermarkPosition =
  | 'center'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

/**
 * Font size for the watermark text. Base size is canvasWidth/14
 * scaled by the user's size choice (0.5–2), but never so large
 * that the text runs off the sides: it shrinks to fit within
 * 92% of the canvas width. `textWidthAt100` is the measured text
 * width at a 100px font (canvas measureText in the component).
 * Pure. Hand-check: canvas 1400, scale 1, text 700px at 100px
 * font -> base 100, fit limit 1288/7 = 184 -> 100. Same canvas,
 * text 2000px at 100px -> fit 1288/20 = 64.4 -> 64.
 */
export function watermarkFontSize(
  canvasWidth: number,
  sizeScale: number,
  textWidthAt100: number,
): number {
  if (!Number.isFinite(canvasWidth) || canvasWidth <= 0) {
    throw new Error(`Canvas width must be a positive number, got ${canvasWidth}`);
  }
  if (!Number.isFinite(sizeScale) || sizeScale < 0.5 || sizeScale > 2) {
    throw new Error(`Watermark size scale must be between 0.5 and 2, got ${sizeScale}`);
  }
  if (!Number.isFinite(textWidthAt100) || textWidthAt100 <= 0) {
    throw new Error(`Measured text width must be a positive number, got ${textWidthAt100}`);
  }
  const base = Math.max(18, Math.round((canvasWidth / 14) * sizeScale));
  const fit = Math.floor((canvasWidth * 0.92) / (textWidthAt100 / 100));
  return Math.max(10, Math.min(base, fit));
}

/**
 * Top-left anchor (x, y baseline) for a corner watermark. The
 * centre position is drawn rotated around the canvas centre by
 * the component, so it is not handled here. Pure.
 */
export function watermarkAnchor(
  position: Exclude<WatermarkPosition, 'center'>,
  canvasWidth: number,
  canvasHeight: number,
  textWidth: number,
  fontSize: number,
  pad: number,
): { x: number; y: number } {
  const right = Math.max(pad, canvasWidth - textWidth - pad);
  switch (position) {
    case 'top-left':
      return { x: pad, y: pad + fontSize };
    case 'top-right':
      return { x: right, y: pad + fontSize };
    case 'bottom-left':
      return { x: pad, y: canvasHeight - pad };
    case 'bottom-right':
      return { x: right, y: canvasHeight - pad };
  }
}
