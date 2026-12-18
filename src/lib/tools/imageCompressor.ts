import { effectiveTargetBytes } from './targetSize';
import { parseLocalizedNumber } from './banglaDigits';

/**
 * Image Compressor — pure logic (Tool #11), canvas-based.
 *
 * Draws the image onto a canvas at a chosen max dimension and exports it
 * as JPEG/WebP at a chosen quality. No new library: only the Canvas API.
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
  /** Target-size mode: try to get at or under this many bytes.
   *  Null = off. Quality is binary-searched at each size for the
   *  highest quality that fits (starting from 0.95, or the chosen
   *  quality when higher, down to a 0.3 floor); when no quality fits
   *  at a size, the dimensions step down geometrically (see
   *  imageTargetSizeSteps — deep enough for a 20 KB target) and the
   *  search runs again. The first size with a fit wins, and the aim
   *  is a safety margin under the named target (Pi7). */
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
  /** Encode quality of the delivered image (0–1). Null for PNG
   *  (quality does not apply) and when the original was delivered
   *  untouched. */
  qualityUsed: number | null;
  /** Actual MIME type of the delivered blob (the original's type when
   *  it is delivered untouched; a canvas fallback type when the
   *  requested format could not be encoded). */
  outputType: string;
}

/** One-tap exact-KB presets (16 Dec 2026 quality batch): the sizes
 *  government forms and job portals actually ask for. A custom
 *  target can always be typed instead. */
export const IMAGE_TARGET_PRESETS_KB = [20, 50, 100, 200] as const;

/** Largest single input the tool accepts, in MB (per file in a batch). */
export const IMAGE_COMPRESS_MAX_MB = 10;

/** Most images one batch run accepts. */
export const IMAGE_COMPRESS_MAX_BATCH = 20;

/** Lowest encode quality target mode will use. Below ~0.3 a JPEG
 *  turns visibly blocky, so a tighter target downscales the image
 *  further instead of destroying quality at a large size. */
export const IMAGE_TARGET_MIN_QUALITY = 0.3;

/**
 * Parse a typed target size into bytes. Pure: '20' KB -> 20480,
 * 1.5 MB -> 1572864. Returns null for empty, non-numeric, zero or
 * negative input so the UI can show an honest error instead of
 * silently compressing with no target.
 */
export function parseTargetBytes(
  value: string | number,
  unit: 'KB' | 'MB',
): number | null {
  const num = typeof value === 'string' ? parseLocalizedNumber(value) : value;
  if (num === null || !Number.isFinite(num) || num <= 0) return null;
  const bytes = Math.floor(num * (unit === 'MB' ? 1024 * 1024 : 1024));
  return bytes >= 1 ? bytes : null;
}

/**
 * Dimension steps for target mode, largest first. Pure.
 *
 * Scales are relative to the CURRENT (already max-dimension-capped)
 * size and go deep — down to 0.04x — because a 20 KB target on a
 * phone photo cannot be reached at 0.5x no matter the quality.
 * Steps stop once the longest side is at most 80 px (smaller than
 * any form photo) and duplicate sizes (tiny inputs) are dropped.
 */
export function imageTargetSizeSteps(
  width: number,
  height: number,
): Array<{ width: number; height: number }> {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${width}x${height}`);
  }
  const steps: Array<{ width: number; height: number }> = [];
  for (const scale of [1, 0.75, 0.625, 0.5, 0.4, 0.32, 0.25, 0.2, 0.16, 0.125, 0.1, 0.08, 0.0625, 0.05, 0.04]) {
    const dims = {
      width: Math.max(1, Math.round(width * scale)),
      height: Math.max(1, Math.round(height * scale)),
    };
    const prev = steps[steps.length - 1];
    if (!prev || prev.width !== dims.width || prev.height !== dims.height) {
      steps.push(dims);
    }
    if (Math.max(dims.width, dims.height) <= 80) break;
  }
  return steps;
}

/**
 * Next quality to try in the binary search: the midpoint of the
 * known-fitting `lo` and known-too-big `hi`, rounded to 2 decimals.
 * Pure. The caller stops when the result is not strictly between
 * the bounds (search converged to within 0.01 quality).
 */
export function nextBinaryQuality(lo: number, hi: number): number {
  return Math.round(((lo + hi) / 2) * 100) / 100;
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
  ) => {
    drawImage: (img: unknown, x: number, y: number, w: number, h: number) => void;
    fillStyle?: string;
    fillRect?: (x: number, y: number, w: number, h: number) => void;
  } | null;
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
  // max(1, …): an extreme aspect (10000x1 @1920) rounded the short
  // side to 0, and a 0-height canvas cannot encode (depth13).
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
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
 * size for the highest quality that fits just under the target (Pi7
 * safety margin); when no quality fits at a size, the dimensions step
 * down geometrically (imageTargetSizeSteps, deep enough for 20 KB)
 * and the search runs again, so the delivered image is the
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
  if (
    options.targetBytes !== undefined &&
    options.targetBytes !== null &&
    (!Number.isFinite(options.targetBytes) || options.targetBytes <= 0)
  ) {
    throw new Error(`targetBytes must be a positive number, got ${options.targetBytes}`);
  }
  const targetBytes =
    options.targetBytes !== undefined && options.targetBytes !== null
      ? Math.floor(options.targetBytes)
      : null;

  const loadImage = deps.loadImage ?? defaultLoadImage;
  const createCanvas = deps.createCanvas ?? defaultCreateCanvas;
  const img = await loadImage(file);
  const originalBytes = file.size;
  const naturalWidth = img.naturalWidth;
  const naturalHeight = img.naturalHeight;

  // The original already fits the target — deliver it untouched, but
  // ONLY when it already matches the requested format and dimension
  // cap. Otherwise a PNG input with JPEG chosen was handed back as
  // PNG bytes under a .jpg name, and an 8000px image ignored the cap
  // (depth13).
  if (
    targetBytes !== null &&
    originalBytes <= targetBytes &&
    file.type === outputType &&
    Math.max(naturalWidth, naturalHeight) <= maxDimension
  ) {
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
      qualityUsed: null,
      outputType: file.type || outputType,
    };
  }

  const encode = async (width: number, height: number, q: number): Promise<Blob> => {
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get a 2d canvas context to draw this image');
    if (outputType === 'image/jpeg' && ctx.fillRect) {
      // JPEG has no transparency: without a white backing, transparent
      // PNG areas encode as black (depth13).
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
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
      qualityUsed: outputType === 'image/png' ? null : quality,
      outputType: blob.type || outputType,
    };
  }

  // Target mode (exact-KB, upgraded 16 Dec 2026): binary-search
  // quality at each size, downscale geometrically when no quality
  // fits. The old search stopped at 0.5x dimensions, so a 20 KB
  // target on a phone photo failed outright; the steps now go deep
  // enough (imageTargetSizeSteps) while the 0.3 quality floor keeps
  // the delivered image from turning blocky — a tight target gets a
  // smaller image at decent quality, not a huge image at q=0.05.
  //
  // Probe order keeps encodes cheap: at the first size the top
  // quality is tried first (a generous target fits in ONE encode);
  // at smaller sizes the floor quality is tried first (one encode
  // proves the size cannot fit). Only the winning size pays for the
  // full binary search. PNG ignores quality, so it gets one attempt
  // per size. The aim is a safety margin under the named target
  // (Pi7); targetMet is reported against the named target.
  const startQuality = Math.min(1, Math.max(quality, 0.95));
  const minQuality = Math.min(IMAGE_TARGET_MIN_QUALITY, startQuality);
  const effectiveTarget = effectiveTargetBytes(targetBytes);
  const baseDims = computeTargetDimensions(naturalWidth, naturalHeight, maxDimension);
  const sizeSteps = imageTargetSizeSteps(baseDims.width, baseDims.height);

  interface Candidate {
    blob: Blob;
    width: number;
    height: number;
    quality: number | null;
  }
  // The FIRST size with a fit wins: it is the largest size that can
  // hold the target, at the highest quality that fits there. Fall
  // back to the smallest attempt when nothing fits anywhere.
  let smallest: Candidate | null = null;
  let winner: Candidate | null = null;
  let attempts = 0;

  for (let step = 0; step < sizeSteps.length; step += 1) {
    const dims = sizeSteps[step];
    const encodeAt = async (q: number): Promise<Candidate> => {
      attempts += 1;
      const blob = await encode(dims.width, dims.height, q);
      const candidate: Candidate = {
        blob,
        width: dims.width,
        height: dims.height,
        quality: outputType === 'image/png' ? null : q,
      };
      if (smallest === null || blob.size < smallest.blob.size) smallest = candidate;
      return candidate;
    };
    const fits = (c: Candidate): boolean => c.blob.size <= effectiveTarget;

    if (outputType === 'image/png') {
      const candidate = await encodeAt(quality);
      if (fits(candidate)) {
        winner = candidate;
        break;
      }
      continue;
    }

    let bestFit: Candidate | null = null;
    if (step === 0) {
      // Generous target: top quality may fit immediately.
      const top = await encodeAt(startQuality);
      if (fits(top)) {
        winner = top;
        break;
      }
      const low = await encodeAt(minQuality);
      if (!fits(low)) continue;
      bestFit = low;
    } else {
      // One floor-quality encode proves whether this size can fit.
      const low = await encodeAt(minQuality);
      if (!fits(low)) continue;
      bestFit = low;
      const top = await encodeAt(startQuality);
      if (fits(top)) {
        winner = top;
        break;
      }
    }
    // Binary search: minQuality fits, startQuality does not. Find
    // the highest quality that still fits, to within 0.01.
    let lo = minQuality;
    let hi = startQuality;
    for (let i = 0; i < 6 && hi - lo > 0.01; i += 1) {
      const q = nextBinaryQuality(lo, hi);
      if (q <= lo || q >= hi) break;
      const candidate = await encodeAt(q);
      if (fits(candidate)) {
        bestFit = candidate;
        lo = q;
      } else {
        hi = q;
      }
    }
    winner = bestFit;
    break;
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
      qualityUsed: null,
      outputType: file.type || outputType,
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
    qualityUsed: winner.quality,
    outputType: winner.blob.type || outputType,
  };
}

/**
 * Output name for one compressed image, from the ACTUAL delivered
 * type: the original is sometimes delivered untouched (e.g. PNG
 * bytes), and naming it .jpg from the format selector would be
 * wrong. Pure: ('photo.PNG', 'image/jpeg') -> 'photo-compressed.jpg'.
 */
export function compressedOutputName(inputName: string, outputType: string): string {
  const ext =
    outputType === 'image/png'
      ? 'png'
      : outputType === 'image/webp'
        ? 'webp'
        : outputType === 'image/jpeg'
          ? 'jpg'
          : (inputName.split('.').pop() ?? 'jpg').toLowerCase();
  const base = inputName.split(/[\\/]/).pop() ?? inputName;
  const stem = base.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]/g, '_').trim() || 'image';
  return `${stem}-compressed.${ext}`;
}

/**
 * De-duplicate output names so two inputs like "photo.png" and
 * "photo.webp" compressed to JPG do not overwrite each other in the
 * ZIP: photo-compressed.jpg, photo-compressed-2.jpg, … Pure.
 */
export function dedupeOutputNames(names: string[]): string[] {
  const seen = new Map<string, number>();
  return names.map((name) => {
    const count = (seen.get(name.toLowerCase()) ?? 0) + 1;
    seen.set(name.toLowerCase(), count);
    if (count === 1) return name;
    const dot = name.lastIndexOf('.');
    return dot > 0 ? `${name.slice(0, dot)}-${count}${name.slice(dot)}` : `${name}-${count}`;
  });
}

/** HEIC/HEIF inputs cannot be decoded here — the UI points those
 *  users at the dedicated HEIC tools instead of a generic failure. */
export function isHeicImageFile(file: Blob & { name?: string }): boolean {
  if (file.type === 'image/heic' || file.type === 'image/heif') return true;
  return /\.(heic|heif)$/i.test(file.name ?? '');
}

export interface BatchCompressItem {
  inputName: string;
  /** De-duplicated output name; empty when the file failed. */
  outputName: string;
  ok: boolean;
  result?: ImageCompressionResult;
  /** Per-file failure kind when ok is false. */
  error?: 'heic' | 'not-image' | 'too-big' | 'failed';
}

/**
 * Compress several images one by one with the SAME options — in
 * target mode the exact-KB target applies to each file separately,
 * so every delivered image is checked against the target on its own.
 * A bad file never kills the batch: it comes back as an honest
 * per-file error while the rest still compress.
 * onProgress(done, total) fires after each file.
 */
export async function compressImageBatch(
  files: (Blob & { name?: string })[],
  options: ImageCompressionOptions = {},
  deps: ImageDomDeps = {},
  onProgress?: (done: number, total: number) => void,
): Promise<BatchCompressItem[]> {
  const items: BatchCompressItem[] = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const inputName = file.name ?? 'image';
    if (isHeicImageFile(file)) {
      items.push({ inputName, outputName: '', ok: false, error: 'heic' });
    } else if (file.size > IMAGE_COMPRESS_MAX_MB * 1024 * 1024) {
      items.push({ inputName, outputName: '', ok: false, error: 'too-big' });
    } else {
      try {
        assertImageFile(file);
        const result = await compressImage(file, options, deps);
        items.push({
          inputName,
          outputName: compressedOutputName(inputName, result.outputType),
          ok: true,
          result,
        });
      } catch (err) {
        const notImage =
          err instanceof Error && /Expected an image file|empty or missing/.test(err.message);
        items.push({ inputName, outputName: '', ok: false, error: notImage ? 'not-image' : 'failed' });
      }
    }
    onProgress?.(i + 1, files.length);
  }
  // De-duplicate the successful names (failed rows keep '').
  const okNames = dedupeOutputNames(items.filter((item) => item.ok).map((item) => item.outputName));
  let next = 0;
  for (const item of items) {
    if (item.ok) {
      item.outputName = okNames[next];
      next += 1;
    }
  }
  return items;
}

/** ZIP of the successful batch results (jszip loaded lazily). */
export async function buildCompressedZip(items: BatchCompressItem[]): Promise<Blob> {
  const ok = items.filter((item) => item.ok && item.result);
  if (ok.length === 0) throw new Error('No compressed images to zip');
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  for (const item of ok) zip.file(item.outputName, item.result!.blob);
  return zip.generateAsync({ type: 'blob' });
}
