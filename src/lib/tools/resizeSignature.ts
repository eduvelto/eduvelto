// Eduvelto — Resize Signature pure logic (pi7 image-tools build, 5 Dec 2026).
//
// Preset table + mm/DPI → pixel dimensions via the shared unitToPx helper.
// 6cm×2cm @300dpi = 709×236px; 50mm×20mm @300dpi = 591×236px (rounded).

import { unitToPx } from './imageCanvas';
import { realImageDeps } from './imageConvert';
import type { ImageDomDeps } from './imageCompressor';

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

export interface SignaturePadLayout {
  /** Exact output canvas — always the full target box. */
  canvas: { width: number; height: number };
  /** Where the signature is drawn inside it (aspect kept, centred). */
  draw: { x: number; y: number; w: number; h: number };
}

/**
 * Exact-box layout (18 Dec 2026): the signature fits INSIDE the
 * target box with its aspect kept and padding around it, so the
 * output is always exactly the preset pixels (e.g. 300x80) that
 * application forms check — the old fit-only output could be e.g.
 * 300x60 and be rejected for the wrong size, while stretching
 * distorts the signature. Pure.
 * Hand-check: 800x400 into 300x80 -> draw 160x80 at x=70, y=0.
 */
export function computeSignaturePadLayout(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
): SignaturePadLayout {
  const fitted = computeSignatureDims(sourceWidth, sourceHeight, targetWidth, targetHeight, true);
  const canvas = { width: Math.round(targetWidth), height: Math.round(targetHeight) };
  const w = Math.max(1, Math.min(canvas.width, fitted.width));
  const h = Math.max(1, Math.min(canvas.height, fitted.height));
  return {
    canvas,
    draw: { x: Math.round((canvas.width - w) / 2), y: Math.round((canvas.height - h) / 2), w, h },
  };
}

interface SigCtx {
  drawImage: (img: unknown, x: number, y: number, w: number, h: number) => void;
  fillRect: (x: number, y: number, w: number, h: number) => void;
  fillStyle?: string;
}
interface SigCanvas {
  width: number;
  height: number;
  getContext: (kind: '2d') => SigCtx | null;
  toBlob: (cb: (blob: Blob | null) => void, type?: string, quality?: number) => void;
}
export interface SignatureRenderDeps {
  loadImage?: ImageDomDeps['loadImage'];
  createCanvas?: (width: number, height: number) => SigCanvas;
}

/**
 * Render the signature into the EXACT target box: aspect kept,
 * centred, padded (white for JPG, transparent for PNG so a
 * transparent signature stays transparent). Output dimensions are
 * always exactly targetWidth x targetHeight.
 */
export async function renderSignatureExactBox(
  file: Blob,
  targetWidth: number,
  targetHeight: number,
  outputType: 'image/png' | 'image/jpeg',
  quality = 0.92,
  deps: SignatureRenderDeps = {},
): Promise<{ blob: Blob; width: number; height: number }> {
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
    throw new Error(`quality must be between 0 (exclusive) and 1, got ${quality}`);
  }
  const loadImage = deps.loadImage ?? realImageDeps().loadImage!;
  const createCanvas =
    deps.createCanvas ??
    ((w: number, h: number) => realImageDeps().createCanvas!(w, h) as unknown as SigCanvas);
  const img = await loadImage(file);
  const layout = computeSignaturePadLayout(img.naturalWidth, img.naturalHeight, targetWidth, targetHeight);
  const canvas = createCanvas(layout.canvas.width, layout.canvas.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context to draw this signature');
  if (outputType === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, layout.canvas.width, layout.canvas.height);
  }
  ctx.drawImage(img, layout.draw.x, layout.draw.y, layout.draw.w, layout.draw.h);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Canvas export failed for this signature'))),
      outputType,
      quality,
    );
  });
  return { blob, width: layout.canvas.width, height: layout.canvas.height };
}
