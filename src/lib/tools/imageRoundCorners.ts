// Eduvelto — Round Corners tool logic (6 Dec 2026, Images batch).
//
// Rounded / pill corners on a transparent PNG or WebP: pixels
// outside the rounded rectangle become transparent, and edge pixels
// are partly transparent according to how much of each pixel the
// curve covers, so the edge looks smooth, not jagged. Pure pixel
// math — no DOM — so it is unit-testable in Node; the page draws the
// image to a canvas, runs applyRoundedCorners on the ImageData, and
// encodes the result.

export type RadiusUnit = 'percent' | 'px';

export type RoundedFormat = 'png' | 'webp';

export const ROUND_MAX_MB = 10;

/**
 * Corner radius in pixels. Percent is measured against the shorter
 * side, so a batch of different sizes gets the same look; 50% on a
 * square makes a circle, on a wide image a pill. Clamped to half the
 * shorter side — a radius can never exceed that.
 */
export function radiusPxFor(radius: number, unit: RadiusUnit, width: number, height: number): number {
  if (!Number.isFinite(radius) || radius < 0) throw new Error('Radius must be 0 or more');
  if (!Number.isFinite(width) || width < 1 || !Number.isFinite(height) || height < 1) {
    throw new Error('Image size must be above 0');
  }
  const max = Math.floor(Math.min(width, height) / 2);
  if (unit === 'percent') {
    if (radius > 50) throw new Error('Percent radius must be 50 or less');
    return Math.min(max, Math.round((radius / 100) * Math.min(width, height)));
  }
  if (unit === 'px') return Math.min(max, Math.round(radius));
  throw new Error('Unknown radius unit');
}

/**
 * Zero the alpha of pixels outside a rounded rectangle, with a
 * one-pixel anti-aliased edge. `data` is RGBA, row-major, length
 * width * height * 4; modified in place. Pixel centres are at
 * (x + 0.5, y + 0.5); a corner pixel is fully kept when its centre
 * is at least half a pixel inside the corner circle, fully dropped
 * when at least half a pixel outside, and linearly blended between.
 */
export function applyRoundedCorners(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  radiusPx: number,
): void {
  if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
    throw new Error('Image size must be whole pixels above 0');
  }
  if (!Number.isFinite(radiusPx) || radiusPx < 0) throw new Error('Radius must be 0 or more');
  if (data.length !== width * height * 4) throw new Error('Pixel data does not match the image size');
  const r = Math.max(0, Math.min(Math.round(radiusPx), Math.floor(Math.min(width, height) / 2)));
  if (r === 0) return;
  // Corner circle centres, in continuous coordinates where pixel
  // (x, y) has its centre at (x + 0.5, y + 0.5).
  const cx = [r, width - r];
  const cy = [r, height - r];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let cover = 1;
      const inLeft = x < r;
      const inRight = x >= width - r;
      const inTop = y < r;
      const inBottom = y >= height - r;
      if ((inLeft || inRight) && (inTop || inBottom)) {
        const centreX = inLeft ? cx[0] : cx[1];
        const centreY = inTop ? cy[0] : cy[1];
        const dx = x + 0.5 - centreX;
        const dy = y + 0.5 - centreY;
        const d = Math.sqrt(dx * dx + dy * dy);
        // Full cover inside r - 0.5, none outside r + 0.5.
        cover = Math.min(1, Math.max(0, r + 0.5 - d));
      }
      if (cover < 1) {
        const i = (y * width + x) * 4;
        data[i + 3] = Math.round(data[i + 3] * cover);
      }
    }
  }
}

export function validateRoundedFormat(format: string): asserts format is RoundedFormat {
  if (format !== 'png' && format !== 'webp') {
    throw new Error('Rounded corners need PNG or WebP — JPG cannot store transparency');
  }
}

/** "photo.jpg" -> "photo-rounded.png". */
export function roundedOutputName(fileName: string, format: RoundedFormat): string {
  validateRoundedFormat(format);
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  const stem = base.replace(/\.[^.]*$/, '').replace(/^\.+$/, '') || 'image';
  return `${stem.replace(/[\\/:*?"<>|]/g, '_')}-rounded.${format}`;
}

export function roundedMime(format: RoundedFormat): string {
  return format === 'png' ? 'image/png' : 'image/webp';
}

// ---------------------------------------------------------------------------
// Shared sample image for the Images batch (browser-only).
// ---------------------------------------------------------------------------

/**
 * Draw a colourful 320x200 sample picture (gradient sky, sun, hills,
 * and a label) and return it as a PNG File, for the "Try with a
 * sample" button on the canvas image tools. Browser-only.
 */
export async function makeSampleImageFile(): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not make a canvas in this browser');
  const sky = ctx.createLinearGradient(0, 0, 0, 200);
  sky.addColorStop(0, '#0a3d2c');
  sky.addColorStop(0.6, '#d9a441');
  sky.addColorStop(1, '#f4f1e9');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 320, 200);
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.arc(250, 55, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a3d2c';
  ctx.beginPath();
  ctx.moveTo(0, 200);
  ctx.lineTo(110, 110);
  ctx.lineTo(220, 200);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('Eduvelto', 24, 60);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not make the sample image');
  return new File([blob], 'sample.png', { type: 'image/png' });
}
