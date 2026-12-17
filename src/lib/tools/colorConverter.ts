/**
 * Color Converter — HEX / RGB / HSL / CMYK. Pure functions, no DOM.
 * Values are rounded to whole numbers except HSL saturation/lightness
 * (one decimal) — the UI shows the exact formulas.
 */
export interface Rgb { r: number; g: number; b: number; }
export interface Hsl { h: number; s: number; l: number; }
export interface Cmyk { c: number; m: number; y: number; k: number; }
export interface ColorAll { hex: string; rgb: Rgb; hsl: Hsl; cmyk: Cmyk; /** 0–1, present only when the input carried transparency. */ alpha?: number; /** CSS colour name when the colour has an exact one. */ name?: string; }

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

/**
 * The CSS named colours (CSS Color 4 keyword list, incl. rebeccapurple
 * and the gray/grey spelling pairs). `transparent` is a separate
 * keyword — black at alpha 0 — handled in parseColorFull.
 */
export const NAMED_COLORS: Record<string, string> = {
  aliceblue: '#f0f8ff', antiquewhite: '#faebd7', aqua: '#00ffff', aquamarine: '#7fffd4',
  azure: '#f0ffff', beige: '#f5f5dc', bisque: '#ffe4c4', black: '#000000',
  blanchedalmond: '#ffebcd', blue: '#0000ff', blueviolet: '#8a2be2', brown: '#a52a2a',
  burlywood: '#deb887', cadetblue: '#5f9ea0', chartreuse: '#7fff00', chocolate: '#d2691e',
  coral: '#ff7f50', cornflowerblue: '#6495ed', cornsilk: '#fff8dc', crimson: '#dc143c',
  cyan: '#00ffff', darkblue: '#00008b', darkcyan: '#008b8b', darkgoldenrod: '#b8860b',
  darkgray: '#a9a9a9', darkgreen: '#006400', darkgrey: '#a9a9a9', darkkhaki: '#bdb76b',
  darkmagenta: '#8b008b', darkolivegreen: '#556b2f', darkorange: '#ff8c00', darkorchid: '#9932cc',
  darkred: '#8b0000', darksalmon: '#e9967a', darkseagreen: '#8fbc8f', darkslateblue: '#483d8b',
  darkslategray: '#2f4f4f', darkslategrey: '#2f4f4f', darkturquoise: '#00ced1', darkviolet: '#9400d3',
  deeppink: '#ff1493', deepskyblue: '#00bfff', dimgray: '#696969', dimgrey: '#696969',
  dodgerblue: '#1e90ff', firebrick: '#b22222', floralwhite: '#fffaf0', forestgreen: '#228b22',
  fuchsia: '#ff00ff', gainsboro: '#dcdcdc', ghostwhite: '#f8f8ff', gold: '#ffd700',
  goldenrod: '#daa520', gray: '#808080', green: '#008000', greenyellow: '#adff2f',
  grey: '#808080', honeydew: '#f0fff0', hotpink: '#ff69b4', indianred: '#cd5c5c',
  indigo: '#4b0082', ivory: '#fffff0', khaki: '#f0e68c', lavender: '#e6e6fa',
  lavenderblush: '#fff0f5', lawngreen: '#7cfc00', lemonchiffon: '#fffacd', lightblue: '#add8e6',
  lightcoral: '#f08080', lightcyan: '#e0ffff', lightgoldenrodyellow: '#fafad2', lightgray: '#d3d3d3',
  lightgreen: '#90ee90', lightgrey: '#d3d3d3', lightpink: '#ffb6c1', lightsalmon: '#ffa07a',
  lightseagreen: '#20b2aa', lightskyblue: '#87cefa', lightslategray: '#778899', lightslategrey: '#778899',
  lightsteelblue: '#b0c4de', lightyellow: '#ffffe0', lime: '#00ff00', limegreen: '#32cd32',
  linen: '#faf0e6', magenta: '#ff00ff', maroon: '#800000', mediumaquamarine: '#66cdaa',
  mediumblue: '#0000cd', mediumorchid: '#ba55d3', mediumpurple: '#9370db', mediumseagreen: '#3cb371',
  mediumslateblue: '#7b68ee', mediumspringgreen: '#00fa9a', mediumturquoise: '#48d1cc', mediumvioletred: '#c71585',
  midnightblue: '#191970', mintcream: '#f5fffa', mistyrose: '#ffe4e1', moccasin: '#ffe4b5',
  navajowhite: '#ffdead', navy: '#000080', oldlace: '#fdf5e6', olive: '#808000',
  olivedrab: '#6b8e23', orange: '#ffa500', orangered: '#ff4500', orchid: '#da70d6',
  palegoldenrod: '#eee8aa', palegreen: '#98fb98', paleturquoise: '#afeeee', palevioletred: '#db7093',
  papayawhip: '#ffefd5', peachpuff: '#ffdab9', peru: '#cd853f', pink: '#ffc0cb',
  plum: '#dda0dd', powderblue: '#b0e0e6', purple: '#800080', rebeccapurple: '#663399',
  red: '#ff0000', rosybrown: '#bc8f8f', royalblue: '#4169e1', saddlebrown: '#8b4513',
  salmon: '#fa8072', sandybrown: '#f4a460', seagreen: '#2e8b57', seashell: '#fff5ee',
  sienna: '#a0522d', silver: '#c0c0c0', skyblue: '#87ceeb', slateblue: '#6a5acd',
  slategray: '#708090', slategrey: '#708090', snow: '#fffafa', springgreen: '#00ff7f',
  steelblue: '#4682b4', tan: '#d2b48c', teal: '#008080', thistle: '#d8bfd8',
  tomato: '#ff6347', turquoise: '#40e0d0', violet: '#ee82ee', wheat: '#f5deb3',
  white: '#ffffff', whitesmoke: '#f5f5f5', yellow: '#ffff00', yellowgreen: '#9acd32',
};

/** Exact CSS name for an RGB triple, when one exists. */
export function colorName(rgb: Rgb): string | undefined {
  const hex = rgbToHex(rgb);
  return Object.keys(NAMED_COLORS).find((name) => NAMED_COLORS[name] === hex);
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

export interface ParsedColor { rgb: Rgb; alpha?: number; name?: string; }

/**
 * Accepts HEX (3/4/6/8 digits), rgb()/rgba() and hsl()/hsla() in both
 * comma and modern space/slash syntax, percentage RGB channels,
 * cmyk(), CSS named colours (red, rebeccapurple, transparent), and
 * Bangla digits in the numeric forms.
 */
export function parseColorFull(input: string): ParsedColor | null {
  const trimmed = latinDigits(input.trim());
  const keyword = trimmed.toLowerCase();
  if (keyword === 'transparent') return { rgb: { r: 0, g: 0, b: 0 }, alpha: 0, name: 'transparent' };
  if (Object.prototype.hasOwnProperty.call(NAMED_COLORS, keyword)) {
    const rgb = parseHex(NAMED_COLORS[keyword]);
    if (rgb) return { rgb, name: keyword };
  }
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
  // The typed name wins (cyan stays cyan); otherwise an exact match.
  const name = parsed.name ?? (alpha === undefined || alpha === 1 ? colorName(rgb) : undefined);
  if (name) all.name = name;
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
