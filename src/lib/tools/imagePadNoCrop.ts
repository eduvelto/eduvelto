/**
 * Image Pad (No Crop) — pure logic + canvas engine (pi7 image-tools build, 5 Dec 2026).
 *
 * Fits the WHOLE image inside a target aspect ratio (1:1 Instagram,
 * 4:5, 16:9, 9:16, 3:2) by adding padding around it — nothing is ever
 * cropped. Padding style: white, black, a blurred copy of the photo
 * itself, or a custom colour. Extra padding ("zoom out") grows the
 * canvas 0–50% around the photo.
 *
 * The DOM parts are injectable through `deps` (same pattern as
 * imageResizer) so the wiring stays testable in Node without a DOM.
 */

import { assertImageFile, realImageDeps } from './imageConvert';

export const PAD_ASPECTS = {
  '1:1': 1,
  '4:5': 4 / 5,
  '16:9': 16 / 9,
  '9:16': 9 / 16,
  '3:2': 3 / 2,
} as const;

export type PadAspectName = keyof typeof PAD_ASPECTS;

export type PadStyle = 'white' | 'black' | 'blur' | 'custom';

export interface PadImageOptions {
  /** Target aspect ratio. */
  aspect: PadAspectName;
  /** Padding style. */
  style: PadStyle;
  /** Extra padding ("zoom out"), 0–50 (% the canvas grows around the photo). */
  extraPaddingPercent?: number;
  /** Custom padding colour (CSS colour, only for style 'custom'). */
  customColor?: string;
  /** Output format (default image/jpeg). */
  format?: 'image/jpeg' | 'image/png';
  /** JPEG quality 0–1 (default 0.92). Ignored for PNG. */
  quality?: number;
}

export interface PadImageResult {
  blob: Blob;
  width: number;
  height: number;
}

/** Minimal canvas surface this tool needs (structural, injectable). */
export interface PadCanvas {
  width: number;
  height: number;
  getContext: (kind: '2d') => CanvasRenderingContext2D | null;
  toBlob: (callback: (blob: Blob | null) => void, type?: string, quality?: number) => void;
}

export interface PadCanvasDeps {
  loadImage?: (file: Blob) => Promise<HTMLImageElement>;
  createCanvas?: (width: number, height: number) => PadCanvas;
}

export interface PadLayout {
  canvasWidth: number;
  canvasHeight: number;
  /** Where the (unscaled) photo is drawn on the canvas. */
  drawX: number;
  drawY: number;
  drawWidth: number;
  drawHeight: number;
}

/**
 * Canvas size + photo placement for a source image at a target aspect.
 * The photo is never scaled or cropped; the canvas grows to fit it at
 * the target aspect, then grows further by extraPaddingPercent. Pure.
 *
 * Hand-checks: 800x600 at 1:1, 0% -> canvas 800x800, photo at (0,100);
 * same at 50% extra -> canvas 1200x1200, photo at (200,300).
 */
export function computePadLayout(
  srcWidth: number,
  srcHeight: number,
  aspect: PadAspectName,
  extraPaddingPercent = 0,
): PadLayout {
  if (!Number.isFinite(srcWidth) || srcWidth <= 0 || !Number.isFinite(srcHeight) || srcHeight <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${srcWidth}x${srcHeight}`);
  }
  const ratio = PAD_ASPECTS[aspect];
  if (!ratio) throw new Error(`Unknown aspect "${aspect}"`);
  if (!Number.isFinite(extraPaddingPercent) || extraPaddingPercent < 0 || extraPaddingPercent > 50) {
    throw new Error(`Extra padding must be 0 to 50 percent, got ${extraPaddingPercent}`);
  }
  let canvasWidth: number;
  let canvasHeight: number;
  if (srcWidth / srcHeight >= ratio) {
    canvasWidth = srcWidth;
    canvasHeight = Math.round(srcWidth / ratio);
  } else {
    canvasHeight = srcHeight;
    canvasWidth = Math.round(srcHeight * ratio);
  }
  const factor = 1 + extraPaddingPercent / 100;
  canvasWidth = Math.round(canvasWidth * factor);
  canvasHeight = Math.round(canvasHeight * factor);
  return {
    canvasWidth,
    canvasHeight,
    drawX: Math.round((canvasWidth - srcWidth) / 2),
    drawY: Math.round((canvasHeight - srcHeight) / 2),
    drawWidth: srcWidth,
    drawHeight: srcHeight,
  };
}

/** Pad an image to a target aspect without cropping anything. */
export async function padImage(
  file: Blob,
  options: PadImageOptions,
  deps: PadCanvasDeps = {},
): Promise<PadImageResult> {
  assertImageFile(file);
  const { aspect, style, extraPaddingPercent = 0, customColor = '#ffffff', format = 'image/jpeg', quality = 0.92 } = options;
  if (style !== 'white' && style !== 'black' && style !== 'blur' && style !== 'custom') {
    throw new Error(`Unknown pad style "${style}"`);
  }
  if (format !== 'image/jpeg' && format !== 'image/png') {
    throw new Error(`Output format must be image/jpeg or image/png, got ${format}`);
  }
  if (style === 'custom' && !/^#[0-9a-fA-F]{6}$/.test(customColor)) {
    throw new Error(`Custom padding colour must be a #rrggbb colour, got ${customColor}`);
  }
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
    throw new Error(`quality must be between 0 (exclusive) and 1, got ${quality}`);
  }

  const real = realImageDeps();
  const loadImage =
    deps.loadImage ?? (real.loadImage as unknown as (file: Blob) => Promise<HTMLImageElement>);
  const createCanvas =
    deps.createCanvas ??
    (real.createCanvas as unknown as (width: number, height: number) => PadCanvas);

  const img = await loadImage(file);
  const layout = computePadLayout(img.naturalWidth, img.naturalHeight, aspect, extraPaddingPercent);
  const canvas = createCanvas(layout.canvasWidth, layout.canvasHeight);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context to draw this image');

  if (style === 'blur') {
    // Blurred cover-fit copy of the photo as the background, then the
    // sharp photo on top. The blur is drawn from the image itself, so
    // no extra colour is invented.
    const coverScale = Math.max(layout.canvasWidth / img.naturalWidth, layout.canvasHeight / img.naturalHeight);
    const bw = img.naturalWidth * coverScale;
    const bh = img.naturalHeight * coverScale;
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, layout.canvasWidth, layout.canvasHeight);
    }
    ctx.save();
    ctx.filter = 'blur(24px)';
    // Expanded by the blur radius so the edges do not fade to
    // transparent (a black fringe in JPEG).
    ctx.drawImage(
      img,
      (layout.canvasWidth - bw) / 2 - 24,
      (layout.canvasHeight - bh) / 2 - 24,
      bw + 48,
      bh + 48,
    );
    ctx.restore();
    ctx.filter = 'none';
  } else {
    ctx.fillStyle = style === 'black' ? '#000000' : style === 'custom' ? customColor : '#ffffff';
    ctx.fillRect(0, 0, layout.canvasWidth, layout.canvasHeight);
  }
  ctx.drawImage(img, layout.drawX, layout.drawY, layout.drawWidth, layout.drawHeight);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Canvas export failed for this image'))),
      format,
      quality,
    );
  });
  return { blob, width: layout.canvasWidth, height: layout.canvasHeight };
}
