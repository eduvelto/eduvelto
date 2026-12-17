// Eduvelto — Photo to Sketch tool logic (6 Dec 2026, Images batch).
//
// A classic darkroom-style colour-dodge sketch: the photo is turned
// grey, blended with an inverted and blurred copy of itself using
// colour dodge — flat areas turn white like paper and only edges
// remain as pencil-like lines. It is a fixed filter, not AI: the
// same photo and settings always give the same sketch. Small blur
// gives fine pencil lines, larger blur gives broad shading; raising
// the darkness makes bolder lines. The result is greyscale, like a
// pencil drawing. Pure pixel math — no DOM — so it is unit-testable
// in Node; the page draws the photo to a canvas and passes the
// ImageData here.

export const SKETCH_MIN_BLUR = 1;
export const SKETCH_MAX_BLUR = 20;
export const SKETCH_MIN_DARKNESS = 0.5;
export const SKETCH_MAX_DARKNESS = 2;

export function validateSketchOptions(blurRadius: number, darkness: number): void {
  if (!Number.isFinite(blurRadius) || blurRadius < SKETCH_MIN_BLUR || blurRadius > SKETCH_MAX_BLUR) {
    throw new Error(`Sketch softness must be ${SKETCH_MIN_BLUR}–${SKETCH_MAX_BLUR}`);
  }
  if (!Number.isFinite(darkness) || darkness < SKETCH_MIN_DARKNESS || darkness > SKETCH_MAX_DARKNESS) {
    throw new Error(`Sketch darkness must be ${SKETCH_MIN_DARKNESS}–${SKETCH_MAX_DARKNESS}`);
  }
}

/** Rec. 601 greyscale, one float per pixel. */
export function toGrayscale(data: Uint8ClampedArray, width: number, height: number): Float32Array {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new Error('Image size must be positive whole pixels');
  }
  if (data.length !== width * height * 4) throw new Error('Pixel data does not match the image size');
  const gray = new Float32Array(width * height);
  for (let i = 0; i < width * height; i += 1) {
    const o = i * 4;
    // Composite over white paper first: a transparent pixel stores
    // RGB 0,0,0, which read as solid black and drew false lines
    // around cut-out subjects (depth13).
    const a = data[o + 3] / 255;
    const r = data[o] * a + 255 * (1 - a);
    const g = data[o + 1] * a + 255 * (1 - a);
    const b = data[o + 2] * a + 255 * (1 - a);
    gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }
  return gray;
}

/**
 * Separable box blur on a single-channel image, with clamped edges.
 * Two passes (horizontal then vertical) keep it fast even at large
 * radii. Pure.
 */
export function boxBlurGray(src: Float32Array, width: number, height: number, radius: number): Float32Array {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 || src.length !== width * height) {
    throw new Error('Pixel data does not match the image size');
  }
  if (!Number.isFinite(radius) || radius < 0) throw new Error('Blur radius must be a non-negative number');
  const r = Math.floor(radius);
  if (r === 0) return Float32Array.from(src);
  const tmp = new Float32Array(width * height);
  const out = new Float32Array(width * height);
  const window = 2 * r + 1;
  for (let y = 0; y < height; y += 1) {
    let sum = 0;
    for (let x = -r; x <= r; x += 1) sum += src[y * width + clamp(x, 0, width - 1)];
    for (let x = 0; x < width; x += 1) {
      tmp[y * width + x] = sum / window;
      sum += src[y * width + clamp(x + r + 1, 0, width - 1)] - src[y * width + clamp(x - r, 0, width - 1)];
    }
  }
  for (let x = 0; x < width; x += 1) {
    let sum = 0;
    for (let y = -r; y <= r; y += 1) sum += tmp[clamp(y, 0, height - 1) * width + x];
    for (let y = 0; y < height; y += 1) {
      out[y * width + x] = sum / window;
      sum += tmp[clamp(y + r + 1, 0, height - 1) * width + x] - tmp[clamp(y - r, 0, height - 1) * width + x];
    }
  }
  return out;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/** Colour dodge: base brightened by blend; blend 255 (white) stays white. */
export function colorDodge(base: number, blend: number): number {
  if (!Number.isFinite(base) || !Number.isFinite(blend)) return 255;
  if (blend >= 255) return 255;
  return Math.min(255, (base * 255) / (255 - blend));
}

/**
 * Turn RGBA image data into a pencil sketch, in place. The alpha
 * channel is kept; RGB becomes the greyscale sketch value.
 */
export function sketchImageData(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  blurRadius: number,
  darkness: number,
): void {
  validateSketchOptions(blurRadius, darkness);
  const gray = toGrayscale(data, width, height);
  const inverted = new Float32Array(gray.length);
  for (let i = 0; i < gray.length; i += 1) inverted[i] = 255 - gray[i];
  const blurred = boxBlurGray(inverted, width, height, blurRadius);
  for (let i = 0; i < gray.length; i += 1) {
    const dodged = colorDodge(gray[i], blurred[i]);
    // Darkness > 1 pulls mid-tones toward black for bolder lines.
    const darkened = 255 - (255 - dodged) * darkness;
    const v = Math.round(clamp(darkened, 0, 255));
    const o = i * 4;
    data[o] = v;
    data[o + 1] = v;
    data[o + 2] = v;
  }
}
