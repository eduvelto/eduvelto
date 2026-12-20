/**
 * Image conversion — shared canvas engine (Batch 3, 27 Nov 2026).
 *
 * Shared by jpg-to-png, png-to-jpg, webp-converter, image-rotate-flip,
 * image-filter, image-to-base64, image-color-picker, image-cropper,
 * image-watermark-maker, favicon-generator, meme-generator and
 * exif-viewer-remover. Only the Canvas / FileReader browser APIs are
 * used — no new library. All processing is 100% in the browser.
 *
 * The DOM parts (Image loading, canvas) are injectable through `deps`
 * so the pure geometry stays testable in Node without a DOM.
 */

import type { ImageDomDeps, MinimalCanvas } from './imageCompressor';
import { normalizeBanglaDigits } from './banglaDigits';

export type { ImageDomDeps, MinimalCanvas };

export type ImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export const IMAGE_FILTERS: Record<string, string> = {
  none: 'none',
  grayscale: 'grayscale(100%)',
  sepia: 'sepia(100%)',
  invert: 'invert(100%)',
  blur: 'blur(3px)',
  brightness: 'brightness(130%)',
  contrast: 'contrast(150%)',
  saturate: 'saturate(180%)',
  'hue-rotate': 'hue-rotate(90deg)',
  vintage: 'sepia(60%) contrast(110%) brightness(105%)',
  cold: 'hue-rotate(180deg) saturate(120%)',
  warm: 'sepia(30%) saturate(140%) brightness(105%)',
  'deep-fry': 'saturate(300%) contrast(160%) brightness(110%)',
};

/**
 * Filters that are NOT CSS filters: they pixelate by drawing the image
 * tiny and scaling it back up with smoothing off. blockDivisor scales
 * the block size with the image (block = clamp(round(min(w,h)/divisor),
 * minBlock, 64)). pixel-art additionally saturates the colours.
 * (pi7 image-tools build, 5 Dec 2026.)
 */
export const PIXEL_FILTERS: Record<string, { blockDivisor: number; minBlock: number; saturate: boolean }> = {
  pixelate: { blockDivisor: 60, minBlock: 6, saturate: false },
  'pixel-art': { blockDivisor: 30, minBlock: 12, saturate: true },
};

/** Pixel block size in px for a pixel filter at the given image size. Pure. */
export function pixelBlockSize(filterKey: string, width: number, height: number): number {
  const spec = PIXEL_FILTERS[filterKey];
  if (!spec) throw new Error(`Not a pixel filter: "${filterKey}"`);
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${width}x${height}`);
  }
  return Math.min(64, Math.max(spec.minBlock, Math.round(Math.min(width, height) / spec.blockDivisor)));
}

export const FILTER_LABELS: Record<string, { bn: string; en: string }> = {
  none: { bn: 'কোনো ফিল্টার নয়', en: 'No filter' },
  grayscale: { bn: 'সাদা-কালো', en: 'Black & white' },
  sepia: { bn: 'সেপিয়া', en: 'Sepia' },
  invert: { bn: 'উল্টো রং', en: 'Invert' },
  blur: { bn: 'ঝাপসা', en: 'Blur' },
  brightness: { bn: 'উজ্জ্বল', en: 'Brighter' },
  contrast: { bn: 'বিপরীততা বেশি', en: 'High contrast' },
  saturate: { bn: 'রং গাঢ়', en: 'Saturated' },
  'hue-rotate': { bn: 'রং ঘোরানো', en: 'Hue shift' },
  vintage: { bn: 'পুরোনো ছবি', en: 'Vintage' },
  cold: { bn: 'ঠান্ডা রং', en: 'Cold' },
  warm: { bn: 'উষ্ণ রং', en: 'Warm' },
  'deep-fry': { bn: 'ডিপ ফ্রাই', en: 'Deep fry' },
  pixelate: { bn: 'পিক্সেলেট', en: 'Pixelate' },
  'pixel-art': { bn: 'পিক্সেল আর্ট', en: 'Pixel art' },
};

/**
 * Throw unless the file is an image. An empty MIME type (common for
 * Android downloads) is accepted when the file name ends in a known
 * image extension — the decoder still has the final say.
 */
export function assertImageFile(file: unknown): asserts file is Blob {
  if (!(file instanceof Blob) || file.size === 0) {
    throw new Error('An image file is required (got an empty or missing file)');
  }
  if (typeof file.type === 'string' && file.type.startsWith('image/')) return;
  const name = (file as File).name;
  if (typeof name === 'string' && /\.(jpe?g|png|webp|avif|jfif|bmp|gif)$/i.test(name)) return;
  throw new Error(
    `Expected an image file, got "${(file as Blob).type || 'unknown type'}" — choose a JPG, PNG, WebP or similar image`,
  );
}

/** Real browser DOM deps: loadImage resolves the actual Image element. */
export function realImageDeps(): ImageDomDeps {
  return {
    loadImage: (file: Blob) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(url);
          resolve(img);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('Could not decode this image — it may be corrupt or in an unsupported format'));
        };
        img.src = url;
      }),
    createCanvas: (width: number, height: number): MinimalCanvas => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      return canvas as unknown as MinimalCanvas;
    },
  };
}

/** Output canvas size after rotating w×h by a multiple of 90°. Pure. */
export function computeRotatedDimensions(
  width: number,
  height: number,
  rotateDeg: number,
): { width: number; height: number } {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${width}x${height}`);
  }
  const norm = ((rotateDeg % 360) + 360) % 360;
  if (![0, 90, 180, 270].includes(norm)) {
    throw new Error(`Rotation must be 0, 90, 180 or 270 degrees, got ${rotateDeg}`);
  }
  return norm === 90 || norm === 270 ? { width: height, height: width } : { width, height };
}

/** Crop rectangle (source pixels) from fractional sliders 0..1. Pure. */
export function computeCropRect(
  width: number,
  height: number,
  crop: { x: number; y: number; w: number; h: number },
): { x: number; y: number; w: number; h: number } {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${width}x${height}`);
  }
  for (const [k, v] of Object.entries(crop)) {
    if (!Number.isFinite(v) || v < 0 || v > 1) {
      throw new Error(`Crop ${k} must be between 0 and 1, got ${v}`);
    }
  }
  if (crop.w <= 0 || crop.h <= 0) throw new Error('Crop width and height must be greater than 0');
  if (crop.x + crop.w > 1 || crop.y + crop.h > 1) {
    throw new Error('Crop area must stay inside the image');
  }
  return {
    x: Math.round(crop.x * width),
    y: Math.round(crop.y * height),
    w: Math.max(1, Math.round(crop.w * width)),
    h: Math.max(1, Math.round(crop.h * height)),
  };
}

/**
 * Largest centred crop (fractions 0..1) with a true aspect ratio
 * (width/height, e.g. 1 for square, 16/9 for wide) inside a
 * width×height image. Pure. Hand-check: square in 2000×1500 ->
 * { x: 0.125, y: 0, w: 0.75, h: 1 } (1500×1500 px); 16:9 in
 * 1000×1000 -> w 1, h 0.5625. (Depth-4, 17 Dec 2026: the cropper
 * presets used fixed fractions, so "Square (1:1)" was only square
 * on square photos.)
 */
export function cropForAspectRatio(
  width: number,
  height: number,
  ratio: number,
): { x: number; y: number; w: number; h: number } {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${width}x${height}`);
  }
  if (!Number.isFinite(ratio) || ratio <= 0) {
    throw new Error(`Aspect ratio must be a positive number, got ${ratio}`);
  }
  const imageRatio = width / height;
  if (ratio <= imageRatio) {
    const w = ratio / imageRatio;
    return { x: (1 - w) / 2, y: 0, w, h: 1 };
  }
  const h = imageRatio / ratio;
  return { x: 0, y: (1 - h) / 2, w: 1, h };
}

export interface ConvertOptions {
  format?: ImageMime;
  /** 0–1 (default 0.92). Ignored for PNG. */
  quality?: number;
  /** 0 / 90 / 180 / 270 clockwise (default 0). */
  rotateDeg?: number;
  flipH?: boolean;
  flipV?: boolean;
  /** Key of IMAGE_FILTERS or PIXEL_FILTERS (default 'none'). */
  filter?: string;
  /** Crop in fractions 0..1, applied before rotate/flip. */
  crop?: { x: number; y: number; w: number; h: number };
  /** Longest side cap in px (never upscales). */
  maxDimension?: number;
  /**
   * Solid border (frame) around the output: widthPx 0–200, colour as
   * #rrggbb. The output grows by 2×widthPx on each side. Default none.
   * (pi7 image-tools build, 5 Dec 2026.)
   */
  border?: { widthPx: number; color: string };
}

export interface ConvertResult {
  blob: Blob;
  width: number;
  height: number;
  format: ImageMime;
}

/**
 * Convert / rotate / flip / filter / crop an image via canvas.
 * The drawing itself needs a real 2d context, so `deps` must supply a
 * real canvas in the browser (realImageDeps()); in tests a fake canvas
 * records the calls.
 */
export async function convertImage(
  file: Blob,
  options: ConvertOptions = {},
  deps: ImageDomDeps = {},
): Promise<ConvertResult> {
  assertImageFile(file);
  const format = options.format ?? 'image/png';
  if (!(['image/jpeg', 'image/png', 'image/webp'] as string[]).includes(format)) {
    throw new Error(`format must be image/jpeg, image/png or image/webp, got ${format}`);
  }
  const quality = options.quality ?? 0.92;
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
    throw new Error(`quality must be between 0 (exclusive) and 1, got ${quality}`);
  }
  const rotateDeg = options.rotateDeg ?? 0;
  const filterKey = options.filter ?? 'none';
  const pixelSpec = PIXEL_FILTERS[filterKey];
  const filter = pixelSpec ? 'none' : IMAGE_FILTERS[filterKey];
  if (filter === undefined) throw new Error(`Unknown filter "${filterKey}"`);
  const borderW = options.border?.widthPx ?? 0;
  let borderColor = '#ffffff';
  if (options.border) {
    if (!Number.isInteger(borderW) || borderW < 0 || borderW > 200) {
      throw new Error(`Border width must be an integer between 0 and 200 px, got ${borderW}`);
    }
    // Throws on a bad hex colour — the border colour must be #rrggbb.
    hexToRgb(options.border.color);
    borderColor = options.border.color;
  }
  const loadImage = deps.loadImage ?? realImageDeps().loadImage!;
  const createCanvas = deps.createCanvas ?? realImageDeps().createCanvas!;
  const img = await loadImage(file);
  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;
  if (options.crop) {
    const r = computeCropRect(srcW, srcH, options.crop);
    sx = r.x; sy = r.y; sw = r.w; sh = r.h;
  }
  let { width, height } = computeRotatedDimensions(sw, sh, rotateDeg);
  if (options.maxDimension) {
    const scale = Math.min(1, options.maxDimension / Math.max(width, height));
    // Extreme aspect (10000x1) must not round a side to 0.
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }
  const canvasW = width + 2 * borderW;
  const canvasH = height + 2 * borderW;
  const canvas = createCanvas(canvasW, canvasH);
  type DrawCtx = {
    save: () => void;
    restore: () => void;
    translate: (x: number, y: number) => void;
    rotate: (r: number) => void;
    scale: (x: number, y: number) => void;
    drawImage: (...args: unknown[]) => void;
    filter?: string;
    fillStyle?: string;
    fillRect?: (x: number, y: number, w: number, h: number) => void;
    imageSmoothingEnabled?: boolean;
  };
  const ctx = canvas.getContext('2d') as unknown as DrawCtx | null;
  if (!ctx) throw new Error('Could not get a 2d canvas context to draw this image');
  // Border colour fills the whole canvas first; JPEG (no transparency)
  // paints white behind the image when there is no border.
  if (ctx.fillRect) {
    ctx.fillStyle = borderW > 0 ? borderColor : format === 'image/jpeg' ? '#ffffff' : '#00000000';
    ctx.fillRect(0, 0, canvasW, canvasH);
  }
  // Draw the (cropped, rotated, flipped, CSS-filtered) source onto a
  // canvas of exactly width x height, centred at (cx, cy).
  const drawSource = (target: DrawCtx, cx: number, cy: number, cssFilter: string): void => {
    target.save();
    if (cssFilter !== 'none') target.filter = cssFilter;
    target.translate(cx, cy);
    if (rotateDeg) target.rotate((rotateDeg * Math.PI) / 180);
    target.scale(options.flipH ? -1 : 1, options.flipV ? -1 : 1);
    target.drawImage(img, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);
    target.restore();
  };
  if (pixelSpec) {
    // Pixelate: render full-size to a temp canvas, shrink it to a tiny
    // canvas, then scale it back up with smoothing off — the blocks
    // stay crisp instead of blurring.
    const block = pixelBlockSize(filterKey, width, height);
    const temp = createCanvas(width, height);
    const tempCtx = temp.getContext('2d') as unknown as DrawCtx | null;
    if (!tempCtx) throw new Error('Could not get a 2d canvas context to draw this image');
    drawSource(tempCtx, width / 2, height / 2, pixelSpec.saturate ? 'saturate(180%)' : 'none');
    const tinyW = Math.max(1, Math.round(width / block));
    const tinyH = Math.max(1, Math.round(height / block));
    const tiny = createCanvas(tinyW, tinyH);
    const tinyCtx = tiny.getContext('2d') as unknown as DrawCtx | null;
    if (!tinyCtx) throw new Error('Could not get a 2d canvas context to draw this image');
    tinyCtx.drawImage(temp, 0, 0, tinyW, tinyH);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tiny, borderW, borderW, width, height);
    ctx.imageSmoothingEnabled = true;
  } else {
    drawSource(ctx, canvasW / 2, canvasH / 2, filter);
  }
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Canvas export failed for this image'))),
      format,
      quality,
    );
  });
  // Canvas silently falls back to PNG when the requested type is
  // unsupported (e.g. WebP encode on older Safari) — report the
  // blob's real type so downloads are never mislabelled.
  const actualFormat = (['image/jpeg', 'image/png', 'image/webp'] as string[]).includes(blob.type)
    ? (blob.type as ImageMime)
    : format;
  return { blob, width: canvasW, height: canvasH, format: actualFormat };
}

/** File -> data URL (data:image/...;base64,...). Works in browser and Node. */
export async function fileToDataUrl(file: Blob): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return `data:${file.type || 'application/octet-stream'};base64,${btoa(binary)}`;
}

/** Parse a data URL back into a Blob. Pure. */
export function dataUrlToBlob(dataUrl: string): Blob {
  // Allow RFC 2397 parameters (e.g. data:image/svg+xml;charset=utf-8,...)
  // before the optional ;base64 marker — the old regex rejected them.
  const match = /^data:([^;,]+)?((?:;[^;,]*)*),([\s\S]*)$/.exec(dataUrl.trim());
  if (!match) throw new Error('Not a valid data URL — it must start with "data:"');
  const mime = match[1] || 'application/octet-stream';
  const isBase64 = /(?:^|;)base64$/i.test(match[2]);
  const data = match[3];
  if (isBase64) {
    if (!/^[A-Za-z0-9+/=\s]*$/.test(data)) throw new Error('Not valid Base64 data');
    const binary = atob(data.replace(/\s/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }
  return new Blob([decodeURIComponent(data)], { type: mime });
}

/** Sniff an image MIME type from magic bytes (null if unknown). Pure.
 *  Used so a bare Base64 string is labelled by its real contents,
 *  not assumed PNG. */
export function sniffImageMime(bytes: Uint8Array): string | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return 'image/gif';
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) return 'image/webp';
  if (bytes.length >= 2 && bytes[0] === 0x42 && bytes[1] === 0x4d) return 'image/bmp';
  const head = new TextDecoder().decode(bytes.subarray(0, 256)).trimStart().toLowerCase();
  if (head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'))) return 'image/svg+xml';
  return null;
}

/** Is this string plausible Base64 (ignoring whitespace)? Pure. */
export function looksLikeBase64(text: string): boolean {
  const clean = text.trim().replace(/\s/g, '');
  return clean.length > 0 && clean.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(clean);
}

// ---- Colour helpers (image-color-picker) ----

/** [r,g,b] 0–255 -> "#rrggbb". Pure. */
export function rgbToHex(r: number, g: number, b: number): string {
  for (const [name, v] of [['r', r], ['g', g], ['b', b]] as const) {
    if (!Number.isInteger(v) || v < 0 || v > 255) {
      throw new Error(`${name} must be an integer between 0 and 255, got ${v}`);
    }
  }
  const hex = (v: number): string => v.toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

/** "#rrggbb" (or "#rgb") -> {r,g,b}. Pure. */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = normalizeBanglaDigits(hex.trim()).replace(/^#/, '');
  if (!/^[0-9a-fA-F]{3}$/.test(clean) && !/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Not a valid hex colour: "${hex}" (use #rrggbb)`);
  }
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

/**
 * Map a click inside a `background-size: contain` box to natural image
 * pixel coordinates. The drawn image is letterboxed, so clicks in the
 * empty bands return null instead of a wrong edge pixel. Pure.
 */
export function containPickPoint(
  clickX: number, clickY: number,
  boxW: number, boxH: number,
  naturalW: number, naturalH: number,
): { x: number; y: number } | null {
  if (!(boxW > 0 && boxH > 0 && naturalW > 0 && naturalH > 0)) return null;
  const scale = Math.min(boxW / naturalW, boxH / naturalH);
  const drawnW = naturalW * scale;
  const drawnH = naturalH * scale;
  const offX = (boxW - drawnW) / 2;
  const offY = (boxH - drawnH) / 2;
  const px = clickX - offX;
  const py = clickY - offY;
  if (px < 0 || py < 0 || px >= drawnW || py >= drawnH) return null;
  return {
    x: Math.min(naturalW - 1, Math.floor(px / scale)),
    y: Math.min(naturalH - 1, Math.floor(py / scale)),
  };
}

/** [r,g,b] -> {h 0–360, s 0–100, l 0–100}. Pure. */
export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}
