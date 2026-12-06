// Eduvelto — CSS Clamp Generator engine (Design batch, 6 Dec 2026,
// PrintxPDF replication). Writes a fluid clamp() value that grows in
// a straight line from a smallest size at one screen width to a
// largest size at another, and stays fixed outside that range. It uses
// rem so browser text settings still apply. The same line works for
// spacing — change the property to padding, gap or any length
// property. Pure functions only — no DOM, no browser APIs.

export interface ClampOptions {
  /** Smallest size in px. */
  minPx: number;
  /** Largest size in px. */
  maxPx: number;
  /** Viewport width (px) where the smallest size applies. */
  minVw: number;
  /** Viewport width (px) where the largest size applies. */
  maxVw: number;
  /** Root font size in px (default 16). */
  rootPx?: number;
  /** CSS property the value is for (default font-size). */
  property?: string;
}

export interface ClampResult {
  /** The full CSS line, e.g. `font-size: clamp(1rem, 0.5rem + 2vw, 2rem);` */
  css: string;
  /** The clamp() value on its own. */
  value: string;
  minRem: number;
  maxRem: number;
  /** Slope in vw units. */
  slopeVw: number;
  /** Intercept in rem. */
  interceptRem: number;
  /** Midpoint viewport width in px. */
  midWidthPx: number;
  /** Size in px at the midpoint width. */
  midSizePx: number;
}

/** Format a number to at most 4 decimals, without trailing zeros. */
export function formatClampNumber(n: number): string {
  return Number(n.toFixed(4)).toString();
}

/**
 * Build the clamp() value. Throws when a size is not positive or the
 * two viewport widths are not in increasing order. A largest size
 * smaller than the smallest is allowed — it writes a clamp() that
 * decreases as the screen grows.
 */
export function buildClamp(opts: ClampOptions): ClampResult {
  const root = opts.rootPx ?? 16;
  if (!(root > 0)) throw new Error('রুট ফন্ট সাইজ ০-এর বেশি হতে হবে।');
  if (!(opts.minPx > 0) || !(opts.maxPx > 0)) throw new Error('সাইজ ০-এর বেশি হতে হবে।');
  if (!(opts.minVw > 0) || !(opts.maxVw > opts.minVw)) {
    throw new Error('দ্বিতীয় স্ক্রিন প্রস্থ প্রথমটির চেয়ে বড় হতে হবে।');
  }
  const minRem = opts.minPx / root;
  const maxRem = opts.maxPx / root;
  const slopeVw = ((opts.maxPx - opts.minPx) / (opts.maxVw - opts.minVw)) * 100;
  const interceptRem = minRem - (slopeVw * opts.minVw) / 100 / root;
  const value =
    `clamp(${formatClampNumber(minRem)}rem, ` +
    `${formatClampNumber(interceptRem)}rem + ${formatClampNumber(slopeVw)}vw, ` +
    `${formatClampNumber(maxRem)}rem)`;
  const midWidthPx = (opts.minVw + opts.maxVw) / 2;
  const midSizePx = opts.minPx + ((opts.maxPx - opts.minPx) * (midWidthPx - opts.minVw)) / (opts.maxVw - opts.minVw);
  const property = (opts.property ?? 'font-size').trim() || 'font-size';
  return {
    css: `${property}: ${value};`,
    value,
    minRem,
    maxRem,
    slopeVw,
    interceptRem,
    midWidthPx,
    midSizePx,
  };
}

/** The size in px the clamp resolves to at a given viewport width. */
export function clampSizeAt(widthPx: number, minPx: number, maxPx: number, minVw: number, maxVw: number): number {
  if (widthPx <= minVw) return minPx;
  if (widthPx >= maxVw) return maxPx;
  return minPx + ((maxPx - minPx) * (widthPx - minVw)) / (maxVw - minVw);
}
