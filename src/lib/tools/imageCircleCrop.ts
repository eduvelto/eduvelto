/**
 * Image Circle Crop — pure logic + canvas engine (pi7 image-tools build, 5 Dec 2026).
 *
 * Crops a chosen region (fraction sliders, like ImageCropperTool) and
 * outputs it as a circle, with rounded corners, or as a plain
 * rectangle. Circle / rounded outputs are transparent PNGs (the
 * corners are cut away, not painted over); rectangle output can be
 * JPG or PNG.
 *
 * The DOM parts are injectable through `deps` (same pattern as
 * imageResizer) so the wiring stays testable in Node without a DOM.
 */

import { assertImageFile, computeCropRect, realImageDeps } from './imageConvert';

export type CircleCropMode = 'circle' | 'rounded' | 'square';

export interface CircleCropOptions {
  /** Crop region as fractions of the image (0..1), like the cropper sliders. */
  crop: { x: number; y: number; w: number; h: number };
  /** Output shape. */
  mode: CircleCropMode;
  /** Rounded-corner radius, 0–50 (% of half the shorter side). Only for 'rounded'. */
  radiusPercent?: number;
  /** Output format: PNG for circle/rounded (transparency), JPG or PNG for square. */
  format?: 'image/jpeg' | 'image/png';
  /** JPEG quality 0–1 (default 0.92). Ignored for PNG. */
  quality?: number;
}

export interface CircleCropResult {
  blob: Blob;
  width: number;
  height: number;
}

/** Minimal canvas surface this tool needs (structural, injectable). */
export interface CircleCanvas {
  width: number;
  height: number;
  getContext: (kind: '2d') => CanvasRenderingContext2D | null;
  toBlob: (callback: (blob: Blob | null) => void, type?: string, quality?: number) => void;
}

export interface CircleCanvasDeps {
  loadImage?: (file: Blob) => Promise<HTMLImageElement>;
  createCanvas?: (width: number, height: number) => CircleCanvas;
}

/**
 * Output canvas size for a crop rect + mode. Circle always outputs a
 * square of the shorter side; rounded/square keep the rect size. Pure.
 */
export function computeCircleCropOutputSize(
  rect: { w: number; h: number },
  mode: CircleCropMode,
): { width: number; height: number } {
  if (!Number.isFinite(rect.w) || rect.w <= 0 || !Number.isFinite(rect.h) || rect.h <= 0) {
    throw new Error(`Crop size must be positive numbers, got ${rect.w}x${rect.h}`);
  }
  if (mode === 'circle') {
    const side = Math.min(rect.w, rect.h);
    return { width: side, height: side };
  }
  if (mode === 'rounded' || mode === 'square') {
    return { width: rect.w, height: rect.h };
  }
  throw new Error(`Unknown crop mode "${mode}"`);
}

/**
 * Rounded-corner radius in px: radiusPercent is a % of half the shorter
 * side (0 = sharp corners, 50 = fully round ends). Pure.
 */
export function roundedCornerRadiusPx(width: number, height: number, radiusPercent: number): number {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${width}x${height}`);
  }
  if (!Number.isFinite(radiusPercent) || radiusPercent < 0 || radiusPercent > 50) {
    throw new Error(`Corner radius must be 0 to 50 percent, got ${radiusPercent}`);
  }
  return Math.round((Math.min(width, height) / 2) * (radiusPercent / 100));
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/** Crop + shape an image. Circle/rounded always output PNG (transparency); square honours `format`. */
export async function circleCropImage(
  file: Blob,
  options: CircleCropOptions,
  deps: CircleCanvasDeps = {},
): Promise<CircleCropResult> {
  assertImageFile(file);
  const { crop, mode, radiusPercent = 25, quality = 0.92 } = options;
  if (mode !== 'circle' && mode !== 'rounded' && mode !== 'square') {
    throw new Error(`Unknown crop mode "${mode}"`);
  }
  if (mode === 'rounded') {
    if (!Number.isFinite(radiusPercent) || radiusPercent < 0 || radiusPercent > 50) {
      throw new Error(`Corner radius must be 0 to 50 percent, got ${radiusPercent}`);
    }
  }
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
    throw new Error(`quality must be between 0 (exclusive) and 1, got ${quality}`);
  }
  if (options.format !== undefined && options.format !== 'image/jpeg' && options.format !== 'image/png') {
    throw new Error(`Output format must be image/jpeg or image/png, got ${options.format}`);
  }
  const format: 'image/jpeg' | 'image/png' =
    mode === 'square' ? (options.format ?? 'image/jpeg') : 'image/png';

  const real = realImageDeps();
  const loadImage =
    deps.loadImage ?? (real.loadImage as unknown as (file: Blob) => Promise<HTMLImageElement>);
  const createCanvas =
    deps.createCanvas ??
    (real.createCanvas as unknown as (width: number, height: number) => CircleCanvas);

  const img = await loadImage(file);
  const rect = computeCropRect(img.naturalWidth, img.naturalHeight, crop);
  const { width, height } = computeCircleCropOutputSize(rect, mode);
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context to draw this image');

  // Centre the crop rect in the square canvas for circles (the rect's
  // shorter side decides the circle; the longer side is centred and cut).
  const srcX = mode === 'circle' ? rect.x + Math.round((rect.w - width) / 2) : rect.x;
  const srcY = mode === 'circle' ? rect.y + Math.round((rect.h - height) / 2) : rect.y;
  const srcW = mode === 'circle' ? width : rect.w;
  const srcH = mode === 'circle' ? height : rect.h;

  if (mode === 'circle') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, width / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, width, height);
    ctx.restore();
  } else if (mode === 'rounded') {
    const r = roundedCornerRadiusPx(rect.w, rect.h, radiusPercent);
    ctx.save();
    roundedRectPath(ctx, 0, 0, width, height, r);
    ctx.clip();
    ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, width, height);
    ctx.restore();
  } else {
    if (format === 'image/jpeg') {
      // JPEG has no transparency: white behind transparent pixels,
      // not the black canvas export would otherwise produce.
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, width, height);
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Canvas export failed for this image'))),
      format,
      quality,
    );
  });
  return { blob, width, height };
}
