// Eduvelto — Color Shades Generator engine (Design batch, 6 Dec 2026,
// PrintxPDF replication). Turns one colour into an eleven-step scale
// from 50 to 950, like a Tailwind palette. Steps are spaced evenly in
// OKLCH (lightness the way eyes see it): the base colour is kept
// exactly at the step you choose, lighter steps mix toward white and
// darker steps toward black, with colourfulness eased off near white
// and black so every step stays inside the sRGB range.
// Pure functions only — no DOM, no browser APIs — unit-testable in Node.

export const SHADE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

export interface ShadeStep {
  step: number;
  hex: string;
}

export interface Oklch {
  /** Lightness 0..1. */
  l: number;
  /** Chroma >= 0. */
  c: number;
  /** Hue in degrees 0..360. */
  h: number;
}

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/** Parse a #rgb or #rrggbb hex string (leading # optional). Returns null when invalid. */
export function parseHexColor(hex: string): Rgb | null {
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

export function rgbToHex(r: number, g: number, b: number): string {
  const part = (v: number): string => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${part(r)}${part(g)}${part(b)}`;
}

function srgbToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgb255(c: number): number {
  const v = Math.max(0, Math.min(1, c));
  const s = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return Math.round(s * 255);
}

/** sRGB hex -> OKLCH. Returns null for an invalid hex string. */
export function hexToOklch(hex: string): Oklch | null {
  const rgb = parseHexColor(hex);
  if (!rgb) return null;
  const r = srgbToLinear(rgb.r);
  const g = srgbToLinear(rgb.g);
  const b = srgbToLinear(rgb.b);
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  const lRoot = Math.cbrt(l);
  const mRoot = Math.cbrt(m);
  const sRoot = Math.cbrt(s);
  const L = 0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot;
  const a = 1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot;
  const b2 = 0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot;
  const c = Math.sqrt(a * a + b2 * b2);
  let h = (Math.atan2(b2, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c, h: c < 0.0001 ? 0 : h };
}

function oklchToLinearRgb(l: number, c: number, h: number): [number, number, number] {
  const hRad = (h * Math.PI) / 180;
  const a = c * Math.cos(hRad);
  const b = c * Math.sin(hRad);
  const lRoot = l + 0.3963377774 * a + 0.2158037573 * b;
  const mRoot = l - 0.1055613458 * a - 0.0638541728 * b;
  const sRoot = l - 0.0894841775 * a - 1.291485548 * b;
  const l3 = lRoot * lRoot * lRoot;
  const m3 = mRoot * mRoot * mRoot;
  const s3 = sRoot * sRoot * sRoot;
  const r = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const b2 = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;
  return [r, g, b2];
}

/** OKLCH -> sRGB hex, pulling the chroma down until the colour fits the sRGB gamut. */
export function oklchToHex(l: number, c: number, h: number): string {
  let chroma = c;
  let rgb = oklchToLinearRgb(l, chroma, h);
  if (rgb.some((v) => v < -0.0001 || v > 1.0001)) {
    // Binary-search the largest chroma that stays in gamut.
    let low = 0;
    let high = chroma;
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      const trial = oklchToLinearRgb(l, mid, h);
      if (trial.every((v) => v >= -0.0001 && v <= 1.0001)) low = mid;
      else high = mid;
    }
    chroma = low;
    rgb = oklchToLinearRgb(l, chroma, h);
  }
  return rgbToHex(linearToSrgb255(rgb[0]), linearToSrgb255(rgb[1]), linearToSrgb255(rgb[2]));
}

/**
 * Build the eleven-step scale. `baseStep` is where the input colour
 * sits unchanged (default 500). Steps lighter than the base move
 * toward white (L 0.97 at step 50); darker steps move toward black
 * (L 0.20 at step 950). Chroma eases off as a step moves away from
 * the base, so the palest and darkest steps stay in gamut instead of
 * shifting hue. Throws on an invalid hex or an unknown base step.
 */
export function generateShades(baseHex: string, baseStep = 500): ShadeStep[] {
  const base = hexToOklch(baseHex);
  if (!base) throw new Error('সঠিক হেক্স রং দিন, যেমন #2563eb।');
  const baseIndex = SHADE_STEPS.indexOf(baseStep as (typeof SHADE_STEPS)[number]);
  if (baseIndex === -1) throw new Error('বেজ ধাপ 50 থেকে 950-এর মধ্যে হতে হবে।');
  // Ends never cross the base lightness, so the scale stays monotonic
  // even for a white or black base colour placed mid-scale.
  const lightEnd = Math.max(0.97, base.l);
  const darkEnd = Math.min(0.2, base.l);
  return SHADE_STEPS.map((step, i) => {
    if (i === baseIndex) {
      const parsed = parseHexColor(baseHex)!;
      return { step, hex: rgbToHex(parsed.r, parsed.g, parsed.b) };
    }
    let targetL: number;
    if (i < baseIndex) {
      const t = (baseIndex - i) / baseIndex;
      targetL = base.l + (lightEnd - base.l) * t;
    } else {
      const t = (i - baseIndex) / (SHADE_STEPS.length - 1 - baseIndex);
      targetL = base.l + (darkEnd - base.l) * t;
    }
    // Ease chroma off near white and black; never below 20% of the base.
    const chromaScale = Math.max(0.2, 1 - 0.55 * Math.abs(targetL - base.l));
    return { step, hex: oklchToHex(targetL, base.c * chromaScale, base.h) };
  });
}

/** The scale as a :root block of CSS variables, --<name>-50 .. --<name>-950. */
export function shadesToCss(variableName: string, shades: ShadeStep[]): string {
  const name = variableName.trim().replace(/[^a-zA-Z0-9-_]/g, '') || 'color';
  const lines = shades.map((s) => `  --${name}-${s.step}: ${s.hex};`);
  return `:root {\n${lines.join('\n')}\n}`;
}

/** Relative luminance of a hex colour (0..1), for ordering checks. */
export function hexLuminance(hex: string): number {
  const rgb = parseHexColor(hex);
  if (!rgb) return 0;
  const lin = (c: number): number => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(rgb.r) + 0.7152 * lin(rgb.g) + 0.0722 * lin(rgb.b);
}
