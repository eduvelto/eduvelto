// Eduvelto — Border Radius Generator engine (Design batch, 6 Dec 2026,
// PrintxPDF replication). Builds the shortest border-radius CSS for
// four corners in px, % or rem. Values run clockwise from the top
// left: top left, top right, bottom right, bottom left. When pairs
// match, CSS lets you write fewer values — equal corners collapse to
// one value. Pure functions only — no DOM, no browser APIs.

export type RadiusUnit = 'px' | '%' | 'rem';

export interface CornerRadii {
  topLeft: number;
  topRight: number;
  bottomRight: number;
  bottomLeft: number;
}

/** Format a radius number without trailing zeros. */
export function formatRadius(n: number): string {
  if (!Number.isFinite(n)) throw new Error('কোণার মান সঠিক সংখ্যা হতে হবে।');
  return Number(n.toFixed(2)).toString();
}

/**
 * Collapse four corner values to the shortest CSS form:
 * one value when all match, two when top-left == bottom-right and
 * top-right == bottom-left, three when top-right == bottom-left,
 * otherwise four. The unit is appended to each value.
 */
export function buildBorderRadius(corners: CornerRadii, unit: RadiusUnit): string {
  const tl = Math.max(0, corners.topLeft);
  const tr = Math.max(0, corners.topRight);
  const br = Math.max(0, corners.bottomRight);
  const bl = Math.max(0, corners.bottomLeft);
  const v = (n: number): string => formatRadius(n) + unit;
  if (tl === tr && tr === br && br === bl) return v(tl);
  if (tl === br && tr === bl) return `${v(tl)} ${v(tr)}`;
  if (tr === bl) return `${v(tl)} ${v(tr)} ${v(br)}`;
  return `${v(tl)} ${v(tr)} ${v(br)} ${v(bl)}`;
}

/** The full CSS line, ready to paste: `border-radius: <value>;` */
export function borderRadiusCss(corners: CornerRadii, unit: RadiusUnit): string {
  return `border-radius: ${buildBorderRadius(corners, unit)};`;
}
