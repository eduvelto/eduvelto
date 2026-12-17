// Eduvelto — Box Shadow Generator engine (Design batch, 6 Dec 2026,
// PrintxPDF replication). Builds one CSS box-shadow value from offset,
// blur, spread, colour and opacity, inside (inset) or outside the box.
// Colour + opacity are combined into a single rgba() value ready to
// paste. Pure functions only — no DOM, no browser APIs.

/** Parse a #rgb or #rrggbb hex string. Returns null when invalid. */
export function parseHexColor(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{3}$/.test(clean) && !/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  if (clean.length === 3) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

/** A hex colour + opacity (0..1) as an rgba() string. Throws on an invalid hex. */
export function hexToRgba(hex: string, opacity: number): string {
  const rgb = typeof hex === 'string' ? parseHexColor(hex) : null;
  if (!rgb) throw new Error('সঠিক হেক্স রং দিন, যেমন #000000।');
  if (typeof opacity !== 'number' || !Number.isFinite(opacity)) {
    throw new Error('অস্বচ্ছতা সঠিক সংখ্যা হতে হবে।');
  }
  const a = Math.max(0, Math.min(1, opacity));
  // A tiny-but-nonzero opacity must not round to a fake fully
  // transparent 0.
  const alpha = a !== 0 && Number(a.toFixed(6)) === 0 ? a.toPrecision(2) : String(Number(a.toFixed(6)));
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

export interface BoxShadowOptions {
  /** Horizontal offset in px (negative moves left). */
  offsetX: number;
  /** Vertical offset in px (negative moves up). */
  offsetY: number;
  /** Blur radius in px (>= 0). */
  blur: number;
  /** Spread in px (negative shrinks the shadow). */
  spread: number;
  /** Shadow colour as a hex string. */
  color: string;
  /** Opacity 0..1. */
  opacity: number;
  /** Draw the shadow inside the box instead of behind it. */
  inset: boolean;
}

/** Format a px number without trailing zeros (e.g. 2.5, not 2.50).
 *  Tiny values keep their digits instead of a fake 0, and huge
 *  values never come out in exponent form (invalid CSS length). */
export function formatPx(n: number): string {
  if (typeof n !== 'number' || !Number.isFinite(n)) {
    throw new Error('মান সঠিক সংখ্যা হতে হবে।');
  }
  if (Math.abs(n) >= 1e15) throw new Error('মান অনেক বড়।');
  const rounded = Number(n.toFixed(6));
  if (n !== 0 && rounded === 0) return n.toPrecision(2);
  return String(rounded);
}

/**
 * Build the box-shadow value, e.g. `10px 10px 20px 0px rgba(0, 0, 0, 0.25)`
 * or `inset 0px 2px 8px 0px rgba(0, 0, 0, 0.15)`. Throws on an invalid colour.
 */
export function buildBoxShadow(opts: BoxShadowOptions): string {
  if (typeof opts.inset !== 'boolean') throw new Error('ইনসেট সত্য বা মিথ্যা হতে হবে।');
  const rgba = hexToRgba(opts.color, opts.opacity);
  const parts = [
    formatPx(opts.offsetX) + 'px',
    formatPx(opts.offsetY) + 'px',
    formatPx(Math.max(0, opts.blur)) + 'px',
    formatPx(opts.spread) + 'px',
    rgba,
  ];
  return (opts.inset ? 'inset ' : '') + parts.join(' ');
}

/** The full CSS line, ready to paste: `box-shadow: <value>;` */
export function boxShadowCss(opts: BoxShadowOptions): string {
  return `box-shadow: ${buildBoxShadow(opts)};`;
}
