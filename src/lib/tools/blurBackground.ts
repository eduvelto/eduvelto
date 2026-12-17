// Eduvelto — Blur background tool (pi7 image-tools build, 5 Dec 2026).
//
// Blurs everything outside a subject rectangle the user marks with
// sliders. This is NOT AI: there is no automatic subject detection —
// the user marks the subject area themselves and everything outside it
// is blurred. The AI segmentation model file is not shipped on this
// site, so no AI option exists.

import { assertImageFile, realImageDeps } from './imageConvert';
import type { ImageDomDeps } from './imageCompressor';

export interface FractionRect {
  /** Left edge as a fraction of the image width (0–1). */
  x: number;
  /** Top edge as a fraction of the image height (0–1). */
  y: number;
  /** Width as a fraction of the image width (0–1). */
  w: number;
  /** Height as a fraction of the image height (0–1). */
  h: number;
}

export interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Subject-area presets (fractions of the image). */
export const BLUR_SUBJECT_PRESETS = {
  /** Subject in the middle of the frame. */
  centre: { x: 0.25, y: 0.2, w: 0.5, h: 0.6 },
  /** Subject filling the upper two-thirds (e.g. a portrait). */
  upperTwoThirds: { x: 0.1, y: 0.05, w: 0.8, h: 0.62 },
} as const;

export type BlurSubjectPresetName = keyof typeof BLUR_SUBJECT_PRESETS;

export const BLUR_MIN_PX = 5;
export const BLUR_MAX_PX = 30;

export interface BlurBackgroundOptions {
  subject: FractionRect;
  /** Blur strength in px, 5–30 (default 15). */
  blurPx?: number;
  outputType?: 'image/jpeg' | 'image/png';
  /** JPEG quality 0–1 (default 0.92). Ignored for PNG. */
  quality?: number;
}

/** Clamp a blur strength into the supported 5–30 px range. Pure. */
export function clampBlurStrength(blurPx: number): number {
  if (!Number.isFinite(blurPx)) throw new Error(`Blur strength must be a number, got ${blurPx}`);
  return Math.min(BLUR_MAX_PX, Math.max(BLUR_MIN_PX, Math.round(blurPx)));
}

/**
 * Fractional subject sliders -> pixel rect. Pure.
 *
 * Hand-check: 800x600, {x: 0.25, y: 0.2, w: 0.5, h: 0.6} ->
 * {x: 200, y: 120, w: 400, h: 360}.
 */
export function computeSubjectRect(imageWidth: number, imageHeight: number, subject: FractionRect): PixelRect {
  if (!Number.isFinite(imageWidth) || imageWidth <= 0 || !Number.isFinite(imageHeight) || imageHeight <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${imageWidth}x${imageHeight}`);
  }
  for (const [k, v] of Object.entries(subject)) {
    if (!Number.isFinite(v) || v < 0 || v > 1) {
      throw new Error(`Subject ${k} must be between 0 and 1, got ${v}`);
    }
  }
  if (subject.w <= 0 || subject.h <= 0) throw new Error('Subject width and height must be greater than 0');
  if (subject.x + subject.w > 1 || subject.y + subject.h > 1) {
    throw new Error('Subject area must stay inside the image');
  }
  const x = Math.min(imageWidth - 1, Math.round(subject.x * imageWidth));
  const y = Math.min(imageHeight - 1, Math.round(subject.y * imageHeight));
  return {
    x,
    y,
    // Clamp after rounding so the rect never spills past the edge.
    w: Math.max(1, Math.min(imageWidth - x, Math.round(subject.w * imageWidth))),
    h: Math.max(1, Math.min(imageHeight - y, Math.round(subject.h * imageHeight))),
  };
}

// Minimal canvas surface this tool needs (structural, injectable for tests).
interface BlurCtx {
  drawImage: (...args: unknown[]) => void;
  filter?: string;
}
interface BlurCanvas {
  width: number;
  height: number;
  getContext: (kind: '2d') => BlurCtx | null;
  toBlob: (cb: (blob: Blob | null) => void, type?: string, quality?: number) => void;
}
export interface BlurBackgroundDeps {
  loadImage?: ImageDomDeps['loadImage'];
  createCanvas?: (width: number, height: number) => BlurCanvas;
}

export interface BlurBackgroundResult {
  blob: Blob;
  width: number;
  height: number;
  subject: PixelRect;
  blurPx: number;
}

/**
 * Blur the background: draw the whole image blurred, then draw the
 * sharp subject rectangle on top. No segmentation, no AI — the subject
 * rect comes from the user's sliders.
 */
export async function renderBlurredBackground(
  file: Blob,
  options: BlurBackgroundOptions,
  deps: BlurBackgroundDeps = {},
): Promise<BlurBackgroundResult> {
  assertImageFile(file);
  const blurPx = clampBlurStrength(options.blurPx ?? 15);
  const outputType = options.outputType ?? 'image/jpeg';
  const quality = options.quality ?? 0.92;
  if (outputType !== 'image/jpeg' && outputType !== 'image/png') {
    throw new Error(`outputType must be image/jpeg or image/png, got ${outputType}`);
  }
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
    throw new Error(`quality must be between 0 (exclusive) and 1, got ${quality}`);
  }
  const loadImage = deps.loadImage ?? realImageDeps().loadImage!;
  const createCanvas =
    deps.createCanvas ??
    ((w: number, h: number) => realImageDeps().createCanvas!(w, h) as unknown as BlurCanvas);
  const img = await loadImage(file);
  const width = img.naturalWidth;
  const height = img.naturalHeight;
  const subject = computeSubjectRect(width, height, options.subject);
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context to draw this image');
  ctx.filter = `blur(${blurPx}px)`;
  // Draw expanded past every edge: a blur drawn exactly to the canvas
  // edge fades to transparent there (black fringe in JPEG).
  ctx.drawImage(img, -blurPx, -blurPx, width + blurPx * 2, height + blurPx * 2);
  ctx.filter = 'none';
  ctx.drawImage(img, subject.x, subject.y, subject.w, subject.h, subject.x, subject.y, subject.w, subject.h);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Canvas export failed for this image'))),
      outputType,
      quality,
    );
  });
  return { blob, width, height, subject, blurPx };
}
