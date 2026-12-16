// Eduvelto — HEIC to PNG / HEIC to WebP tool logic (6 Dec 2026, Images batch).
//
// Same heic2any 0.0.4 (libheif WebAssembly) engine as the existing
// HEIC to JPG tool, with PNG or WebP output. PNG keeps every pixel
// exactly and has no quality slider; WebP is the smaller web format
// and takes a quality slider (40–100 on the page). 100% in the
// browser; the photo never leaves the device.
//
// Browser-only note (same as heicToJpg.ts): heic2any accesses
// `window` at import time, so it cannot run in Node — the vitest
// suite covers validation and the real-HEIC fixture only, and the
// real conversion is verified in a live browser (Playwright).

import { isHeicFile } from './heicToJpg';

export const HEIC_CONVERT_MAX_MB = 10;

export type HeicOutputFormat = 'png' | 'webp';

/** "photo.HEIC" -> "photo.png" / "photo.webp"; strips directories too. */
export function heicOutputFileName(fileName: string, format: HeicOutputFormat): string {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  const stem = base.replace(/\.hei[cf]$/i, '') || 'heic-photo';
  return `${stem.replace(/[\\/:*?"<>|]/g, '_')}.${format}`;
}

export function validateHeicWebpQuality(quality: number): void {
  if (!Number.isFinite(quality) || quality < 0.1 || quality > 1) {
    throw new Error('WebP quality must be between 0.1 and 1');
  }
}

async function convertHeic(blob: Blob, toType: string, quality?: number): Promise<Blob> {
  if (!(blob instanceof Blob) || blob.size === 0) {
    throw new Error('convertHeic needs a non-empty HEIC file');
  }
  const { default: heic2any } = await import('heic2any');
  let out: Blob | Blob[];
  try {
    out = await heic2any({ blob, toType, quality });
  } catch {
    throw new Error('Could not decode this HEIC photo — it may be corrupt or not a HEIC file');
  }
  const first = Array.isArray(out) ? out[0] : out;
  if (!first || first.size === 0) {
    throw new Error('Could not decode this HEIC photo — the output was empty');
  }
  return first;
}

/** Convert an iPhone HEIC/HEIF photo to a PNG Blob (exact pixels). */
export async function convertHeicToPng(blob: Blob, name?: string): Promise<Blob> {
  if (!isHeicFile(blob, name)) {
    throw new Error('Only HEIC/HEIF photos work — choose a .heic or .heif file');
  }
  return convertHeic(blob, 'image/png');
}

/** Convert an iPhone HEIC/HEIF photo to a WebP Blob. */
export async function convertHeicToWebp(blob: Blob, quality = 0.85, name?: string): Promise<Blob> {
  if (!isHeicFile(blob, name)) {
    throw new Error('Only HEIC/HEIF photos work — choose a .heic or .heif file');
  }
  validateHeicWebpQuality(quality);
  return convertHeic(blob, 'image/webp', quality);
}
