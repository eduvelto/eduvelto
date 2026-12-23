/**
 * Image Resizer — pure logic (Tool #12), canvas-based.
 *
 * Resizes an image to target width/height, optionally locking the aspect
 * ratio (fit inside the target box), plus presets for Bangladeshi job
 * applications. No new library: only the Canvas API.
 *
 * NOTE (follow-up, not built here): HEIC input is NOT supported — no
 * heic2any dependency was added per the Phase-2 brief. A HEIC file will
 * fail image decoding with a clear error; HEIC -> JPG conversion is a
 * later tool (#17).
 *
 * The DOM parts are injectable through `deps` (see imageCompressor.ts) so
 * the wiring stays testable in a Node test run without a DOM.
 */

import {
  assertImageFile,
  type ImageDomDeps,
  type MinimalCanvas,
} from './imageCompressor';
import { effectiveTargetBytes } from './targetSize';

export interface ResizeOptions {
  /** Target width in px. */
  width?: number;
  /** Target height in px. */
  height?: number;
  /**
   * When true, the image keeps its aspect ratio and fits INSIDE the
   * width x height box instead of stretching to the exact size.
   * Default false (exact target size).
   */
  lockAspectRatio?: boolean;
  /** Output format (default image/jpeg). */
  outputType?: 'image/jpeg' | 'image/webp' | 'image/png';
  /** JPEG/WebP quality 0–1 (default 0.9). Ignored for PNG output. */
  quality?: number;
  /**
   * Optional target file size in bytes (7 Dec 2026, P1-2): when set,
   * the tool steps quality (then dimensions) down until the output
   * fits, aiming 2 KB under the named target (shared helper).
   * Off when unset or invalid (<= 0).
   */
  targetBytes?: number;
  /**
   * When true, the result is never larger (in px) than the source —
   * a 200x200 photo asked for 600x600 stays 200x200 instead of being
   * upscaled into a bigger, blurrier file. Default false (the pure
   * helper and the upscaler keep their exact-size contract); the
   * Resizer page passes true. Pure: capping is per side, so the
   * aspect ratio of the computed size is kept.
   */
  dontEnlarge?: boolean;
  /**
   * When true, the delivered file is never bigger (in bytes) than the
   * source — the original file is delivered instead, byte-for-byte.
   * Default false (the upscaler's whole point is a bigger file);
   * the Resizer page passes true.
   */
  neverBigger?: boolean;
  /**
   * When true, the delivered pixels are EXACTLY the requested
   * width x height — the contract behind the Teletalk presets
   * (photo 300x300, signature 300x80), which job forms check
   * pixel-for-pixel. With targetBytes set, the KB search then
   * lowers quality only (down to 0.05) and NEVER steps the
   * dimensions down: the old x0.75 dimension steps turned a
   * 300x300 photo with a tight KB target into 225x225, which the
   * form rejects even though the KB target was met. dontEnlarge
   * and neverBigger are ignored under exactDimensions (both would
   * break the exact pixels). Default false.
   */
  exactDimensions?: boolean;
}

/** Result of a resize with the guards applied (7 Dec 2026, P1-2). */
export interface ResizeResult {
  /** The delivered file (the original, when deliveredOriginal). */
  blob: Blob;
  /** Delivered pixel dimensions (source dims when the original was delivered). */
  width: number;
  height: number;
  /** Source pixel dimensions, for before/after display. */
  sourceWidth: number;
  sourceHeight: number;
  /** JPEG/WebP quality the delivered encode used (1 for a delivered original). */
  quality: number;
  /** How many canvas encodes ran (1 when no target is set). */
  attempts: number;
  /** Target-size outcome: null when no target was set. */
  targetMet: boolean | null;
  /** True when the never-bigger guard delivered the original file. */
  deliveredOriginal: boolean;
}

/** Built-in size presets (width x height, px). */
export const IMAGE_RESIZE_PRESETS = {
  /** Teletalk job-application photo. */
  teletalkPhoto: { width: 300, height: 300 },
  /** Teletalk job-application signature. */
  teletalkSignature: { width: 300, height: 80 },
  /** Passport photo. */
  passport: { width: 600, height: 600 },
} as const;

export type ImageResizePresetName = keyof typeof IMAGE_RESIZE_PRESETS;

/** Largest output side the resizer will make (matches the UI max). */
export const MAX_RESIZE_PX = 8000;

/**
 * Target dimensions for a resize. Pure.
 *
 * - Both width + height, no lock: exact size (may stretch).
 * - Both width + height, lock: fit inside the box, aspect kept.
 * - Only width (or only height): the other side follows the aspect ratio.
 * - Neither: throws.
 *
 * Hand-checks: 800x600 -> {width 400} = 400x300; 800x600 -> {width 400,
 * height 400, lock} = 400x300 (fits inside); 800x600 -> {width 400,
 * height 400} = 400x400 (exact stretch). dontEnlarge caps each side at
 * the source: 200x200 -> {width 600, height 600, dontEnlarge} = 200x200.
 */
export function computeResizeDimensions(
  sourceWidth: number,
  sourceHeight: number,
  options: ResizeOptions,
): { width: number; height: number } {
  if (!Number.isFinite(sourceWidth) || sourceWidth <= 0 || !Number.isFinite(sourceHeight) || sourceHeight <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${sourceWidth}x${sourceHeight}`);
  }
  const { width, height, lockAspectRatio = false, dontEnlarge = false } = options;
  if (width !== undefined && (!Number.isFinite(width) || width < 1 || width > MAX_RESIZE_PX)) {
    throw new Error(`width must be between 1 and ${MAX_RESIZE_PX} pixels, got ${width}`);
  }
  if (height !== undefined && (!Number.isFinite(height) || height < 1 || height > MAX_RESIZE_PX)) {
    throw new Error(`height must be between 1 and ${MAX_RESIZE_PX} pixels, got ${height}`);
  }
  if (width === undefined && height === undefined) {
    throw new Error('resize needs a target width, a target height, or both');
  }
  let result: { width: number; height: number };
  if (width !== undefined && height === undefined) {
    result = { width: Math.round(width), height: Math.round((sourceHeight * width) / sourceWidth) };
  } else if (height !== undefined && width === undefined) {
    result = { width: Math.round((sourceWidth * height) / sourceHeight), height: Math.round(height) };
  } else {
    // Both given (TS: width/height are defined here).
    const targetWidth = width as number;
    const targetHeight = height as number;
    if (!lockAspectRatio) {
      result = { width: Math.round(targetWidth), height: Math.round(targetHeight) };
    } else {
      const scale = Math.min(targetWidth / sourceWidth, targetHeight / sourceHeight);
      result = {
        width: Math.round(sourceWidth * scale),
        height: Math.round(sourceHeight * scale),
      };
    }
  }
  // Don't-enlarge guard (opt-in): never deliver more px than the source.
  if (dontEnlarge) {
    result = {
      width: Math.min(result.width, sourceWidth),
      height: Math.min(result.height, sourceHeight),
    };
  }
  // A very wide/short source can round the other side to 0 px
  // (10000x1 -> width 10 gives height 0); a 0-px canvas cannot encode.
  result = {
    width: Math.max(1, Math.min(MAX_RESIZE_PX, result.width)),
    height: Math.max(1, Math.min(MAX_RESIZE_PX, result.height)),
  };
  return result;
}

/**
 * Dimensions after scaling by a percentage (50 = half size, 150 =
 * one-and-a-half times). Pure. Hand-checks: 800x600 at 50% =
 * 400x300; at 33% = 264x198; 3000x2000 at 25% = 750x500.
 *
 * @throws when the percentage is not a positive finite number, or
 *   the result would exceed the MAX_RESIZE_PX output cap.
 */
export function computePercentDimensions(
  sourceWidth: number,
  sourceHeight: number,
  percent: number,
): { width: number; height: number } {
  if (!Number.isFinite(sourceWidth) || sourceWidth <= 0 || !Number.isFinite(sourceHeight) || sourceHeight <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${sourceWidth}x${sourceHeight}`);
  }
  if (!Number.isFinite(percent) || percent <= 0) {
    throw new Error(`percentage must be a positive number (e.g. 50 for half size), got ${percent}`);
  }
  const width = Math.max(1, Math.round((sourceWidth * percent) / 100));
  const height = Math.max(1, Math.round((sourceHeight * percent) / 100));
  if (width > MAX_RESIZE_PX || height > MAX_RESIZE_PX) {
    throw new Error(
      `That percentage makes ${width}x${height} px — output sides may be at most ${MAX_RESIZE_PX} pixels; use a smaller percentage`,
    );
  }
  return { width, height };
}

/**
 * Download name for a resized image: the source base name plus
 * "-resized" and the chosen format's extension, e.g.
 * ("photo.png", image/jpeg) -> "photo-resized.jpg".
 */
export function resizedFileName(
  originalName: string,
  outputType: 'image/jpeg' | 'image/webp' | 'image/png',
): string {
  const extension =
    outputType === 'image/png' ? 'png' : outputType === 'image/webp' ? 'webp' : 'jpg';
  const base = (originalName || '')
    .split(/[\\/]/)
    .pop()!
    .replace(/\.[^.]+$/, '')
    .replace(/[\\/:*?"<>|]/g, '_')
    .trim();
  return `${base || 'image'}-resized.${extension}`;
}

/**
 * Resize an image via canvas, with the P1-2 guards.
 *
 * - targetBytes: optional target file size — the tool binary-searches
 *   quality (JPEG/WebP, [0.3, start]) then steps dimensions down
 *   (x0.75 of the current size, up to 3 steps) until the output fits
 *   2 KB under the named target. First fit wins (best quality that
 *   fits); when nothing fits, the smallest attempt is delivered and
 *   targetMet is false. PNG has no quality to search, so it steps
 *   dimensions only.
 * - dontEnlarge: never deliver more px than the source.
 * - neverBigger: never deliver more bytes than the source — the
 *   original file is delivered instead, byte-for-byte.
 *
 * @param file the source image (File/Blob).
 * @param options target size, or a preset name ('teletalkPhoto' |
 *   'teletalkSignature' | 'passport').
 * @returns the resize result (blob + guards + target outcome).
 */
export async function resizeImageDetailed(
  file: Blob,
  options: ResizeOptions | ImageResizePresetName,
  deps: ImageDomDeps = {},
): Promise<ResizeResult> {
  assertImageFile(file);
  const opts: ResizeOptions =
    typeof options === 'string' ? { ...IMAGE_RESIZE_PRESETS[options] } : options;
  const quality = opts.quality ?? 0.9;
  const outputType = opts.outputType ?? 'image/jpeg';
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
    throw new Error(`quality must be between 0 (exclusive) and 1, got ${quality}`);
  }
  if (outputType !== 'image/jpeg' && outputType !== 'image/webp' && outputType !== 'image/png') {
    throw new Error(`outputType must be image/jpeg, image/webp or image/png, got ${outputType}`);
  }
  const targetBytes =
    opts.targetBytes !== undefined && Number.isFinite(opts.targetBytes) && opts.targetBytes > 0
      ? Math.floor(opts.targetBytes)
      : null;

  const loadImage =
    deps.loadImage ??
    ((input: Blob) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const url = URL.createObjectURL(input);
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(url);
          // Resolve the element itself: drawImage needs a real image source.
          resolve(img);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(
            new Error(
              'Could not decode this image — it may be corrupt, HEIC (not supported yet), or in an unsupported format',
            ),
          );
        };
        img.src = url;
      }));
  const createCanvas =
    deps.createCanvas ??
    ((width: number, height: number): MinimalCanvas => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      return canvas as unknown as MinimalCanvas;
    });

  const img = await loadImage(file);
  const sourceWidth = img.naturalWidth;
  const sourceHeight = img.naturalHeight;
  const exactDimensions = opts.exactDimensions === true;
  const dims = computeResizeDimensions(
    sourceWidth,
    sourceHeight,
    exactDimensions ? { ...opts, lockAspectRatio: false, dontEnlarge: false } : opts,
  );

  let attempts = 0;
  const encodeAt = async (
    width: number,
    height: number,
    q: number,
  ): Promise<Blob> => {
    attempts += 1;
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

  // Best attempt so far (smallest blob); the fallback when no fit is found.
  let best: { blob: Blob; width: number; height: number; quality: number } | null = null;
  const consider = (blob: Blob, width: number, height: number, q: number): void => {
    if (!best || blob.size < best.blob.size) best = { blob, width, height, quality: q };
  };

  let targetMet: boolean | null = null;
  if (targetBytes === null) {
    const blob = await encodeAt(dims.width, dims.height, quality);
    consider(blob, dims.width, dims.height, quality);
  } else {
    const effective = effectiveTargetBytes(targetBytes);
    targetMet = false;
    // Quality search at one size: binary-search [floor, start],
    // keeping the BEST (highest-quality) encode that fits the target.
    // Exact dimensions cannot fall back to smaller pixels, so the
    // floor drops to 0.05 with more steps — a noisy 300x300 photo
    // still fits a 100 KB form limit by quality alone.
    const searchQualityAtBest = async (
      width: number,
      height: number,
    ): Promise<{ blob: Blob; quality: number } | null> => {
      if (outputType === 'image/png') {
        const blob = await encodeAt(width, height, quality);
        consider(blob, width, height, quality);
        return blob.size <= effective ? { blob, quality } : null;
      }
      let low = exactDimensions ? 0.05 : 0.3;
      let high = Math.min(0.95, quality);
      let fit: { blob: Blob; quality: number } | null = null;
      const steps = exactDimensions ? 8 : 5;
      for (let i = 0; i < steps; i += 1) {
        const q = (low + high) / 2;
        const blob = await encodeAt(width, height, q);
        consider(blob, width, height, q);
        if (blob.size <= effective) {
          fit = { blob, quality: q };
          low = q;
        } else {
          high = q;
        }
      }
      return fit;
    };
    // First try: requested dimensions, start quality.
    const first = await encodeAt(dims.width, dims.height, quality);
    consider(first, dims.width, dims.height, quality);
    if (first.size <= effective) {
      targetMet = true;
    } else {
      // Then quality, then smaller dimensions (x0.75 of current, up
      // to 3 steps) — unless exact dimensions were promised, in
      // which case quality is the only lever and the pixels stay.
      let width = dims.width;
      let height = dims.height;
      const maxStep = exactDimensions ? 0 : 3;
      for (let step = 0; step <= maxStep && !targetMet; step += 1) {
        const fit = await searchQualityAtBest(width, height);
        if (fit) {
          targetMet = true;
          best = { blob: fit.blob, width, height, quality: fit.quality };
          break;
        }
        width = Math.max(1, Math.round(width * 0.75));
        height = Math.max(1, Math.round(height * 0.75));
      }
    }
  }

  if (!best) throw new Error('Could not resize this image — no encode succeeded');
  // Never-bigger guard: the original beats any bigger re-encode
  // (never under exactDimensions — the original has the wrong pixels).
  if (!exactDimensions && opts.neverBigger === true && best.blob.size > file.size) {
    return {
      blob: file,
      width: sourceWidth,
      height: sourceHeight,
      sourceWidth,
      sourceHeight,
      quality: 1,
      attempts,
      targetMet,
      deliveredOriginal: true,
    };
  }
  return {
    blob: best.blob,
    width: best.width,
    height: best.height,
    sourceWidth,
    sourceHeight,
    quality: best.quality,
    attempts,
    targetMet,
    deliveredOriginal: false,
  };
}

/**
 * Resize an image via canvas.
 *
 * @param file the source image (File/Blob).
 * @param options target size, or a preset name ('teletalkPhoto' |
 *   'teletalkSignature' | 'passport').
 * @returns a Blob of the resized image (the original file, when the
 *   never-bigger guard fires — see resizeImageDetailed for the detail).
 */
export async function resizeImage(
  file: Blob,
  options: ResizeOptions | ImageResizePresetName,
  deps: ImageDomDeps = {},
): Promise<Blob> {
  const result = await resizeImageDetailed(file, options, deps);
  return result.blob;
}
