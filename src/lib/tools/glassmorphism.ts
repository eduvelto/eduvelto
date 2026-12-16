// Eduvelto — Glassmorphism Generator engine (Design batch, 6 Dec 2026,
// PrintxPDF replication). Builds the frosted-glass CSS: a
// semi-transparent fill, backdrop-filter blur (with the -webkit-
// prefixed line for older Safari), a light border, corner radius and
// an optional soft shadow. The blur only shows when something
// colourful sits behind the card. Pure functions only — no DOM, no
// browser APIs.

import { hexToRgba } from './boxShadow';

export interface GlassOptions {
  /** Glass colour as a hex string (white is the classic choice). */
  color: string;
  /** Fill opacity 0..1. */
  opacity: number;
  /** Backdrop blur in px. */
  blurPx: number;
  /** Border opacity 0..1 (a faint border catches the light). */
  borderOpacity: number;
  /** Border width in px. */
  borderWidthPx: number;
  /** Corner radius in px. */
  radiusPx: number;
  /** Add a soft drop shadow under the card. */
  shadow: boolean;
}

export interface GlassStyle {
  background: string;
  backdropFilter: string;
  WebkitBackdropFilter: string;
  border: string;
  borderRadius: string;
  boxShadow: string;
}

function formatNum(n: number): string {
  if (!Number.isFinite(n)) throw new Error('মান সঠিক সংখ্যা হতে হবে।');
  return Number(n.toFixed(2)).toString();
}

/**
 * The live preview style for the glass card. Throws on an invalid colour.
 */
export function glassStyle(opts: GlassOptions): GlassStyle {
  const background = hexToRgba(opts.color, opts.opacity);
  const border = `${formatNum(Math.max(0, opts.borderWidthPx))}px solid ${hexToRgba(opts.color, opts.borderOpacity)}`;
  const blur = `blur(${formatNum(Math.max(0, opts.blurPx))}px)`;
  return {
    background,
    backdropFilter: blur,
    WebkitBackdropFilter: blur,
    border,
    borderRadius: `${formatNum(Math.max(0, opts.radiusPx))}px`,
    boxShadow: opts.shadow ? '0 8px 32px rgba(0, 0, 0, 0.15)' : 'none',
  };
}

/**
 * The full CSS block for the card, ready to paste. Throws on an
 * invalid colour.
 */
export function buildGlassCss(opts: GlassOptions): string {
  const style = glassStyle(opts);
  const lines = [
    `background: ${style.background};`,
    `backdrop-filter: ${style.backdropFilter};`,
    `-webkit-backdrop-filter: ${style.WebkitBackdropFilter};`,
    `border: ${style.border};`,
    `border-radius: ${style.borderRadius};`,
  ];
  if (opts.shadow) lines.push(`box-shadow: ${style.boxShadow};`);
  return lines.join('\n');
}
