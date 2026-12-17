// Eduvelto — Signature Maker pure logic (depth batch 10, 17 Dec 2026).
//
// Placement of the drawn signature picture on a PDF page. The
// signature canvas is 600x220 px; on a normal page it is placed
// 180pt wide with a 36pt margin, and on a small page it shrinks so
// it never runs off the page. Pure functions only.

export type SignaturePosition = 'bottom-right' | 'bottom-left' | 'bottom-center';

export interface SignaturePlacement {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const SIGNATURE_CANVAS_WIDTH = 600;
export const SIGNATURE_CANVAS_HEIGHT = 220;

/**
 * Hand-check (A4 portrait 595x842, bottom-right): width 180,
 * height 180*220/600 = 66, x = 595-180-36 = 379, y = 36.
 * Small page 200x300: margin min(36, 20, 30) = 20, width
 * min(180, 200-40) = 160, height 160*220/600 = 58.67, x = 20.
 */
export function signaturePlacement(
  pageWidth: number,
  pageHeight: number,
  position: SignaturePosition,
): SignaturePlacement {
  if (!Number.isFinite(pageWidth) || pageWidth <= 0 || !Number.isFinite(pageHeight) || pageHeight <= 0) {
    throw new Error('Page size must be positive');
  }
  const margin = Math.min(36, pageWidth / 10, pageHeight / 10);
  let width = Math.min(180, pageWidth - margin * 2);
  let height = (width * SIGNATURE_CANVAS_HEIGHT) / SIGNATURE_CANVAS_WIDTH;
  const maxHeight = pageHeight - margin * 2;
  if (height > maxHeight) {
    height = maxHeight;
    width = (height * SIGNATURE_CANVAS_WIDTH) / SIGNATURE_CANVAS_HEIGHT;
  }
  const x =
    position === 'bottom-right'
      ? pageWidth - width - margin
      : position === 'bottom-left'
        ? margin
        : (pageWidth - width) / 2;
  return { x, y: margin, width, height };
}

/** Page number clamped to 1..pageCount; fractions floor, NaN -> 1. */
export function clampSignaturePage(page: number, pageCount: number): number {
  if (!Number.isFinite(page) || pageCount < 1) return 1;
  return Math.min(Math.max(Math.floor(page), 1), pageCount);
}
