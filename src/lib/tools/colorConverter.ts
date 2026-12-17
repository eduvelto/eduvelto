/**
 * Color Converter — HEX / RGB / HSL / CMYK. Pure functions, no DOM.
 * Values are rounded to whole numbers except HSL saturation/lightness
 * (one decimal) — the UI shows the exact formulas.
 */
export interface Rgb { r: number; g: number; b: number; }
export interface Hsl { h: number; s: number; l: number; }
export interface Cmyk { c: number; m: number; y: number; k: number; }
export interface ColorAll { hex: string; rgb: Rgb; hsl: Hsl; cmyk: Cmyk; /** 0–1, present only when the input carried transparency. */ alpha?: number; }

export function parseHex(input: string): Rgb | null {
  const hex = input.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(hex)) return null;
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 1000) / 10 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  // 359.6° rounds to 360 — report it as 0, the same hue.
  return { h: Math.round(h) % 360, s: Math.round(s * 1000) / 10, l: Math.round(l * 1000) / 10 };
}

export function hslToRgb({ h: rawH, s, l }: Hsl): Rgb {
  // Hue wraps around the circle; saturation/lightness clamp to 0–100.
  const h = ((rawH % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let rn = 0;
  let gn = 0;
  let bn = 0;
  if (h < 60) [rn, gn, bn] = [c, x, 0];
  else if (h < 120) [rn, gn, bn] = [x, c, 0];
  else if (h < 180) [rn, gn, bn] = [0, c, x];
  else if (h < 240) [rn, gn, bn] = [0, x, c];
  else if (h < 300) [rn, gn, bn] = [x, 0, c];
  else [rn, gn, bn] = [c, 0, x];
  return { r: Math.round((rn + m) * 255), g: Math.round((gn + m) * 255), b: Math.round((bn + m) * 255) };
}

export function rgbToCmyk({ r, g, b }: Rgb): Cmyk {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  const round = (v: number) => Math.round(v * 100);
  return {
    c: round((1 - rn - k) / (1 - k)),
    m: round((1 - gn - k) / (1 - k)),
    y: round((1 - bn - k) / (1 - k)),
    k: round(k),
  };
}

export function cmykToRgb({ c, m, y, k }: Cmyk): Rgb {
  return {
    r: Math.round(255 * (1 - c / 100) * (1 - k / 100)),
    g: Math.round(255 * (1 - m / 100) * (1 - k / 100)),
    b: Math.round(255 * (1 - y / 100) * (1 - k / 100)),
  };
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
function latinDigits(s: string): string {
  return s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** Alpha from "0.5" or "50%"; null when absent, NaN when out of range. */
function parseAlpha(raw: string | undefined): number | null {
  if (raw === undefined) return null;
  const v = raw.endsWith('%') ? Number(raw.slice(0, -1)) / 100 : Number(raw);
  return v >= 0 && v <= 1 ? Math.round(v * 100) / 100 : NaN;
}

export interface ParsedColor { rgb: Rgb; alpha?: number; }

/**
 * Accepts HEX (3/4/6/8 digits), rgb()/rgba() and hsl()/hsla() in both
 * comma and modern space/slash syntax, percentage RGB channels,
 * cmyk(), and Bangla digits in the numeric forms.
 */
export function parseColorFull(input: string): ParsedColor | null {
  const trimmed = latinDigits(input.trim());
  const hexDigits = trimmed.replace(/^#/, '');
  if (/^[0-9a-fA-F]{4}$|^[0-9a-fA-F]{8}$/.test(hexDigits)) {
    const rgb = parseHex(hexDigits.slice(0, hexDigits.length === 4 ? 3 : 6));
    if (!rgb) return null;
    const aHex = hexDigits.length === 4 ? hexDigits[3] + hexDigits[3] : hexDigits.slice(6, 8);
    return { rgb, alpha: Math.round((parseInt(aHex, 16) / 255) * 100) / 100 };
  }
  const hex = parseHex(trimmed);
  if (hex) return { rgb: hex };
  const rgbMatch = /^rgba?\(\s*(\d+(?:\.\d+)?%?)[\s,]+(\d+(?:\.\d+)?%?)[\s,]+(\d+(?:\.\d+)?%?)(?:\s*(?:,|\/)\s*(\d+(?:\.\d+)?%?))?\s*\)$/i.exec(trimmed);
  if (rgbMatch) {
    const channel = (raw: string) => (raw.endsWith('%') ? (Number(raw.slice(0, -1)) / 100) * 255 : Number(raw));
    const [r, g, b] = [channel(rgbMatch[1]), channel(rgbMatch[2]), channel(rgbMatch[3])];
    const alpha = parseAlpha(rgbMatch[4]);
    if (![r, g, b].every((v) => v >= 0 && v <= 255) || Number.isNaN(alpha)) return null;
    const rgb = { r: Math.round(r), g: Math.round(g), b: Math.round(b) };
    return alpha === null ? { rgb } : { rgb, alpha };
  }
  const hslMatch = /^hsla?\(\s*(-?\d+(?:\.\d+)?)(?:deg)?[\s,]+(\d+(?:\.\d+)?)%[\s,]+(\d+(?:\.\d+)?)%(?:\s*(?:,|\/)\s*(\d+(?:\.\d+)?%?))?\s*\)$/i.exec(trimmed);
  if (hslMatch) {
    const [h, s, l] = [Number(hslMatch[1]), Number(hslMatch[2]), Number(hslMatch[3])];
    const alpha = parseAlpha(hslMatch[4]);
    if (s > 100 || l > 100 || Number.isNaN(alpha)) return null;
    const rgb = hslToRgb({ h, s, l });
    return alpha === null ? { rgb } : { rgb, alpha };
  }
  const cmykMatch = /^cmyk\(\s*(\d+(?:\.\d+)?)%?[\s,]+(\d+(?:\.\d+)?)%?[\s,]+(\d+(?:\.\d+)?)%?[\s,]+(\d+(?:\.\d+)?)%?\s*\)$/i.exec(trimmed);
  if (cmykMatch) {
    const [c, m, y, k] = [Number(cmykMatch[1]), Number(cmykMatch[2]), Number(cmykMatch[3]), Number(cmykMatch[4])];
    if (![c, m, y, k].every((v) => v >= 0 && v <= 100)) return null;
    return { rgb: cmykToRgb({ c, m, y, k }) };
  }
  return null;
}

export function parseColorInput(input: string): Rgb | null {
  return parseColorFull(input)?.rgb ?? null;
}

export function convertColor(input: string): ColorAll | null {
  const parsed = parseColorFull(input);
  if (!parsed) return null;
  const { rgb, alpha } = parsed;
  const all: ColorAll = { hex: rgbToHex(rgb), rgb, hsl: rgbToHsl(rgb), cmyk: rgbToCmyk(rgb) };
  if (alpha !== undefined) all.alpha = alpha;
  return all;
}

export function rgbString(rgb: Rgb): string {
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
}
export function hslString(hsl: Hsl): string {
  return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
}
export function cmykString(cmyk: Cmyk): string {
  return `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`;
}
