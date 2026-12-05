// Eduvelto — Scan to PDF engine (PDF batch 4, 6 Dec 2026).
//
// Camera captures and dropped photos become PDF pages. Assembly reuses
// buildImagesPdf() from textPdf.ts (image-to-pdf's engine: page size,
// fit and margin options) — nothing is duplicated. This file holds only
// what scan-to-pdf adds: the 2400 px capture cap, the per-page cleanup
// pixel passes (greyscale + auto-contrast), and the browser-only
// re-encode of a page through a canvas.
//
// Honest scope (per spec §2.8): NO perspective/straightening correction
// (that is the excluded document-scanner's job) and output pages are
// pictures, so text is not searchable. 100% in-browser; nothing is
// uploaded.

import type { ImageDataLike } from './pdfRender';
import { applyGrayscale } from './pdfRender';
import type { PdfImageInput } from './textPdf';

/** Longest edge of a capture, in pixels (PrintxPDF limit; ~200 DPI on A4). */
export const SCAN_MAX_EDGE = 2400;

/**
 * Shrink dimensions so the longest edge is at most `maxEdge`, keeping
 * aspect ratio; never upscales. Pure.
 */
export function capCaptureSize(
  width: number,
  height: number,
  maxEdge: number = SCAN_MAX_EDGE,
): { width: number; height: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error(`capCaptureSize needs positive dimensions, got ${width}x${height}`);
  }
  if (!Number.isFinite(maxEdge) || maxEdge <= 0) {
    throw new Error(`maxEdge must be positive, got ${maxEdge}`);
  }
  const longest = Math.max(width, height);
  if (longest <= maxEdge) return { width: Math.round(width), height: Math.round(height) };
  const scale = maxEdge / longest;
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/**
 * BT.601 luminance of one pixel (same weights as pdfRender's
 * grayscaleValue). Pure.
 */
export function scanLuminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * The 1st and 99th percentile luminance values of the image: the
 * darkest 1% and lightest 1% are treated as black/white outliers, so a
 * few specks or a shadow do not set the range. Pure.
 */
export function contrastStretchLevels(imageData: ImageDataLike): { lo: number; hi: number } {
  const { data } = imageData;
  const pixels = Math.floor(data.length / 4);
  if (pixels === 0) return { lo: 0, hi: 255 };
  const histogram = new Array<number>(256).fill(0);
  for (let i = 0; i < pixels; i += 1) {
    const lum = Math.round(
      scanLuminance(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]),
    );
    histogram[Math.min(255, Math.max(0, lum))] += 1;
  }
  const lowTarget = pixels * 0.01;
  const highTarget = pixels * 0.01;
  let lo = 0;
  let seen = 0;
  for (let v = 0; v < 256; v += 1) {
    seen += histogram[v];
    if (seen >= lowTarget) {
      lo = v;
      break;
    }
  }
  let hi = 255;
  seen = 0;
  for (let v = 255; v >= 0; v -= 1) {
    seen += histogram[v];
    if (seen >= highTarget) {
      hi = v;
      break;
    }
  }
  return { lo, hi };
}

/**
 * Auto-contrast: stretch the 1st–99th percentile luminance range
 * across the full 0–255 range, in place. A nearly-flat image (range
 * under 8 levels) is left alone so noise is not blown up. Pure.
 */
export function applyAutoContrast(imageData: ImageDataLike): void {
  const { lo, hi } = contrastStretchLevels(imageData);
  if (hi - lo < 8) return;
  const { data } = imageData;
  const scale = 255 / (hi - lo);
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c += 1) {
      const v = Math.round((data[i + c] - lo) * scale);
      data[i + c] = Math.min(255, Math.max(0, v));
    }
  }
}

export interface ScanCleanupOptions {
  /** Turn the page greyscale (BT.601 luminance). */
  grayscale?: boolean;
  /** Stretch the darkest/lightest 1% across the full range. */
  autoContrast?: boolean;
}

/** Apply the chosen per-page cleanup passes, in place. Pure. */
export function applyScanCleanup(
  imageData: ImageDataLike,
  options: ScanCleanupOptions = {},
): void {
  if (options.grayscale === true) applyGrayscale(imageData);
  if (options.autoContrast === true) applyAutoContrast(imageData);
}

/**
 * Re-encode one page image through a canvas with the chosen cleanup
 * applied (and capped at SCAN_MAX_EDGE on the longest edge), returning
 * a JPEG data URL + its dimensions for buildImagesPdf(). Browser-only.
 */
export async function processScanImage(
  dataUrl: string,
  cleanup: ScanCleanupOptions = {},
): Promise<PdfImageInput> {
  if (typeof document === 'undefined') {
    throw new Error('processScanImage needs a browser');
  }
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Could not read the image'));
    img.src = dataUrl;
  });
  const size = capCaptureSize(img.naturalWidth, img.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not create a canvas for the scan page');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size.width, size.height);
  ctx.drawImage(img, 0, 0, size.width, size.height);
  if (cleanup.grayscale === true || cleanup.autoContrast === true) {
    const imageData = ctx.getImageData(0, 0, size.width, size.height) as unknown as ImageDataLike;
    applyScanCleanup(imageData, cleanup);
    ctx.putImageData(imageData as unknown as ImageData, 0, 0);
  }
  return {
    dataUrl: canvas.toDataURL('image/jpeg', 0.92),
    width: size.width,
    height: size.height,
  };
}
