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

/** Format a radius number without trailing zeros. Tiny values keep
 *  enough digits instead of collapsing to a fake 0, and huge values
 *  never come out in exponent form (invalid in CSS lengths). */
export function formatRadius(n: number): string {
  if (typeof n !== 'number' || !Number.isFinite(n)) {
    throw new Error('কোণার মান সঠিক সংখ্যা হতে হবে।');
  }
  if (Math.abs(n) >= 1e15) throw new Error('কোণার মান অনেক বড়।');
  const rounded = Number(n.toFixed(6));
  if (n !== 0 && rounded === 0) return n.toPrecision(2);
  return String(rounded);
}

/**
 * Collapse four corner values to the shortest CSS form:
 * one value when all match, two when top-left == bottom-right and
 * top-right == bottom-left, three when top-right == bottom-left,
 * otherwise four. The unit is appended to each value.
 */
export function buildBorderRadius(corners: CornerRadii, unit: RadiusUnit): string {
  if (unit !== 'px' && unit !== '%' && unit !== 'rem') {
    throw new Error('একক px, % বা rem হতে হবে।');
  }
  const clamp = (n: number): number => {
    if (typeof n !== 'number' || !Number.isFinite(n)) {
      throw new Error('কোণার মান সঠিক সংখ্যা হতে হবে।');
    }
    return Math.max(0, n);
  };
  // Collapse on the FORMATTED values: 10.0000001 and 10 write the
  // same CSS, so they should collapse like equal corners.
  const tl = formatRadius(clamp(corners.topLeft));
  const tr = formatRadius(clamp(corners.topRight));
  const br = formatRadius(clamp(corners.bottomRight));
  const bl = formatRadius(clamp(corners.bottomLeft));
  const v = (s: string): string => s + unit;
  if (tl === tr && tr === br && br === bl) return v(tl);
  if (tl === br && tr === bl) return `${v(tl)} ${v(tr)}`;
  if (tr === bl) return `${v(tl)} ${v(tr)} ${v(br)}`;
  return `${v(tl)} ${v(tr)} ${v(br)} ${v(bl)}`;
}

/** The full CSS line, ready to paste: `border-radius: <value>;` */
export function borderRadiusCss(corners: CornerRadii, unit: RadiusUnit): string {
  return `border-radius: ${buildBorderRadius(corners, unit)};`;
}
