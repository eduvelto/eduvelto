// Eduvelto — Text Shadow Generator engine (Design batch, 6 Dec 2026,
// PrintxPDF replication). Builds one CSS text-shadow value from
// offset, blur, colour and opacity. Unlike box-shadow there is no
// spread value. Colour + opacity are combined into a single rgba()
// value ready to paste. Pure functions only — no DOM, no browser APIs.

import { hexToRgba, formatPx } from './boxShadow';

export interface TextShadowOptions {
  /** Horizontal offset in px (negative moves left). */
  offsetX: number;
  /** Vertical offset in px (negative moves up). */
  offsetY: number;
  /** Blur radius in px (>= 0). */
  blur: number;
  /** Shadow colour as a hex string. */
  color: string;
  /** Opacity 0..1. */
  opacity: number;
}

/**
 * Build the text-shadow value, e.g. `2px 2px 4px rgba(0, 0, 0, 0.5)`.
 * Throws on an invalid colour.
 */
export function buildTextShadow(opts: TextShadowOptions): string {
  const rgba = hexToRgba(opts.color, opts.opacity);
  return `${formatPx(opts.offsetX)}px ${formatPx(opts.offsetY)}px ${formatPx(Math.max(0, opts.blur))}px ${rgba}`;
}

/** The full CSS line, ready to paste: `text-shadow: <value>;` */
export function textShadowCss(opts: TextShadowOptions): string {
  return `text-shadow: ${buildTextShadow(opts)};`;
}
