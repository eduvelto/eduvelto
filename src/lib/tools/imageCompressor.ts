import { effectiveTargetBytes } from './targetSize';

/**
 * Image Compressor — pure logic (Tool #11), canvas-based.
 *
 * Draws the image onto a canvas at a chosen max dimension and exports it
 * as JPEG/WebP at a chosen quality. No new library: only the Canvas API.
 * All processing is 100% in the browser: the file never leaves the device.
 *
 * The DOM parts (Image loading, canvas) are injectable through `deps` so
 * the wiring stays testable in a Node test run without a DOM; in the app
 * the defaults use `document` / `URL.createObjectURL`.
 */

export interface ImageCompressionOptions {
  /** Longest side is scaled down to this many px (default 1920). No upscale. */
  maxDimension?: number;
  /** JPEG/WebP quality 0–1 (default 0.8). Ignored for PNG output. */
  quality?: number;
  /** Output format (default image/jpeg). */
  outputType?: 'image/jpeg' | 'image/webp' | 'image/png';
  /** Target-size mode: try to get under this many bytes. Null = off.
   *  In target mode the quality ladder starts at the best quality
   *  (0.95, or the chosen quality when higher) and only steps down
   *  as far as the target forces; when quality alone cannot reach
   *  the target, the dimensions step down (0.75x, 0.625x, then 0.5x
   *  of the CURRENT size). The first encode at or under the target
   *  wins — the highest quality that fits — and the aim is 2 KB under
   *  the named target (Pi7 safety margin). */
  targetBytes?: number | null;
}

export interface ImageCompressionResult {
  /** The compressed image. */
  blob: Blob;
  /** Input size in bytes. */
  originalBytes: number;
  /** Output size in bytes. */
  newBytes: number;
  /** Percent saved: (original - new) / original * 100 (0 when nothing saved). */
  savedPercent: number;
  /** Output width in px. */
  width: number;
  /** Output height in px. */
  height: number;
  /** Target-size mode: true when the target was hit, false when it
   *  was not, null when no target was set. */
  targetMet: boolean | null;
  /** The target in bytes (null when target-size mode is off). */
  targetBytes: number | null;
  /** How many encodes ran (1 without a target, 0 when the original
   *  already met the target and was delivered untouched). */
  attempts: number;
}

/**
 * Quality ladder for target-size mode: start at the chosen quality,
 * then step down in fine steps. At most 6 attempts — each attempt is
 * a full canvas encode, so the ladder is short on purpose. Fine
 * steps are what make the mode quality-preserving: the delivered
 * image is the best-quality version that fits the target.
 */
export function imageTargetQualitySteps(startQuality: number): number[] {
  const start = Math.min(1, Math.max(0.1, startQuality));
  const steps: number[] = [start];
  for (const q of [0.9, 0.85, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1]) {
    if (q < start) steps.push(q);
    if (steps.length >= 6) break;
  }
  return steps;
}

/** Minimal canvas surface the image tools need (structural, injectable). */
export interface MinimalCanvas {
  width: number;
  height: number;
  getContext: (
    kind: '2d',
  ) => { drawImage: (img: unknown, x: number, y: number, w: number, h: number) => void } | null;
  toBlob: (callback: (blob: Blob | null) => void, type?: string, quality?: number) => void;
}

/** Minimal DOM surface the image tools need (injectable for tests). */
export interface ImageDomDeps {
  /**
   * Load an image file and resolve with the decoded element.
   * The element itself (not just its size) is required: it is the
   * drawImage source, so resolving a plain {naturalWidth,
   * naturalHeight} object would throw at drawImage in a real browser
   * (fixed 26 Nov 2026 — the default used to resolve the plain object).
   */
  loadImage?: (file: Blob) => Promise<HTMLImageElement>;
  /** Create a blank canvas of the given size. */
  createCanvas?: (width: number, height: number) => MinimalCanvas;
}

const SUPPORTED_OUTPUT_TYPES = new Set(['image/jpeg', 'image/webp', 'image/png']);

/** Throw unless the file is an image. */
export function assertImageFile(file: unknown): asserts file is Blob {
  if (!(file instanceof Blob) || file.size === 0) {
    throw new Error('An image file is required (got an empty or missing file)');
  }
  if (typeof file.type !== 'string' || !file.type.startsWith('image/')) {
    throw new Error(
      `Expected an image file, got "${(file as Blob).type || 'unknown type'}" — choose a JPG, PNG, WebP or similar image`,
    );
  }
}

/**
 * Target dimensions for a max-dimension downscale (never upscales).
 * Pure: hand-check 4000x3000 @ 1920 -> 1920x1440; 800x600 @ 1920 -> 800x600.
 */
export function computeTargetDimensions(
  width: number,
  height: number,
  maxDimension: number,
): { width: number; height: number } {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${width}x${height}`);
  }
  if (!Number.isFinite(maxDimension) || maxDimension <= 0) {
    throw new Error(`maxDimension must be a positive number, got ${maxDimension}`);
  }
  const scale = Math.min(1, maxDimension / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

function defaultLoadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      // Resolve the element itself: drawImage needs a real image
      // source, not a {naturalWidth, naturalHeight} plain object.
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode this image — it may be corrupt or in an unsupported format'));
    };
    img.src = url;
  });
}

function defaultCreateCanvas(width: number, height: number): MinimalCanvas {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  // The real canvas has the full Canvas API; MinimalCanvas is the small
  // structural subset these tools use.
  return canvas as unknown as MinimalCanvas;
}

/**
 * Compress an image via canvas: downscale to `maxDimension` and export at
 * `quality`. Returns the real byte counts — no ratio is promised.
 *
 * Target-size mode (`targetBytes`): quality is binary-searched at each
 * size for the highest quality that fits just under the target (aimed
 * 2 KB under it, Pi7 safety margin); when no quality fits at a size,
 * the dimensions step down (0.75x, 0.625x, then 0.5x of the current
 * size) and the search runs again, so the delivered image is the
 * largest size at the best quality that fits. The delivered image is
 * the smallest attempt — or the ORIGINAL file when every attempt
 * would make it bigger (a compressor must never deliver a bigger
 * file). When the original already fits the target it is delivered
 * untouched (attempts 0, target met).
 */
export async function compressImage(
  file: Blob,
  options: ImageCompressionOptions = {},
  deps: ImageDomDeps = {},
): Promise<ImageCompressionResult> {
  assertImageFile(file);
  const maxDimension = options.maxDimension ?? 1920;
  const quality = options.quality ?? 0.8;
  const outputType = options.outputType ?? 'image/jpeg';
  if (!Number.isFinite(maxDimension) || maxDimension <= 0) {
    throw new Error(`maxDimension must be a positive number, got ${maxDimension}`);
  }
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
    throw new Error(`quality must be between 0 (exclusive) and 1, got ${quality}`);
  }
  if (!SUPPORTED_OUTPUT_TYPES.has(outputType)) {
    throw new Error(`outputType must be image/jpeg, image/webp or image/png, got ${outputType}`);
  }
  const targetBytes =
    options.targetBytes !== undefined &&
    options.targetBytes !== null &&
    Number.isFinite(options.targetBytes) &&
    options.targetBytes > 0
      ? Math.floor(options.targetBytes)
      : null;

  const loadImage = deps.loadImage ?? defaultLoadImage;
  const createCanvas = deps.createCanvas ?? defaultCreateCanvas;
  const img = await loadImage(file);
  const originalBytes = file.size;
  const naturalWidth = img.naturalWidth;
  const naturalHeight = img.naturalHeight;

  // The original already fits the target — deliver it untouched.
  if (targetBytes !== null && originalBytes <= targetBytes) {
    return {
      blob: file,
      originalBytes,
      newBytes: originalBytes,
      savedPercent: 0,
      width: naturalWidth,
      height: naturalHeight,
      targetMet: true,
      targetBytes,
      attempts: 0,
    };
  }

  const encode = async (width: number, height: number, q: number): Promise<Blob> => {
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get a 2d canvas context to draw this image');
    ctx.drawImage(img, 0, 0, width, height);
    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) =>
          result ? resolve(result) : reject(new Error('Canvas export failed for this image')),
        outputType,
        q,
      );
    });
  };

  const savedPercentOf = (newBytes: number): number =>
    newBytes >= originalBytes
      ? 0
      : Math.round(((originalBytes - newBytes) / originalBytes) * 1000) / 10;

  // No target: one encode, exactly as before.
  if (targetBytes === null) {
    const { width, height } = computeTargetDimensions(naturalWidth, naturalHeight, maxDimension);
    const blob = await encode(width, height, quality);
    return {
      blob,
      originalBytes,
      newBytes: blob.size,
      savedPercent: savedPercentOf(blob.size),
      width,
      height,
      targetMet: null,
      targetBytes: null,
      attempts: 1,
    };
  }

  // Target mode: binary-search quality at each size (7 Dec 2026).
  // The fixed ladder floor (q=0.6) left big gaps between dimension
  // steps — a 100 KB ask landed at 45 KB (45% of target) because
  // 1440x960 could not go below q=0.6, while the next step down
  // (960x640) fit at top quality. Searching quality at each size
  // lands just under the target instead. PNG ignores quality, so it
  // gets one attempt per size. Aim is 2 KB under the named target
  // (Pi7 safety margin); targetMet is still reported against the
  // named target.
  const startQuality = Math.min(1, Math.max(quality, 0.95));
  const effectiveTarget = effectiveTargetBytes(targetBytes);
  const baseDims = computeTargetDimensions(naturalWidth, naturalHeight, maxDimension);
  // Dimension steps are ×0.75 / ×0.625 / ×0.5 of the CURRENT size
  // (7 Dec 2026): the old steps were computed from maxDimension
  // (1920), so for every image ≤1920 px they re-encoded the SAME
  // dimensions and tight targets failed that should have succeeded.
  // The 0.625 step closes the gap between 0.75x and 0.5x — without
  // it a 100 KB ask landed at 45 KB (45% of target) because 1440x960
  // could not go below q0.3 while 960x640 fit at top quality; the
  // pixel ratio between consecutive steps stays under ~1.8x so the
  // quality range always overlaps.
  const sizeSteps: Array<{ width: number; height: number }> = [baseDims];
  for (const scale of [0.75, 0.625, 0.5]) {
    sizeSteps.push({
      width: Math.max(1, Math.round(baseDims.width * scale)),
      height: Math.max(1, Math.round(baseDims.height * scale)),
    });
  }
  // The FIRST size with a fit wins: it is the largest size that can
  // hold the target, at the highest quality that fits there. Fall
  // back to the smallest attempt when nothing fits anywhere.
  let smallest: { blob: Blob; width: number; height: number } | null = null;
  let winner: { blob: Blob; width: number; height: number } | null = null;
  let attempts = 0;
  for (const dims of sizeSteps) {
    if (outputType === 'image/png') {
      attempts += 1;
      const blob = await encode(dims.width, dims.height, quality);
      if (smallest === null || blob.size < smallest.blob.size) {
        smallest = { blob, width: dims.width, height: dims.height };
      }
      if (blob.size <= effectiveTarget) {
        winner = { blob, width: dims.width, height: dims.height };
        break;
      }
      continue;
    }
    let lo = 0.3;
    let hi = startQuality;
    let bestFit: { blob: Blob; width: number; height: number } | null = null;
    const tried = new Set<number>();
    for (let i = 0; i < 5; i += 1) {
      const q = Math.round(((lo + hi) / 2) * 100) / 100;
      if (tried.has(q)) break;
      tried.add(q);
      attempts += 1;
      const blob = await encode(dims.width, dims.height, q);
      if (smallest === null || blob.size < smallest.blob.size) {
        smallest = { blob, width: dims.width, height: dims.height };
      }
      if (blob.size <= effectiveTarget) {
        bestFit = { blob, width: dims.width, height: dims.height };
        lo = q;
      } else {
        hi = q;
      }
    }
    if (bestFit !== null) {
      winner = bestFit;
      break;
    }
  }
  if (winner === null) {
    if (smallest === null) throw new Error('Compression produced no output');
    winner = smallest;
  }
  // Never deliver a bigger file than the input.
  if (winner.blob.size >= originalBytes) {
    return {
      blob: file,
      originalBytes,
      newBytes: originalBytes,
      savedPercent: 0,
      width: naturalWidth,
      height: naturalHeight,
      targetMet: false,
      targetBytes,
      attempts,
    };
  }
  return {
    blob: winner.blob,
    originalBytes,
    newBytes: winner.blob.size,
    savedPercent: savedPercentOf(winner.blob.size),
    width: winner.width,
    height: winner.height,
    targetMet: winner.blob.size <= targetBytes,
    targetBytes,
    attempts,
  };
}
