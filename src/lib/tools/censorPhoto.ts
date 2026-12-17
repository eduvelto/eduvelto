/**
 * Censor Photo — pure logic + canvas engine (pi7 image-tools build, 5 Dec 2026).
 *
 * Pixelates or blurs a hand-chosen rectangular region of a photo (the
 * region comes from sliders — this tool does NOT detect faces and does
 * not find anything automatically; the user picks the area). Pixelate
 * reuses pixelateImageData from imageCanvas on the region's ImageData;
 * blur draws the region through ctx.filter.
 *
 * The DOM parts are injectable through `deps` (same pattern as
 * imageResizer) so the wiring stays testable in Node without a DOM.
 */

import { assertImageFile, computeCropRect, realImageDeps } from './imageConvert';
import { pixelateImageData } from './imageCanvas';

export type CensorMode = 'pixelate' | 'blur';

export const MIN_PIXEL_BLOCK_PX = 8;
export const MAX_PIXEL_BLOCK_PX = 40;
export const MIN_BLUR_PX = 5;
export const MAX_BLUR_PX = 25;

export interface CensorOptions {
  /** Region to censor as fractions of the image (0..1), like the cropper sliders. */
  region: { x: number; y: number; w: number; h: number };
  /** Censor method. */
  mode: CensorMode;
  /** Pixelate block size in px (8–40). Only for 'pixelate'. */
  blockPx?: number;
  /** Blur strength in px (5–25). Only for 'blur'. */
  blurPx?: number;
  /** Output format (default image/jpeg). */
  format?: 'image/jpeg' | 'image/png';
  /** JPEG quality 0–1 (default 0.92). Ignored for PNG. */
  quality?: number;
}

export interface CensorResult {
  blob: Blob;
  width: number;
  height: number;
}

/** Minimal canvas surface this tool needs (structural, injectable). */
export interface CensorCanvas {
  width: number;
  height: number;
  getContext: (kind: '2d') => CanvasRenderingContext2D | null;
  toBlob: (callback: (blob: Blob | null) => void, type?: string, quality?: number) => void;
}

export interface CensorCanvasDeps {
  loadImage?: (file: Blob) => Promise<HTMLImageElement>;
  createCanvas?: (width: number, height: number) => CensorCanvas;
}

/** Validate a pixelate block size (8–40 px). Pure. */
export function validatePixelBlockPx(blockPx: number): number {
  if (!Number.isFinite(blockPx) || blockPx < MIN_PIXEL_BLOCK_PX || blockPx > MAX_PIXEL_BLOCK_PX) {
    throw new Error(`Pixel block size must be ${MIN_PIXEL_BLOCK_PX} to ${MAX_PIXEL_BLOCK_PX} px, got ${blockPx}`);
  }
  return Math.floor(blockPx);
}

/** Validate a blur strength (5–25 px). Pure. */
export function validateBlurPx(blurPx: number): number {
  if (!Number.isFinite(blurPx) || blurPx < MIN_BLUR_PX || blurPx > MAX_BLUR_PX) {
    throw new Error(`Blur strength must be ${MIN_BLUR_PX} to ${MAX_BLUR_PX} px, got ${blurPx}`);
  }
  return Math.floor(blurPx);
}

/** Censor a hand-chosen region of an image (pixelate or blur). */
export async function censorImage(
  file: Blob,
  options: CensorOptions,
  deps: CensorCanvasDeps = {},
): Promise<CensorResult> {
  assertImageFile(file);
  const { region, mode, format = 'image/jpeg', quality = 0.92 } = options;
  if (mode !== 'pixelate' && mode !== 'blur') {
    throw new Error(`Unknown censor mode "${mode}"`);
  }
  const blockPx = mode === 'pixelate' ? validatePixelBlockPx(options.blockPx ?? 16) : 16;
  const blurPx = mode === 'blur' ? validateBlurPx(options.blurPx ?? 12) : 12;
  if (format !== 'image/jpeg' && format !== 'image/png') {
    throw new Error(`Output format must be image/jpeg or image/png, got ${format}`);
  }
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
    throw new Error(`quality must be between 0 (exclusive) and 1, got ${quality}`);
  }

  const real = realImageDeps();
  const loadImage =
    deps.loadImage ?? (real.loadImage as unknown as (file: Blob) => Promise<HTMLImageElement>);
  const createCanvas =
    deps.createCanvas ??
    (real.createCanvas as unknown as (width: number, height: number) => CensorCanvas);

  const img = await loadImage(file);
  const width = img.naturalWidth;
  const height = img.naturalHeight;
  const rect = computeCropRect(width, height, region);
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context to draw this image');
  if (format === 'image/jpeg') {
    // JPEG has no transparency: lay transparent pixels on white
    // instead of the black canvas export would otherwise produce.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);

  if (mode === 'pixelate') {
    const imageData = ctx.getImageData(rect.x, rect.y, rect.w, rect.h);
    pixelateImageData(imageData.data, rect.w, rect.h, blockPx);
    ctx.putImageData(imageData, rect.x, rect.y);
  } else {
    // Blur via a temp canvas: drawing the region back through
    // ctx.filter blurs only the region, and the temp copy avoids
    // reading pixels the filter is currently writing.
    const regionCanvas = createCanvas(rect.w, rect.h);
    const regionCtx = regionCanvas.getContext('2d');
    if (!regionCtx) throw new Error('Could not get a 2d canvas context to draw this image');
    regionCtx.drawImage(img, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);
    ctx.save();
    // Clip to the region: an unclipped blurred draw spills outside the
    // box, and its fading edge lets the sharp original show through
    // around the border. Drawing the blurred copy three times inside
    // the clip builds the edge back to (near) full opacity.
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();
    ctx.filter = `blur(${blurPx}px)`;
    for (let i = 0; i < 3; i += 1) {
      ctx.drawImage(regionCanvas as unknown as CanvasImageSource, rect.x, rect.y);
    }
    ctx.restore();
    ctx.filter = 'none';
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
