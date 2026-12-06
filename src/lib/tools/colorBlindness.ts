// Eduvelto — Color Blindness Simulator engine (Design batch, 6 Dec 2026,
// PrintxPDF replication). Shows how an image looks to people with
// protanopia, deuteranopia, tritanopia and achromatopsia. Each pixel
// is converted to linear light and passed through the full-severity
// matrices from Machado, Oliveira and Fernandes (2009); achromatopsia
// uses the standard luminance weights. Transparent areas keep their
// transparency — only the colours change. Pure functions only — no
// DOM, no browser APIs (the page feeds canvas ImageData through
// simulatePixels).

export type BlindnessType = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

export const BLINDNESS_TYPES: BlindnessType[] = ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'];

/** Full-severity Machado et al. (2009) matrices, applied in linear light. */
const MATRICES: Record<Exclude<BlindnessType, 'achromatopsia'>, number[][]> = {
  protanopia: [
    [0.567, 0.433, 0],
    [0.558, 0.442, 0],
    [0, 0.242, 0.758],
  ],
  deuteranopia: [
    [0.625, 0.375, 0],
    [0.7, 0.3, 0],
    [0, 0.3, 0.7],
  ],
  tritanopia: [
    [0.95, 0.05, 0],
    [0, 0.433, 0.567],
    [0, 0.475, 0.525],
  ],
};

/** Standard luminance weights (used for achromatopsia). */
const LUMINANCE: [number, number, number] = [0.2126, 0.7152, 0.0722];

function srgbToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgb255(c: number): number {
  const v = Math.max(0, Math.min(1, c));
  const s = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return Math.round(s * 255);
}

/** Simulate one pixel. Returns [r, g, b] in 0..255. */
export function simulatePixel(r: number, g: number, b: number, type: BlindnessType): [number, number, number] {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  if (type === 'achromatopsia') {
    const y = LUMINANCE[0] * lr + LUMINANCE[1] * lg + LUMINANCE[2] * lb;
    const v = linearToSrgb255(y);
    return [v, v, v];
  }
  const m = MATRICES[type];
  const outR = m[0][0] * lr + m[0][1] * lg + m[0][2] * lb;
  const outG = m[1][0] * lr + m[1][1] * lg + m[1][2] * lb;
  const outB = m[2][0] * lr + m[2][1] * lg + m[2][2] * lb;
  return [linearToSrgb255(outR), linearToSrgb255(outG), linearToSrgb255(outB)];
}

/**
 * Simulate a whole image: `data` is RGBA bytes (as from canvas
 * ImageData), length a multiple of 4. Returns a new
 * Uint8ClampedArray with the same length; the alpha channel is
 * copied unchanged.
 */
export function simulatePixels(data: ArrayLike<number>, type: BlindnessType): Uint8ClampedArray<ArrayBuffer> {
  if (data.length % 4 !== 0) throw new Error('ছবির ডেটা RGBA বাইট হতে হবে।');
  const out = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = simulatePixel(data[i], data[i + 1], data[i + 2], type);
    out[i] = r;
    out[i + 1] = g;
    out[i + 2] = b;
    out[i + 3] = data[i + 3];
  }
  return out;
}
