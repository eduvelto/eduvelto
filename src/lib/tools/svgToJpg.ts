// Eduvelto — SVG to JPG tool logic (6 Dec 2026, Images batch).
//
// Rasterizes an SVG logo or drawing to JPG on a canvas. JPG opens
// almost everywhere and has a quality setting, but it cannot store
// transparent pixels — transparent areas become white, so the canvas
// is filled white before the SVG is drawn. The file or code never
// leaves the device. Size/quality validation is pure (Node-testable);
// the rasterize step needs the DOM and runs in the browser only.

import { looksLikeSvg, parseSvgSize } from './imageTools';

export const SVG_JPG_MAX_MB = 10;

export function validateSvgJpgSize(width: number, height: number): void {
  if (!Number.isInteger(width) || width < 1 || width > 8192) {
    throw new Error('JPG width must be 1–8192 pixels');
  }
  if (!Number.isInteger(height) || height < 1 || height > 8192) {
    throw new Error('JPG height must be 1–8192 pixels');
  }
  // 8192x8192 is a 67-megapixel canvas (~256 MB) — cap the total so
  // a phone tab does not freeze or run out of memory.
  if (width * height > 40_000_000) {
    throw new Error('JPG is too large in total pixels — keep width x height under 40 megapixels');
  }
}

export function validateSvgJpgQuality(quality: number): void {
  if (!Number.isFinite(quality) || quality < 0.1 || quality > 1) {
    throw new Error('JPG quality must be between 0.1 and 1');
  }
}

/** Width for a target height, keeping the SVG's own aspect ratio. */
export function svgJpgSizeForHeight(svgText: string, targetHeight: number): number | null {
  const size = parseSvgSize(svgText);
  if (!size || size.height === 0) return null;
  return Math.max(1, Math.round((size.width / size.height) * targetHeight));
}

/** "logo.svg" -> "logo.jpg". */
export function svgJpgFileName(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  const stem = base.replace(/\.svg$/i, '') || 'svg-image';
  return `${stem.replace(/[\\/:*?"<>|]/g, '_')}.jpg`;
}

export function assertSvgText(svgText: string): void {
  if (!looksLikeSvg(svgText)) {
    throw new Error('This is not valid SVG — check that the code has <svg>…</svg>');
  }
}

/**
 * Rasterize SVG text to a JPG Blob. Browser-only: parses the SVG,
 * sets the output size, draws it on a white-filled canvas, and
 * encodes JPEG at the given quality (0.1–1).
 */
export async function rasterizeSvgToJpeg(
  svgText: string,
  width: number,
  height: number,
  quality = 0.9,
): Promise<Blob> {
  assertSvgText(svgText);
  validateSvgJpgSize(width, height);
  validateSvgJpgQuality(quality);
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  if (doc.querySelector('parsererror')) {
    throw new Error('This is not valid SVG — check that the code has <svg>…</svg>');
  }
  const root = doc.documentElement;
  root.setAttribute('width', String(width));
  root.setAttribute('height', String(height));
  const serialized = new XMLSerializer().serializeToString(doc);
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Could not draw this SVG — check it renders in a browser'));
      image.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not make a canvas in this browser');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    const jpg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!jpg) throw new Error('Could not encode the JPG — try a different size');
    return jpg;
  } finally {
    URL.revokeObjectURL(url);
  }
}
