// Eduvelto — Merge photo + signature tool (pi7 image-tools build, 5 Dec 2026).
//
// Combines a photo and a signature image into one file — the signature
// either below the photo (for application forms) or overlaid at the
// bottom-right corner. All processing is 100% in the browser via canvas;
// the images never leave the device. No AI involved.

import { realImageDeps } from './imageConvert';
import type { ImageDomDeps } from './imageCompressor';

export type MergeArrangement = 'below' | 'overlay-bottom-right';

export const MERGE_ARRANGEMENTS: MergeArrangement[] = ['below', 'overlay-bottom-right'];

export interface MergePhotoSignatureOptions {
  arrangement?: MergeArrangement;
  /** Signature width as % of the photo width (default 50). */
  signatureWidthPct?: number;
  outputType?: 'image/jpeg' | 'image/png';
  /** JPEG quality 0–1 (default 0.92). Ignored for PNG. */
  quality?: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MergeLayout {
  canvas: { width: number; height: number };
  photo: Rect;
  signature: Rect;
}

function assertDims(w: number, h: number, label: string): void {
  if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(h) || h <= 0) {
    throw new Error(`${label} dimensions must be positive numbers, got ${w}x${h}`);
  }
}

/**
 * Layout rects for the merged image. Pure.
 *
 * Hand-checks (photo 600x800, sig 300x80, 50%): sig width 300, sig
 * height 80. 'below' -> canvas 600x880, sig at (150, 800). 'overlay'
 * -> canvas 600x800, sig at (288, 708) with 12px corner padding.
 */
export function computeMergeLayout(
  photoWidth: number,
  photoHeight: number,
  sigWidth: number,
  sigHeight: number,
  arrangement: MergeArrangement = 'below',
  signatureWidthPct = 50,
): MergeLayout {
  assertDims(photoWidth, photoHeight, 'Photo');
  assertDims(sigWidth, sigHeight, 'Signature');
  if (!Number.isFinite(signatureWidthPct) || signatureWidthPct < 10 || signatureWidthPct > 100) {
    throw new Error(`Signature width must be between 10% and 100% of the photo width, got ${signatureWidthPct}`);
  }
  let sigW = Math.round((photoWidth * signatureWidthPct) / 100);
  let sigH = Math.max(1, Math.round((sigHeight * sigW) / sigWidth));
  if (arrangement === 'overlay-bottom-right') {
    // Keep the whole signature inside the photo: a tall signature at
    // 100% width used to land mostly off-canvas (y = -2712 on a
    // 300x300 photo). Scale down (aspect kept) to fit within padding.
    const pad = Math.min(12, Math.floor(Math.min(photoWidth, photoHeight) / 4));
    const maxW = Math.max(1, photoWidth - 2 * pad);
    const maxH = Math.max(1, photoHeight - 2 * pad);
    if (sigW > maxW || sigH > maxH) {
      const scale = Math.min(maxW / sigW, maxH / sigH);
      sigW = Math.max(1, Math.floor(sigW * scale));
      sigH = Math.max(1, Math.floor(sigH * scale));
    }
    return {
      canvas: { width: photoWidth, height: photoHeight },
      photo: { x: 0, y: 0, w: photoWidth, h: photoHeight },
      signature: {
        x: Math.max(pad, photoWidth - sigW - pad),
        y: Math.max(pad, photoHeight - sigH - pad),
        w: sigW,
        h: sigH,
      },
    };
  }
  return {
    canvas: { width: photoWidth, height: photoHeight + sigH },
    photo: { x: 0, y: 0, w: photoWidth, h: photoHeight },
    signature: { x: Math.round((photoWidth - sigW) / 2), y: photoHeight, w: sigW, h: sigH },
  };
}

// Minimal canvas surface this tool needs (structural, injectable for tests).
interface MergeCtx {
  drawImage: (img: unknown, x: number, y: number, w: number, h: number) => void;
  fillRect: (x: number, y: number, w: number, h: number) => void;
  fillStyle?: string;
}
interface MergeCanvas {
  width: number;
  height: number;
  getContext: (kind: '2d') => MergeCtx | null;
  toBlob: (cb: (blob: Blob | null) => void, type?: string, quality?: number) => void;
}
export interface MergePhotoSignatureDeps {
  loadImage?: ImageDomDeps['loadImage'];
  createCanvas?: (width: number, height: number) => MergeCanvas;
}

export interface MergePhotoSignatureResult {
  blob: Blob;
  width: number;
  height: number;
}

/** Merge the photo and signature images into one file. */
export async function renderMergedPhotoSignature(
  photoFile: Blob,
  signatureFile: Blob,
  options: MergePhotoSignatureOptions = {},
  deps: MergePhotoSignatureDeps = {},
): Promise<MergePhotoSignatureResult> {
  const arrangement = options.arrangement ?? 'below';
  const signatureWidthPct = options.signatureWidthPct ?? 50;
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
    ((w: number, h: number) => realImageDeps().createCanvas!(w, h) as unknown as MergeCanvas);
  const photo = await loadImage(photoFile);
  const sig = await loadImage(signatureFile);
  const layout = computeMergeLayout(
    photo.naturalWidth,
    photo.naturalHeight,
    sig.naturalWidth,
    sig.naturalHeight,
    arrangement,
    signatureWidthPct,
  );
  const canvas = createCanvas(layout.canvas.width, layout.canvas.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context to draw these images');
  // JPEG has no transparency — paint white behind everything so a
  // transparent signature does not turn black.
  if (outputType === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, layout.canvas.width, layout.canvas.height);
  }
  ctx.drawImage(photo, layout.photo.x, layout.photo.y, layout.photo.w, layout.photo.h);
  ctx.drawImage(sig, layout.signature.x, layout.signature.y, layout.signature.w, layout.signature.h);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Canvas export failed for these images'))),
      outputType,
      quality,
    );
  });
  return { blob, width: layout.canvas.width, height: layout.canvas.height };
}
