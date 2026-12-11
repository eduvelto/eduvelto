// Eduvelto — Doc Scanner engine (PDF batch 4, 6 Dec 2026; P11 upgrade 9 Dec 2026).
//
// Camera captures and dropped photos become PDF pages. Assembly reuses
// buildImagesPdf() from textPdf.ts (image-to-pdf's engine: page size,
// fit and margin options) — nothing is duplicated. This file holds only
// what Doc Scanner adds: the 2400 px capture cap, the per-page edit
// state (rotation, crop, erase, filters, brightness/contrast, smart-crop
// quad) and the single render pipeline (warp → crop → trim → rotate →
// erase → enhance) that turns an edit state into a finished page image.
//
// Honest scope (per spec §2.8): NO perspective/straightening correction
// (that is the excluded document-scanner's job) and output pages are
// pictures, so text is not searchable. 100% in-browser; nothing is
// uploaded.

import type { ImageDataLike } from './pdfRender';
import { applyGrayscale } from './pdfRender';
import type { PdfImageInput } from './textPdf';
import { drawScanAnnotations, resolveSignatureImages, type ScanAnnotation } from './scanAnnotate';
import type { ScanPresetId } from './scanModes';
import type { ScanOcrLanguage } from './scanOcr';
import { quadOutputSize, warpQuadToImageData, type VisionQuad } from './scanVision';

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

/** Clamp a channel value to the 0–255 range (rounded). Pure. */
function clampChannel(v: number): number {
  return Math.min(255, Math.max(0, Math.round(v)));
}

/**
 * Brightness (-100..100) and contrast (-100..100) in place.
 * Brightness adds up to ±127 levels; contrast uses the classic
 * factor formula (0 is the identity). Pure.
 */
export function applyBrightnessContrast(
  imageData: ImageDataLike,
  brightness: number,
  contrast: number,
): void {
  const { data } = imageData;
  const b = Number.isFinite(brightness) ? Math.min(100, Math.max(-100, brightness)) : 0;
  const c = Number.isFinite(contrast) ? Math.min(100, Math.max(-100, contrast)) : 0;
  if (b === 0 && c === 0) return;
  const offset = (b / 100) * 127;
  const c255 = c * 2.55;
  const factor = (259 * (c255 + 255)) / (255 * (259 - c255));
  for (let i = 0; i < data.length; i += 4) {
    for (let ch = 0; ch < 3; ch += 1) {
      data[i + ch] = clampChannel(factor * (data[i + ch] - 128) + 128 + offset);
    }
  }
}

/**
 * Magic Color: boost saturation by `amount` (0.5 = +50%) around each
 * pixel's luminance, in place. Grey pixels are untouched. Pure.
 */
export function applySaturationBoost(imageData: ImageDataLike, amount = 0.5): void {
  const { data } = imageData;
  const k = 1 + amount;
  for (let i = 0; i < data.length; i += 4) {
    const gray = scanLuminance(data[i], data[i + 1], data[i + 2]);
    for (let ch = 0; ch < 3; ch += 1) {
      data[i + ch] = clampChannel(gray + (data[i + ch] - gray) * k);
    }
  }
}

/**
 * Eco Print (Gemini f12-camScannerFilters.js, 10 Dec 2026): lighten
 * every channel (×0.92 + 24) so the page prints lighter and uses less
 * ink — the fifth filter chip on the owner's Edit-screen mockup (the
 * P11 set had Original / Auto Enhance / Magic Color / B&W / Grayscale
 * only). In place. Pure.
 */
export function applyEcoPrint(imageData: ImageDataLike): void {
  const { data } = imageData;
  for (let i = 0; i < data.length; i += 4) {
    for (let ch = 0; ch < 3; ch += 1) {
      data[i + ch] = clampChannel(data[i + ch] * 0.92 + 24);
    }
  }
}

/**
 * Otsu's threshold for the image's luminance histogram: the level
 * that best separates dark ink from light paper. Pure.
 */
export function otsuThreshold(imageData: ImageDataLike): number {
  const { data } = imageData;
  const pixels = Math.floor(data.length / 4);
  if (pixels === 0) return 128;
  const histogram = new Array<number>(256).fill(0);
  for (let i = 0; i < pixels; i += 1) {
    histogram[Math.min(255, Math.max(0, Math.round(scanLuminance(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]))))] += 1;
  }
  let sum = 0;
  for (let v = 0; v < 256; v += 1) sum += v * histogram[v];
  let sumB = 0;
  let wB = 0;
  let maxVar = -1;
  let threshold = 128;
  for (let v = 0; v < 256; v += 1) {
    wB += histogram[v];
    if (wB === 0) continue;
    const wF = pixels - wB;
    if (wF === 0) break;
    sumB += v * histogram[v];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > maxVar) {
      maxVar = between;
      threshold = v;
    }
  }
  return threshold;
}

/**
 * Black & White: every pixel becomes pure black or pure white at the
 * Otsu threshold, in place. Pure.
 */
export function applyOtsuThreshold(imageData: ImageDataLike): void {
  const t = otsuThreshold(imageData);
  const { data } = imageData;
  for (let i = 0; i < data.length; i += 4) {
    const v = scanLuminance(data[i], data[i + 1], data[i + 2]) <= t ? 0 : 255;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
  }
}

/**
 * Sharpen with the 3×3 kernel [0,-1,0; -1,5,-1; 0,-1,0], in place.
 * Flat areas are unchanged; edges get crisper. Pure.
 */
export function applySharpen(imageData: ImageDataLike): void {
  const { data, width, height } = imageData;
  const src = new Uint8ClampedArray(data);
  const at = (x: number, y: number, ch: number): number => {
    const cx = Math.min(width - 1, Math.max(0, x));
    const cy = Math.min(height - 1, Math.max(0, y));
    return src[(cy * width + cx) * 4 + ch];
  };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      for (let ch = 0; ch < 3; ch += 1) {
        const v =
          5 * at(x, y, ch) - at(x - 1, y, ch) - at(x + 1, y, ch) - at(x, y - 1, ch) - at(x, y + 1, ch);
        data[(y * width + x) * 4 + ch] = clampChannel(v);
      }
    }
  }
}

/**
 * Shadow removal: flatten uneven lighting by dividing each pixel by a
 * local paper estimate. The page is split into blocks; each block's
 * brightest luminance is its paper level, bilinearly interpolated
 * across the page. Pixels in blocks too dark to be paper (< 64) are
 * left alone. In place. Pure.
 */
export function applyShadowRemoval(imageData: ImageDataLike): void {
  const { data, width, height } = imageData;
  const cols = 12;
  const rows = 12;
  const blockW = Math.max(1, Math.ceil(width / cols));
  const blockH = Math.max(1, Math.ceil(height / rows));
  const bg = new Array<number>(cols * rows).fill(255);
  const has = new Array<boolean>(cols * rows).fill(false);
  for (let by = 0; by < rows; by += 1) {
    for (let bx = 0; bx < cols; bx += 1) {
      let brightest = 0;
      const x0 = bx * blockW;
      const y0 = by * blockH;
      const x1 = Math.min(width, x0 + blockW);
      const y1 = Math.min(height, y0 + blockH);
      if (x1 <= x0 || y1 <= y0) continue;
      for (let y = y0; y < y1; y += 1) {
        for (let x = x0; x < x1; x += 1) {
          const lum = scanLuminance(data[(y * width + x) * 4], data[(y * width + x) * 4 + 1], data[(y * width + x) * 4 + 2]);
          if (lum > brightest) brightest = lum;
        }
      }
      const idx = by * cols + bx;
      has[idx] = true;
      bg[idx] = brightest;
    }
  }
  // Blocks past the image edge hold no pixels: fill each from the
  // nearest block with pixels in the same row (else the global
  // brightest), so the bilinear paper estimate never falls to 0
  // and the <= 64 guard never skips the page edge.
  let globalBrightest = 0;
  for (let i = 0; i < bg.length; i += 1) {
    if (has[i] && bg[i] > globalBrightest) globalBrightest = bg[i];
  }
  if (globalBrightest === 0) globalBrightest = 255;
  for (let by = 0; by < rows; by += 1) {
    for (let bx = 0; bx < cols; bx += 1) {
      const idx = by * cols + bx;
      if (has[idx]) continue;
      let found: number | null = null;
      for (let d = 1; d < cols; d += 1) {
        if (bx - d >= 0 && has[by * cols + bx - d]) {
          found = bg[by * cols + bx - d];
          break;
        }
        if (bx + d < cols && has[by * cols + bx + d]) {
          found = bg[by * cols + bx + d];
          break;
        }
      }
      bg[idx] = found ?? globalBrightest;
    }
  }
  const bgAt = (x: number, y: number): number => {
    const gx = Math.min(cols - 1, Math.max(0, (x + blockW / 2) / blockW - 0.5));
    const gy = Math.min(rows - 1, Math.max(0, (y + blockH / 2) / blockH - 0.5));
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const x1 = Math.min(cols - 1, x0 + 1);
    const y1 = Math.min(rows - 1, y0 + 1);
    const fx = gx - x0;
    const fy = gy - y0;
    const top = bg[y0 * cols + x0] * (1 - fx) + bg[y0 * cols + x1] * fx;
    const bottom = bg[y1 * cols + x0] * (1 - fx) + bg[y1 * cols + x1] * fx;
    return top * (1 - fy) + bottom * fy;
  };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const b = bgAt(x, y);
      if (b <= 64) continue;
      const i = (y * width + x) * 4;
      for (let ch = 0; ch < 3; ch += 1) {
        data[i + ch] = clampChannel((data[i + ch] * 255) / b);
      }
    }
  }
}

/**
 * Bounding box of the ink on a page: pixels darker than `threshold`
 * (luminance). Returns pixel coordinates, or null for a blank page.
 * Pure. This is what the opt-in "সাদা মার্জিন ছাঁটুন" trim uses —
 * it trims empty margins, it is NOT document-edge detection.
 */
export function contentBoundingBox(
  imageData: ImageDataLike,
  threshold = 240,
): { x: number; y: number; w: number; h: number } | null {
  const { data, width, height } = imageData;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      if (scanLuminance(data[i], data[i + 1], data[i + 2]) < threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/** Clockwise rotation of a page, in 90° steps. */
export type ScanRotation = 0 | 90 | 180 | 270;

/** Snap any angle to the nearest 90° step (0/90/180/270). Pure. */
export function normalizeRotation(rotation: number): ScanRotation {
  const steps = (((Math.round(rotation / 90) % 4) + 4) % 4) as 0 | 1 | 2 | 3;
  return (steps * 90) as ScanRotation;
}

/** Dimensions of an image after a 90°-step rotation. Pure. */
export function rotatedSize(
  width: number,
  height: number,
  rotation: ScanRotation,
): { width: number; height: number } {
  return rotation === 90 || rotation === 270 ? { width: height, height: width } : { width, height };
}

/** One enhance filter for a page. */
export type ScanFilter = 'original' | 'auto' | 'magic' | 'bw' | 'grayscale' | 'eco';

/** One white-out brush stroke in the working view (cropped + rotated). */
export interface EraseStroke {
  /** Normalised (0..1) points in the working-view space. */
  points: { x: number; y: number }[];
  /** Brush diameter as a fraction of the working-view width (0.02–0.08). */
  size: number;
}

/** Non-destructive per-page edit state. The original photo is never changed. */
export interface ScanEditState {
  /** Clockwise rotation, 90° steps. */
  rotation: ScanRotation;
  filter: ScanFilter;
  /** -100..100, 0 = no change. */
  brightness: number;
  /** -100..100, 0 = no change. */
  contrast: number;
  /** Crop rectangle in the ORIGINAL image, normalised 0..1; null = whole page. */
  crop: { x: number; y: number; w: number; h: number } | null;
  /** White-out strokes, in working-view normalised coordinates. */
  erase: EraseStroke[];
  /** Opt-in: trim empty white margins (content bounding box). */
  trimWhiteMargin: boolean;
  /** Sharpen pass (3×3). */
  sharpen: boolean;
  /** Shadow-removal pass (illumination flatten). */
  shadowRemoval: boolean;
  /**
   * Smart-crop quad (v2 Phase 1): perspective warp of the document
   * outline, normalised 0..1 corners in the ORIGINAL image. Null = no
   * warp. Mutually exclusive with `crop`: setting a quad clears the
   * manual crop (the warp IS the crop).
   */
  quad: VisionQuad | null;
  /**
   * Annotations (v0.2.8 Phase 2): text / pen / highlight / rect /
   * arrow / signature, in normalised working-view coordinates. Drawn
   * in the export pipeline AFTER enhance, so they survive in the PDF
   * and in JPG/PNG exports.
   */
  annotations: ScanAnnotation[];
  /** OCR text for this page (v0.2.8 Phase 2), null = not extracted yet. */
  ocrText: string | null;
  /** Language the OCR text was recognised with. */
  ocrLang: ScanOcrLanguage | null;
  /** Scan preset that created the page (v0.2.8 Phase 2), null = none. */
  mode: ScanPresetId | null;
}

export const DEFAULT_SCAN_EDIT: ScanEditState = {
  rotation: 0,
  filter: 'original',
  brightness: 0,
  contrast: 0,
  crop: null,
  erase: [],
  trimWhiteMargin: false,
  sharpen: false,
  shadowRemoval: false,
  quad: null,
  annotations: [],
  ocrText: null,
  ocrLang: null,
  mode: null,
};

export interface ScanCleanupOptions {
  /** Turn the page greyscale (BT.601 luminance). */
  grayscale?: boolean;
  /** Stretch the darkest/lightest 1% across the full range. */
  autoContrast?: boolean;
  /** Enhance filter (replaces the two checkboxes when set). */
  filter?: ScanFilter;
  /** -100..100, 0 = no change. */
  brightness?: number;
  /** -100..100, 0 = no change. */
  contrast?: number;
  /** Sharpen pass (3×3). */
  sharpen?: boolean;
  /** Shadow-removal pass (illumination flatten). */
  shadowRemoval?: boolean;
}

/**
 * Apply the chosen per-page cleanup passes, in place, in a fixed
 * order: shadow removal → brightness/contrast → filter → sharpen.
 * The old grayscale/autoContrast booleans still work. Pure.
 */
export function applyScanCleanup(
  imageData: ImageDataLike,
  options: ScanCleanupOptions = {},
): void {
  if (options.shadowRemoval === true) applyShadowRemoval(imageData);
  if (options.brightness !== undefined || options.contrast !== undefined) {
    applyBrightnessContrast(imageData, options.brightness ?? 0, options.contrast ?? 0);
  }
  const filter = options.filter;
  if (filter === 'grayscale') applyGrayscale(imageData);
  else if (filter === 'auto') applyAutoContrast(imageData);
  else if (filter === 'magic') applySaturationBoost(imageData);
  else if (filter === 'bw') applyOtsuThreshold(imageData);
  else if (filter === 'eco') applyEcoPrint(imageData);
  if (options.grayscale === true) applyGrayscale(imageData);
  if (options.autoContrast === true) applyAutoContrast(imageData);
  if (options.sharpen === true) applySharpen(imageData);
}

/** Load an image element from a data URL. Browser-only. */
function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  const img = new Image();
  return new Promise<HTMLImageElement>((resolve, reject) => {
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read the image'));
    img.src = dataUrl;
  });
}

function makeCanvas(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not create a canvas for the scan page');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, ctx };
}

/**
 * Paint white-out strokes onto a canvas. Strokes are in working-view
 * normalised coordinates; `size` is a fraction of the canvas width.
 * Browser-only (needs a 2d context).
 */
export function applyEraseStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: EraseStroke[],
  width: number,
  height: number,
): void {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;
    const r = Math.max(1, (stroke.size * width) / 2);
    ctx.lineWidth = Math.max(2, stroke.size * width);
    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x * width, stroke.points[0].y * height);
    for (const p of stroke.points.slice(1)) {
      ctx.lineTo(p.x * width, p.y * height);
    }
    ctx.stroke();
    for (const p of stroke.points) {
      ctx.beginPath();
      ctx.arc(p.x * width, p.y * height, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * The geometric stages of the pipeline (warp → crop → trim → rotate),
 * shared by the export pass and the erase editor's working view.
 * Returns the working canvas. Browser-only.
 */
async function buildWorkingCanvas(
  dataUrl: string,
  edit: ScanEditState,
): Promise<{ canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; width: number; height: number }> {
  if (typeof document === 'undefined') {
    throw new Error('Doc Scanner needs a browser');
  }
  const img = await loadImage(dataUrl);
  const size = capCaptureSize(img.naturalWidth, img.naturalHeight);
  let stage = makeCanvas(size.width, size.height);
  let stageW = size.width;
  let stageH = size.height;
  stage.ctx.drawImage(img, 0, 0, size.width, size.height);

  // 0. Smart-crop warp (v2 Phase 1): rectify the detected document
  // outline first; the warp IS the crop, so a quad clears any manual crop.
  if (edit.quad) {
    const imageData = stage.ctx.getImageData(0, 0, stageW, stageH) as unknown as ImageDataLike;
    const outSize = quadOutputSize(edit.quad, stageW, stageH);
    const warped = warpQuadToImageData(imageData, edit.quad, outSize.width, outSize.height);
    const next = makeCanvas(outSize.width, outSize.height);
    next.ctx.putImageData(new ImageData(new Uint8ClampedArray(warped.data), outSize.width, outSize.height), 0, 0);
    stage = next;
    stageW = outSize.width;
    stageH = outSize.height;
  }

  // 1. Crop (original normalised coordinates).
  if (edit.crop) {
    const c = edit.crop;
    const sx = Math.min(1, Math.max(0, c.x)) * stageW;
    const sy = Math.min(1, Math.max(0, c.y)) * stageH;
    const sw = Math.min(stageW - sx, Math.max(1, c.w * stageW));
    const sh = Math.min(stageH - sy, Math.max(1, c.h * stageH));
    const next = makeCanvas(sw, sh);
    next.ctx.drawImage(stage.canvas, sx, sy, sw, sh, 0, 0, sw, sh);
    stage = next;
    stageW = sw;
    stageH = sh;
  }

  // 2. Opt-in white-margin trim (content bounding box, not edge detection).
  if (edit.trimWhiteMargin) {
    const imageData = stage.ctx.getImageData(0, 0, stageW, stageH) as unknown as ImageDataLike;
    const box = contentBoundingBox(imageData);
    if (box && (box.w < stageW || box.h < stageH)) {
      const next = makeCanvas(box.w, box.h);
      next.ctx.drawImage(stage.canvas, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h);
      stage = next;
      stageW = box.w;
      stageH = box.h;
    }
  }

  // 3. Rotate (clockwise, 90° steps).
  const rotation = normalizeRotation(edit.rotation);
  if (rotation !== 0) {
    const out = rotatedSize(stageW, stageH, rotation);
    const next = makeCanvas(out.width, out.height);
    next.ctx.translate(out.width / 2, out.height / 2);
    next.ctx.rotate((rotation * Math.PI) / 180);
    next.ctx.drawImage(stage.canvas, -stageW / 2, -stageH / 2);
    stage = next;
    stageW = out.width;
    stageH = out.height;
  }

  return { canvas: stage.canvas, ctx: stage.ctx, width: stageW, height: stageH };
}

/**
 * The erase editor's working view: crop → trim → rotate, without
 * erase or enhance, as a JPEG data URL + dimensions. Browser-only.
 */
export async function renderWorkingView(
  dataUrl: string,
  edit: ScanEditState,
): Promise<PdfImageInput> {
  const stage = await buildWorkingCanvas(dataUrl, edit);
  return { dataUrl: stage.canvas.toDataURL('image/jpeg', 0.92), width: stage.width, height: stage.height };
}

/**
 * The full render pipeline for one page — warp → crop → trim → rotate →
 * erase → enhance → annotate — returning the finished canvas. Browser-only.
 * processScanImage() (PDF) and the image export (scanExport.ts) share
 * this one function, so a JPG/PNG export holds exactly the pixels the
 * PDF would contain. v0.2.8 (audit Phase 1 / S1). Annotations render
 * AFTER enhance (v0.2.8 Phase 2), so they survive every export.
 */
export async function renderScanPageCanvas(
  dataUrl: string,
  edit: ScanEditState = DEFAULT_SCAN_EDIT,
): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }> {
  const stage = await buildWorkingCanvas(dataUrl, edit);

  // 4. Erase (white-out strokes, working-view coordinates).
  if (edit.erase.length > 0) {
    applyEraseStrokes(stage.ctx, edit.erase, stage.width, stage.height);
  }

  // 5. Enhance (shadow → tone → filter → sharpen).
  const needsEnhance =
    edit.filter !== 'original' ||
    edit.brightness !== 0 ||
    edit.contrast !== 0 ||
    edit.sharpen ||
    edit.shadowRemoval;
  if (needsEnhance) {
    const imageData = stage.ctx.getImageData(0, 0, stage.width, stage.height) as unknown as ImageDataLike;
    applyScanCleanup(imageData, {
      filter: edit.filter,
      brightness: edit.brightness,
      contrast: edit.contrast,
      sharpen: edit.sharpen,
      shadowRemoval: edit.shadowRemoval,
    });
    stage.ctx.putImageData(imageData as unknown as ImageData, 0, 0);
  }

  // 6. Annotations (working-view coordinates, after enhance).
  if (edit.annotations.length > 0) {
    const signatureImages = await resolveSignatureImages(edit.annotations);
    drawScanAnnotations(stage.ctx, edit.annotations, stage.width, stage.height, signatureImages);
  }

  return { canvas: stage.canvas, width: stage.width, height: stage.height };
}

/**
 * The full render pipeline for one page — warp → crop → trim → rotate →
 * erase → enhance — in one canvas pass, returning a JPEG data URL +
 * its dimensions for buildImagesPdf(). Browser-only.
 */
export async function processScanImage(
  dataUrl: string,
  edit: ScanEditState = DEFAULT_SCAN_EDIT,
): Promise<PdfImageInput> {
  const { canvas, width, height } = await renderScanPageCanvas(dataUrl, edit);
  return {
    dataUrl: canvas.toDataURL('image/jpeg', 0.92),
    width,
    height,
  };
}
