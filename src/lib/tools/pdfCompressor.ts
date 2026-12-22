/**
 * PDF Compressor — pure logic (Tool #3), best-effort.
 *
 * Two mechanisms, both 100% in the browser (the file never leaves the
 * device):
 *
 * 1. Re-save through `pdf-lib` with object streams enabled, which drops
 *    unused objects and re-serialises the file. How much (if anything)
 *    is saved depends entirely on the input file: a PDF that is already
 *    compact comes back the same size.
 * 2. Image downsampling + JPEG re-encoding (27 Nov 2026, owner order):
 *    embedded images are decoded, downscaled to a max resolution
 *    (DPI) and re-encoded as JPEG at the chosen quality. This is where
 *    real savings come from on image-heavy files — the plain re-save
 *    above barely moves them (owner's file: 4.71 MB -> 4.70 MB).
 *
 * Target-size mode (5 Dec 2026, pi7-model rebuild, owner order;
 * one-pass planning 22 Dec 2026, owner: "1 bar try korle hoina?"):
 * the user names the KB they need. The old mode walked a 6-rung
 * quality/DPI ladder, re-scanning the WHOLE file per rung — on a
 * 1,530-page PDF that meant up to six full passes. Now the file is
 * probed first (page count, embedded-image inventory, a few sample
 * images re-encoded to calibrate bytes-per-pixel), the quality/DPI
 * that should land on the target is computed up front, and the file
 * is compressed ONCE at those settings. Only if that pass still
 * misses the target does ONE computed correction pass run — never
 * six. Aimed 2 KB under the target (Pi7 safety margin). Advanced
 * options: strip metadata (info dict + page thumbnails) and convert
 * embedded images to grayscale. NOT built (not feasible in-browser
 * with pdf-lib): removing embedded fonts (un-embedding breaks text
 * rendering) and shrinking oversized pages (content-stream matrix
 * transforms break annotations/links) — the UI never promises them.
 *
 * Honesty rules: the result always reports the real byte counts, never
 * a promised ratio. If compression would make the file BIGGER, the
 * ORIGINAL file is returned (savedPercent 0) — a compressor must never
 * deliver a bigger file. In target-size mode, if the target cannot be
 * hit, the smallest attempt is returned with `targetMet: false` and the
 * UI says so instead of silently delivering a bigger file. (If the
 * ORIGINAL is already under the target, the target is met — the
 * delivered file is what is judged, not the attempt.)
 *
 * Implementation notes:
 * - pdf-lib is loaded with a dynamic `import()` INSIDE the function
 *   only — never a static import.
 * - pdf-lib's `save()` does NOT drop unreferenced objects, so replacing
 *   an image XObject in place never shrinks the file. When images were
 *   replaced, the document is rebuilt into a FRESH PDFDocument with
 *   `copyPages` (verified 27 Nov 2026: 16,556 B -> 954 B on a fixture),
 *   which copies only what the pages reference. The plain re-save path
 *   is used when no image was replaced, so metadata/outline survive.
 * - The rebuild drops document-level extras (outline, AcroForm). If the
 *   source has an AcroForm, the image pass is skipped entirely — a form
 *   must not be silently broken. Standard info-dict fields
 *   (Title/Author/Subject/Keywords/Creator/Producer) are copied over.
 * - The image pass needs canvas + createImageBitmap (browser only). In
 *   node (tests) it is skipped and the plain re-save runs instead.
 * - Only 8-bit DeviceRGB / DeviceGray Flate images and DCTDecode
 *   (JPEG) images are re-encoded. JPX/CCITT/JBIG2 images, images with
 *   an SMask, CMYK/Indexed images and tiny images (< 8 px) are skipped
 *   and counted honestly.
 *
 * Pure function (apart from the lazy library load): no network, no
 * storage, no DOM — except the canvas image pass, which is guarded.
 */

import { effectiveTargetBytes } from './targetSize';

export type PdfCompressionLevel = 'lossless' | 'light' | 'balanced' | 'strong';

// No hard size cap (owner order, 22 Dec 2026: "jekono size ar dite
// parbe" — any size PDF may be given). The old 50 MB cap refused
// large files outright. Instead the work below is memory-frugal:
// pages are visited one at a time with yields so progress/cancel
// stay alive, canvases are released after each image, only the best
// attempt's output is retained, and if the device genuinely runs
// out of memory the user gets an honest message — the file itself
// is never refused for its size.
export type PdfCompressPreset = 'email' | 'web' | 'print';

export interface PdfCompressSettings {
  level: PdfCompressionLevel;
  /** JPEG quality 0.1–1. */
  imageQuality: number;
  /** Max image resolution in DPI. */
  maxDpi: number;
}

export const PDF_COMPRESSION_LEVELS: Record<
  PdfCompressionLevel,
  { imageQuality: number; maxDpi: number; labelBn: string; labelEn: string }
> = {
  // Lossless (6 Dec 2026, Alignment 1A — PrintxPDF Light parity): a
  // plain pdf-lib re-save only. No image is re-encoded, so text stays
  // selectable and quality is untouched; the saving comes only from
  // dropping unused objects. imageQuality/maxDpi are unused here.
  lossless: { imageQuality: 1, maxDpi: 600, labelBn: 'কোনো ক্ষতি ছাড়া', labelEn: 'Lossless' },
  light: { imageQuality: 0.85, maxDpi: 300, labelBn: 'হালকা', labelEn: 'Light' },
  balanced: { imageQuality: 0.7, maxDpi: 150, labelBn: 'মাঝারি', labelEn: 'Balanced' },
  strong: { imageQuality: 0.5, maxDpi: 72, labelBn: 'শক্তিশালী', labelEn: 'Strong' },
};

/** Presets are just named settings — Email is the smallest, Print keeps the most quality. */
export const PDF_COMPRESS_PRESETS: Record<
  PdfCompressPreset,
  { level: PdfCompressionLevel; imageQuality: number; maxDpi: number; labelBn: string; labelEn: string }
> = {
  email: { level: 'strong', imageQuality: 0.5, maxDpi: 72, labelBn: 'ইমেইল (সবচেয়ে ছোট)', labelEn: 'Email (smallest)' },
  web: { level: 'balanced', imageQuality: 0.7, maxDpi: 150, labelBn: 'ওয়েব', labelEn: 'Web' },
  print: { level: 'light', imageQuality: 0.85, maxDpi: 300, labelBn: 'প্রিন্ট মান', labelEn: 'Print quality' },
};

/** Default settings — Light / Print (7 Dec 2026, owner order: Pi7-like, quality first). The old Balanced default (0.7 / 150 DPI) visibly degraded images; Light keeps print quality (0.85 / 300 DPI) while still shrinking the file. */
export const DEFAULT_COMPRESS_SETTINGS: PdfCompressSettings = {
  level: 'light',
  imageQuality: PDF_COMPRESSION_LEVELS.light.imageQuality,
  maxDpi: PDF_COMPRESSION_LEVELS.light.maxDpi,
};

export function clampQuality(q: number): number {
  if (!Number.isFinite(q)) return DEFAULT_COMPRESS_SETTINGS.imageQuality;
  return Math.min(1, Math.max(0.1, q));
}

export function clampDpi(dpi: number): number {
  if (!Number.isFinite(dpi)) return DEFAULT_COMPRESS_SETTINGS.maxDpi;
  return Math.min(600, Math.max(36, Math.round(dpi)));
}

/**
 * Resolve the effective settings for a level + manual overrides.
 * Manual overrides win; everything is clamped to sane ranges.
 */
export function resolveCompressSettings(
  level: PdfCompressionLevel = 'light',
  overrides: { imageQuality?: number; maxDpi?: number } = {},
): PdfCompressSettings {
  const base = PDF_COMPRESSION_LEVELS[level] ?? PDF_COMPRESSION_LEVELS.balanced;
  return {
    level,
    imageQuality: overrides.imageQuality === undefined ? base.imageQuality : clampQuality(overrides.imageQuality),
    maxDpi: overrides.maxDpi === undefined ? base.maxDpi : clampDpi(overrides.maxDpi),
  };
}

export function presetSettings(preset: PdfCompressPreset): PdfCompressSettings {
  const p = PDF_COMPRESS_PRESETS[preset] ?? PDF_COMPRESS_PRESETS.web;
  return { level: p.level, imageQuality: p.imageQuality, maxDpi: p.maxDpi };
}

/**
 * One-pass target planning (22 Dec 2026, owner: "1 bar try korle
 * hoina?"). Instead of walking a quality ladder over the whole
 * file, the needed settings are computed BEFORE the pass:
 *
 *   output ≈ overhead + pixels(dpi) × bytesPerPixel(quality)
 *
 * overhead = everything that is not a re-encodable image (text,
 * fonts, skipped images), measured by the probe. bytesPerPixel is
 * calibrated by re-encoding a few sample images at a reference
 * quality; it scales roughly with quality^1.6. The plan holds
 * quality near a good-looking 0.72 and solves the DPI that fits
 * the budget (binary search, since small images stop shrinking
 * once under the DPI cap); spare budget raises quality back toward
 * the user's chosen start, a hopeless budget lowers quality below
 * 0.72 at the DPI floor. Pure — unit-tested without a browser.
 */
export interface TargetImageInfo {
  width: number;
  height: number;
  /** Long edge of the largest page showing this image, in points. */
  pageLongPt: number;
}

export interface TargetPlanInput {
  originalBytes: number;
  /** Bytes we aim to land at/under (already includes safety margin). */
  effectiveTargetBytes: number;
  /** Re-encodable embedded images (unique). */
  images: TargetImageInfo[];
  /** Total stored bytes of those images in the source file. */
  imageBytes: number;
  /** Calibrated JPEG bytes per pixel at `referenceQuality`. */
  bytesPerPixel: number;
  referenceQuality: number;
  startQuality: number;
  startDpi: number;
  /** Pages in the document (rebuild overhead grows per page). */
  pageCount?: number;
}

export interface TargetPlan {
  imageQuality: number;
  maxDpi: number;
  /** Model estimate of the output size at these settings. */
  estimatedBytes: number;
}

const PLAN_QUALITY = 0.72;
const QUALITY_EXPONENT = 1.6;

function pixelsAtDpi(images: TargetImageInfo[], dpi: number): number {
  let total = 0;
  for (const img of images) {
    const maxEdge = maxImageEdgePx(img.pageLongPt, img.pageLongPt, dpi);
    const fitted = fitWithin(img.width, img.height, maxEdge);
    total += fitted.width * fitted.height;
  }
  return total;
}

function bytesPerPixelAt(input: TargetPlanInput, quality: number): number {
  const ref = Math.max(0.01, input.bytesPerPixel);
  return ref * Math.pow(clampQuality(quality) / clampQuality(input.referenceQuality), QUALITY_EXPONENT);
}

export function planTargetSettings(input: TargetPlanInput): TargetPlan {
  const startQuality = clampQuality(input.startQuality);
  const startDpi = clampDpi(input.startDpi);
  // Everything that is not a re-encodable image survives roughly
  // as-is (the re-save may shave a little; 0.95 allows for that).
  const overhead =
    Math.max(0, input.originalBytes - input.imageBytes) * 0.95 +
    // The rebuild writes a fresh page/content structure per page;
    // measured ~2.5 KB/page on the 600-page synthetic book.
    (input.pageCount ?? 0) * 2500;
  const estimate = (quality: number, dpi: number): number =>
    overhead + pixelsAtDpi(input.images, dpi) * bytesPerPixelAt(input, quality);

  if (input.images.length === 0) {
    return { imageQuality: startQuality, maxDpi: startDpi, estimatedBytes: Math.round(estimate(startQuality, startDpi)) };
  }
  // Aim a touch under the effective target: the model is calibrated
  // on samples, and landing just over would cost a second pass.
  // 0.88, not 0.97: measured on a 600-page synthetic book
  // (22 Dec 2026), the sample-calibrated model underestimated the
  // real output by ~15% (JPEG bytes-per-pixel rises as images get
  // smaller, and the rebuild adds per-page overhead). Aiming lower
  // keeps the single pass on target; the correction pass is the
  // fallback, not the plan.
  const budget = input.effectiveTargetBytes * 0.88 - overhead;
  if (budget <= 0) {
    // Even the non-image part alone busts the target — go as small
    // as the settings allow in the single pass.
    return { imageQuality: 0.1, maxDpi: 36, estimatedBytes: Math.round(estimate(0.1, 36)) };
  }
  const startEstimate = pixelsAtDpi(input.images, startDpi) * bytesPerPixelAt(input, startQuality);
  if (startEstimate <= budget) {
    // The user's chosen settings already fit — best quality, one pass.
    return { imageQuality: startQuality, maxDpi: startDpi, estimatedBytes: Math.round(overhead + startEstimate) };
  }
  // Hold quality near PLAN_QUALITY (never above the user's start)
  // and solve the DPI whose pixel count fits the budget.
  const planQuality = Math.min(startQuality, PLAN_QUALITY);
  const bpp = bytesPerPixelAt(input, planQuality);
  const pixelBudget = budget / bpp;
  if (pixelsAtDpi(input.images, 36) > pixelBudget) {
    // DPI floor reached and still over: lower quality to fit.
    const needed = budget / pixelsAtDpi(input.images, 36);
    const quality = clampQuality(
      input.referenceQuality * Math.pow(needed / Math.max(0.01, input.bytesPerPixel), 1 / QUALITY_EXPONENT),
    );
    return { imageQuality: Math.min(planQuality, quality), maxDpi: 36, estimatedBytes: Math.round(estimate(Math.min(planQuality, quality), 36)) };
  }
  let lo = 36;
  let hi = startDpi;
  for (let i = 0; i < 24; i += 1) {
    const mid = (lo + hi) / 2;
    if (pixelsAtDpi(input.images, mid) <= pixelBudget) lo = mid;
    else hi = mid;
  }
  const dpi = clampDpi(Math.floor(lo));
  // Spare budget at this DPI (small images capped out) goes back
  // into quality, up to the user's chosen start.
  const pixels = pixelsAtDpi(input.images, dpi);
  const spareQuality = clampQuality(
    input.referenceQuality *
      Math.pow(budget / Math.max(1, pixels) / Math.max(0.01, input.bytesPerPixel), 1 / QUALITY_EXPONENT),
  );
  const quality = Math.max(planQuality, Math.min(startQuality, spareQuality));
  return { imageQuality: quality, maxDpi: dpi, estimatedBytes: Math.round(estimate(quality, dpi)) };
}

/**
 * The single correction pass, if the planned pass still misses:
 * scale DPI and quality by the observed miss ratio (size grows
 * with dpi² and quality^1.6, so the exponents split the work).
 * Pure.
 */
export function adjustTargetSettings(
  step: { imageQuality: number; maxDpi: number },
  outputBytes: number,
  effectiveTargetBytes: number,
): { imageQuality: number; maxDpi: number } {
  const ratio = Math.min(1, (effectiveTargetBytes * 0.94) / Math.max(1, outputBytes));
  return {
    imageQuality: clampQuality(step.imageQuality * Math.pow(ratio, 0.3)),
    maxDpi: clampDpi(Math.floor(step.maxDpi * Math.pow(ratio, 0.5))),
  };
}

export interface PdfCompressOptions {
  level?: PdfCompressionLevel;
  /** JPEG quality 0.1–1 (overrides the level default). */
  imageQuality?: number;
  /** Max image resolution in DPI (overrides the level default). */
  maxDpi?: number;
  /** Target-size mode: try to get under this many bytes. Null = off. */
  targetBytes?: number | null;
  /** Advanced option: clear the info dict (title/author/…) and drop
   *  page thumbnails. Default false (metadata survives). */
  stripMetadata?: boolean;
  /** Advanced option: re-encode embedded images as grayscale.
   *  Default false. */
  grayscale?: boolean;
  /** Optional progress callback (17 Dec 2026 depth slice): real
   *  stages only — reading, then per-attempt compressing with page
   *  counts from the image pass, saving, done. No invented percent:
   *  target mode may stop before the last attempt. */
  onProgress?: (progress: PdfCompressProgress) => void;
  /** Cancel a long compression (large files). Aborting rejects with
   *  an AbortError ('Compression cancelled'). */
  signal?: AbortSignal;
}

export function compressionCancelledError(): Error {
  const err = new Error('Compression cancelled');
  err.name = 'AbortError';
  return err;
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw compressionCancelledError();
}

/** Yield so progress paints and a cancel tap can land between pages. */
function yieldToUi(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function isMemoryError(err: unknown): boolean {
  if (err instanceof RangeError) return true;
  const message = err instanceof Error ? err.message : String(err);
  return /out of memory|allocation failed|memory limit|invalid array length/i.test(message);
}

export const PDF_COMPRESS_MEMORY_ERROR =
  'This PDF is too large for this device to process — its memory ran out while compressing. ' +
  'Try again with other tabs/apps closed, or split the PDF into smaller parts first.';

export interface PdfCompressProgress {
  stage: 'reading' | 'compressing' | 'saving' | 'done';
  /** Current attempt (1-based); 0 while reading. */
  attempt: number;
  /** Passes so far (1 = the planned pass; 2 only if a correction runs). */
  attemptsTotal: number;
  /** Pages whose images have been visited in this attempt. */
  pagesDone: number;
  /** Pages in the document (0 until known). */
  pagesTotal: number;
}

export interface PdfCompressionResult {
  /** The compressed PDF — or the ORIGINAL file when nothing saved. */
  blob: Blob;
  /** Input size in bytes. */
  originalBytes: number;
  /** Output size in bytes. */
  newBytes: number;
  /** Percent saved: (original - new) / original * 100 (0 when nothing saved). */
  savedPercent: number;
  /** Target-size mode: true when the target was hit, false when it was
   *  not, null when no target was set. */
  targetMet: boolean | null;
  /** The target in bytes (null when target-size mode is off). */
  targetBytes: number | null;
  /** How many compression passes ran (1 normally, 2 with a correction). */
  attempts: number;
  /** Images actually downsampled/re-encoded in the DELIVERED file. */
  imagesProcessed: number;
  /** Images found but left alone (unsupported format, too small, …). */
  imagesSkipped: number;
  level: PdfCompressionLevel;
}

function savedPercentOf(originalBytes: number, newBytes: number): number {
  if (newBytes >= originalBytes) return 0;
  return Math.round(((originalBytes - newBytes) / originalBytes) * 1000) / 10;
}

/** Long edge of an image, in px, allowed at `maxDpi` on a page of this size (points). */
export function maxImageEdgePx(pageWidthPt: number, pageHeightPt: number, maxDpi: number): number {
  const inches = Math.max(pageWidthPt, pageHeightPt) / 72;
  return Math.max(8, Math.floor(inches * clampDpi(maxDpi)));
}

export function fitWithin(width: number, height: number, maxEdge: number): { width: number; height: number } {
  const long = Math.max(width, height);
  if (long <= maxEdge) return { width, height };
  const scale = maxEdge / long;
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

function canvasAvailable(): boolean {
  try {
    return (
      typeof document !== 'undefined' &&
      typeof document.createElement === 'function' &&
      typeof (globalThis as unknown as { createImageBitmap?: unknown }).createImageBitmap === 'function'
    );
  } catch {
    return false;
  }
}

function canvasToJpegBytes(canvas: HTMLCanvasElement, quality: number): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas JPEG export failed'));
          return;
        }
        blob.arrayBuffer().then(
          (buf) => resolve(new Uint8Array(buf)),
          (e) => reject(e instanceof Error ? e : new Error('Canvas JPEG export failed')),
        );
      },
      'image/jpeg',
      clampQuality(quality),
    );
  });
}

function drawToCanvas(
  source: CanvasImageSource,
  width: number,
  height: number,
  grayscale = false,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is unavailable in this browser');
  ctx.drawImage(source, 0, 0, width, height);
  if (grayscale) {
    // Luminance desaturation on the drawn pixels (Rec. 601 weights).
    const imageData = ctx.getImageData(0, 0, width, height);
    const d = imageData.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
    ctx.putImageData(imageData, 0, 0);
  }
  return canvas;
}

interface ImagePassCounts {
  processed: number;
  skipped: number;
}

type PdfLib = typeof import('pdf-lib');

/**
 * Decode one embedded image to a canvas at the target size.
 * Returns null when the image is not re-encodable (unsupported
 * colour space / bit depth / short sample data). Shared by the
 * image pass and the target-mode sample calibration.
 */
async function decodeImageToCanvas(
  obj: { getContents(): Uint8Array },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dict: { lookup(name: any): any },
  filters: string[],
  width: number,
  height: number,
  target: { width: number; height: number },
  pdfLib: PdfLib,
  grayscale: boolean,
): Promise<HTMLCanvasElement | null> {
  const { PDFName, PDFNumber, PDFArray, decodePDFRawStream } = pdfLib;
  if (filters.includes('/DCTDecode')) {
    const bitmap = await createImageBitmap(
      new Blob([obj.getContents() as BlobPart], { type: 'image/jpeg' }),
    );
    try {
      return drawToCanvas(bitmap, target.width, target.height, grayscale);
    } finally {
      bitmap.close();
    }
  }
  const bpcObj = dict.lookup(PDFName.of('BitsPerComponent'));
  const bpc = bpcObj instanceof PDFNumber ? bpcObj.asNumber() : 0;
  if (bpc !== 8) return null;
  const csObj = dict.lookup(PDFName.of('ColorSpace'));
  let colorSpace = '';
  if (csObj instanceof PDFName) colorSpace = csObj.asString();
  else if (csObj instanceof PDFArray) {
    const first = csObj.lookup(0, PDFName);
    colorSpace = first ? first.asString() : '';
  }
  if (colorSpace !== '/DeviceRGB' && colorSpace !== '/DeviceGray') return null;
  const samples = decodePDFRawStream(obj as never).decode();
  const expected = width * height * (colorSpace === '/DeviceRGB' ? 3 : 1);
  if (samples.length < expected) return null;
  const full = document.createElement('canvas');
  full.width = width;
  full.height = height;
  const fullCtx = full.getContext('2d');
  if (!fullCtx) return null;
  const imageData = fullCtx.createImageData(width, height);
  if (colorSpace === '/DeviceRGB') {
    for (let i = 0; i < width * height; i += 1) {
      imageData.data[i * 4] = samples[i * 3];
      imageData.data[i * 4 + 1] = samples[i * 3 + 1];
      imageData.data[i * 4 + 2] = samples[i * 3 + 2];
      imageData.data[i * 4 + 3] = 255;
    }
  } else {
    for (let i = 0; i < width * height; i += 1) {
      const v = samples[i];
      imageData.data[i * 4] = v;
      imageData.data[i * 4 + 1] = v;
      imageData.data[i * 4 + 2] = v;
      imageData.data[i * 4 + 3] = 255;
    }
  }
  fullCtx.putImageData(imageData, 0, 0);
  const canvas = drawToCanvas(full, target.width, target.height, grayscale);
  full.width = 0;
  full.height = 0;
  return canvas;
}

/**
 * Downsample + JPEG re-encode the images of one loaded document.
 * Returns the counts. Throws nothing — per-image failures count as skipped.
 * Requires canvas + createImageBitmap (browser only); callers must guard.
 */
async function imagePass(
  doc: Awaited<ReturnType<PdfLib['PDFDocument']['load']>>,
  pdfLib: PdfLib,
  quality: number,
  maxDpi: number,
  grayscale = false,
  onPage?: (pagesDone: number, pagesTotal: number) => void,
  signal?: AbortSignal,
): Promise<ImagePassCounts> {
  const { PDFName, PDFDict, PDFRawStream, PDFNumber, PDFArray } = pdfLib;
  let processed = 0;
  let skipped = 0;
  // The same image XObject is often shared by many pages (a logo on
  // every page). Re-encoding it per page wasted seconds on long
  // files and inflated the processed count; remember the outcome
  // per object and reuse it (phase2 fix, 18 Dec 2026).
  const seen = new Map<string, { replacementRef: unknown } | 'skipped'>();

  const pages = doc.getPages();
  let pagesDone = 0;
  for (const page of pages) {
    throwIfAborted(signal);
    pagesDone += 1;
    onPage?.(pagesDone, pages.length);
    // Page-by-page with periodic yields: a several-hundred-page file
    // must not freeze the page or block the cancel button.
    if (pagesDone % 5 === 0) await yieldToUi();
    let resources: unknown = null;
    try {
      resources = page.node.Resources();
    } catch {
      continue;
    }
    if (!(resources instanceof PDFDict)) continue;
    const xobjects = resources.lookup(PDFName.of('XObject'));
    if (!(xobjects instanceof PDFDict)) continue;
    const maxEdge = maxImageEdgePx(page.getWidth(), page.getHeight(), maxDpi);

    for (const [name, ref] of xobjects.entries()) {
      // Key includes the page's max edge: the same image shown
      // bigger on another page may need a larger replacement.
      const refKey = `${String(ref)}|${maxEdge}`;
      const prior = seen.get(refKey);
      if (prior !== undefined) {
        if (prior !== 'skipped') {
          xobjects.set(name, prior.replacementRef as never);
        }
        continue;
      }
      try {
        const obj = doc.context.lookup(ref);
        if (!(obj instanceof PDFRawStream)) {
          seen.set(refKey, 'skipped');
          continue;
        }
        const dict = obj.dict;
        const subtype = dict.lookup(PDFName.of('Subtype'));
        if (!(subtype instanceof PDFName) || subtype.asString() !== '/Image') {
          // Form/pattern XObjects are not images — do not report
          // them to the user as "images skipped".
          seen.set(refKey, 'skipped');
          continue;
        }
        // Transparency masks must survive — never touch masked images.
        if (dict.lookup(PDFName.of('SMask'))) {
          skipped += 1;
          seen.set(refKey, 'skipped');
          continue;
        }
        const widthObj = dict.lookup(PDFName.of('Width'));
        const heightObj = dict.lookup(PDFName.of('Height'));
        if (!(widthObj instanceof PDFNumber) || !(heightObj instanceof PDFNumber)) {
          skipped += 1;
          seen.set(refKey, 'skipped');
          continue;
        }
        const width = widthObj.asNumber();
        const height = heightObj.asNumber();
        if (width < 8 || height < 8) {
          skipped += 1;
          seen.set(refKey, 'skipped');
          continue;
        }
        // Filter names (single name or array of names).
        const filterObj = dict.lookup(PDFName.of('Filter'));
        const filters: string[] = [];
        if (filterObj instanceof PDFName) filters.push(filterObj.asString());
        else if (filterObj instanceof PDFArray) {
          for (let i = 0; i < filterObj.size(); i += 1) {
            const f = filterObj.lookup(i, PDFName);
            if (f) filters.push(f.asString());
          }
        }
        if (filters.some((f) => f === '/JPXDecode' || f === '/CCITTFaxDecode' || f === '/JBIG2Decode')) {
          skipped += 1;
          seen.set(refKey, 'skipped');
          continue;
        }
        const isJpeg = filters.includes('/DCTDecode');
        const target = fitWithin(width, height, maxEdge);
        const needsDownscale = target.width < width || target.height < height;
        // A JPEG at high quality that is already small enough gains nothing.
        if (isJpeg && !needsDownscale && quality >= 0.9) {
          skipped += 1;
          seen.set(refKey, 'skipped');
          continue;
        }

        const decoded = await decodeImageToCanvas(
          obj, dict, filters, width, height, target, pdfLib, grayscale,
        );
        if (!decoded) {
          skipped += 1;
          seen.set(refKey, 'skipped');
          continue;
        }
        const canvas = decoded;

        const jpegBytes = await canvasToJpegBytes(canvas, quality);
        // Release the canvas backing store right away — on a large
        // file, holding every page's canvas is what exhausts memory.
        canvas.width = 0;
        canvas.height = 0;
        const replacement = await doc.embedJpg(jpegBytes);
        xobjects.set(name, replacement.ref);
        seen.set(refKey, { replacementRef: replacement.ref });
        processed += 1;
      } catch (err) {
        // Cancel and genuine memory exhaustion are not per-image
        // skips — they stop the whole run honestly.
        if ((err instanceof Error && err.name === 'AbortError') || isMemoryError(err)) throw err;
        skipped += 1;
        seen.set(refKey, 'skipped');
      }
    }
  }
  return { processed, skipped };
}

function hasAcroForm(
  doc: Awaited<ReturnType<PdfLib['PDFDocument']['load']>>,
  pdfLib: PdfLib,
): boolean {
  try {
    return !!doc.catalog.lookup(pdfLib.PDFName.of('AcroForm'));
  } catch {
    return false;
  }
}

function copyInfoDict(
  src: Awaited<ReturnType<PdfLib['PDFDocument']['load']>>,
  dst: Awaited<ReturnType<PdfLib['PDFDocument']['create']>>,
): void {
  try {
    const title = src.getTitle();
    if (title) dst.setTitle(title);
    const author = src.getAuthor();
    if (author) dst.setAuthor(author);
    const subject = src.getSubject();
    if (subject) dst.setSubject(subject);
    const keywords = src.getKeywords();
    if (keywords) dst.setKeywords(keywords.split(/[,\s]+/).filter(Boolean));
    const creator = src.getCreator();
    if (creator) dst.setCreator(creator);
    const producer = src.getProducer();
    if (producer) dst.setProducer(producer);
  } catch {
    // Metadata is best-effort; a failure here must not break compression.
  }
}

/** Clear the info dict and drop page thumbnails (advanced option).
 *  Best-effort: a failure here must not break compression. */
function stripDocumentMetadata(
  doc: Awaited<ReturnType<PdfLib['PDFDocument']['load']>>,
  pdfLib: PdfLib,
): void {
  try {
    doc.setTitle('');
    doc.setAuthor('');
    doc.setSubject('');
    doc.setKeywords([]);
    doc.setCreator('');
    doc.setProducer('');
    for (const page of doc.getPages()) {
      try {
        page.node.delete(pdfLib.PDFName.of('Thumb'));
      } catch {
        // One stubborn page must not break the strip.
      }
    }
  } catch {
    // Metadata is best-effort; a failure here must not break compression.
  }
}

interface CompressOnceResult {
  blob: Blob;
  imagesProcessed: number;
  imagesSkipped: number;
}

interface AdvancedCompressOptions {
  stripMetadata: boolean;
  grayscale: boolean;
  /** Lossless mode: plain re-save only, never touch the images. */
  lossless?: boolean;
}

interface TargetProbe {
  images: TargetImageInfo[];
  imageBytes: number;
  bytesPerPixel: number;
  referenceQuality: number;
}

/**
 * Probe a loaded document for one-pass target planning: inventory
 * the unique re-encodable images (dimensions + stored bytes, no
 * decoding), then re-encode a small spread of sample images at the
 * reference quality to calibrate bytes-per-pixel for THIS file
 * (a scanned-text book and a photo album differ by 10x). Sampling
 * is capped at 6 images / 1200 px edge so it stays fast even on a
 * 1,500-page file. Without canvas (node) the source images' own
 * bytes-per-pixel is the calibration fallback.
 */
async function probeForTarget(
  doc: Awaited<ReturnType<PdfLib['PDFDocument']['load']>>,
  pdfLib: PdfLib,
  grayscale: boolean,
  signal?: AbortSignal,
): Promise<TargetProbe> {
  const { PDFName, PDFDict, PDFRawStream, PDFNumber, PDFArray } = pdfLib;
  const referenceQuality = PLAN_QUALITY;
  interface Found extends TargetImageInfo {
    ref: unknown;
    bytes: number;
    filters: string[];
  }
  const found = new Map<string, Found>();
  for (const page of doc.getPages()) {
    throwIfAborted(signal);
    let resources: unknown = null;
    try {
      resources = page.node.Resources();
    } catch {
      continue;
    }
    if (!(resources instanceof PDFDict)) continue;
    const xobjects = resources.lookup(PDFName.of('XObject'));
    if (!(xobjects instanceof PDFDict)) continue;
    const pageLongPt = Math.max(page.getWidth(), page.getHeight());
    for (const [, ref] of xobjects.entries()) {
      const key = String(ref);
      const prior = found.get(key);
      if (prior) {
        prior.pageLongPt = Math.max(prior.pageLongPt, pageLongPt);
        continue;
      }
      try {
        const obj = doc.context.lookup(ref);
        if (!(obj instanceof PDFRawStream)) continue;
        const dict = obj.dict;
        const subtype = dict.lookup(PDFName.of('Subtype'));
        if (!(subtype instanceof PDFName) || subtype.asString() !== '/Image') continue;
        if (dict.lookup(PDFName.of('SMask'))) continue;
        const widthObj = dict.lookup(PDFName.of('Width'));
        const heightObj = dict.lookup(PDFName.of('Height'));
        if (!(widthObj instanceof PDFNumber) || !(heightObj instanceof PDFNumber)) continue;
        const width = widthObj.asNumber();
        const height = heightObj.asNumber();
        if (width < 8 || height < 8) continue;
        const filterObj = dict.lookup(PDFName.of('Filter'));
        const filters: string[] = [];
        if (filterObj instanceof PDFName) filters.push(filterObj.asString());
        else if (filterObj instanceof PDFArray) {
          for (let i = 0; i < filterObj.size(); i += 1) {
            const f = filterObj.lookup(i, PDFName);
            if (f) filters.push(f.asString());
          }
        }
        if (filters.some((f) => f === '/JPXDecode' || f === '/CCITTFaxDecode' || f === '/JBIG2Decode')) continue;
        if (!filters.includes('/DCTDecode')) {
          const bpcObj = dict.lookup(PDFName.of('BitsPerComponent'));
          if (!(bpcObj instanceof PDFNumber) || bpcObj.asNumber() !== 8) continue;
          const csObj = dict.lookup(PDFName.of('ColorSpace'));
          let colorSpace = '';
          if (csObj instanceof PDFName) colorSpace = csObj.asString();
          else if (csObj instanceof PDFArray) {
            const first = csObj.lookup(0, PDFName);
            colorSpace = first ? first.asString() : '';
          }
          if (colorSpace !== '/DeviceRGB' && colorSpace !== '/DeviceGray') continue;
        }
        found.set(key, {
          ref, width, height, pageLongPt, filters,
          bytes: obj.getContents().length,
        });
      } catch {
        // One unreadable image must not break the probe.
      }
    }
  }
  const images = [...found.values()];
  const imageBytes = images.reduce((sum, img) => sum + img.bytes, 0);
  const totalPixels = images.reduce((sum, img) => sum + img.width * img.height, 0);
  let bytesPerPixel = totalPixels > 0 ? imageBytes / totalPixels : 0.25;

  if (canvasAvailable() && images.length > 0) {
    // Spread up to 6 samples across the file by stored bytes, so
    // front-matter and body both count.
    const sorted = [...images].sort((a, b) => b.bytes - a.bytes);
    const picks: Found[] = [];
    const step = Math.max(1, Math.floor(sorted.length / 6));
    for (let i = 0; i < sorted.length && picks.length < 6; i += step) picks.push(sorted[i]);
    let sampleBytes = 0;
    let samplePixels = 0;
    for (const pick of picks) {
      throwIfAborted(signal);
      try {
        const obj = doc.context.lookup(pick.ref as never);
        if (!(obj instanceof PDFRawStream)) continue;
        // Sample near the likely operating size, not full size:
        // JPEG bytes-per-pixel at 1200 px badly underestimates the
        // rate at the few-hundred-px sizes tight targets need
        // (measured 22 Dec 2026, 600-page synthetic book).
        const target = fitWithin(pick.width, pick.height, 640);
        const canvas = await decodeImageToCanvas(
          obj, obj.dict, pick.filters, pick.width, pick.height, target, pdfLib, grayscale,
        );
        if (!canvas) continue;
        const jpeg = await canvasToJpegBytes(canvas, referenceQuality);
        canvas.width = 0;
        canvas.height = 0;
        sampleBytes += jpeg.length;
        samplePixels += target.width * target.height;
      } catch (err) {
        if ((err instanceof Error && err.name === 'AbortError') || isMemoryError(err)) throw err;
        // A failed sample just leaves the fallback calibration.
      }
    }
    // Samples encode at up to 1200 px edge; the real pass usually
    // encodes smaller, where JPEG bytes-per-pixel is higher.
    if (samplePixels > 0) bytesPerPixel = (sampleBytes / samplePixels) * 1.1;
  }
  return {
    images: images.map(({ width, height, pageLongPt }) => ({ width, height, pageLongPt })),
    imageBytes,
    bytesPerPixel,
    referenceQuality,
  };
}

async function compressOnce(
  pdfBytes: Uint8Array,
  settings: PdfCompressSettings,
  pdfLib: PdfLib,
  advanced: AdvancedCompressOptions = { stripMetadata: false, grayscale: false },
  onProgress?: (progress: PdfCompressProgress) => void,
  attempt = 1,
  attemptsTotal = 1,
  signal?: AbortSignal,
  preloadedDoc?: Awaited<ReturnType<PdfLib['PDFDocument']['load']>>,
): Promise<CompressOnceResult> {
  const { PDFDocument } = pdfLib;
  throwIfAborted(signal);
  let doc: Awaited<ReturnType<PdfLib['PDFDocument']['load']>>;
  if (preloadedDoc) {
    // Target mode probed this document already — reusing it saves
    // a full re-parse of a large file.
    doc = preloadedDoc;
  } else {
    try {
      doc = await PDFDocument.load(pdfBytes);
    } catch (err) {
      if (isMemoryError(err)) throw err;
      throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
    }
  }
  let imagesProcessed = 0;
  let imagesSkipped = 0;

  if (advanced.stripMetadata) stripDocumentMetadata(doc, pdfLib);

  // Image pass only when it can actually run and cannot break a form.
  // Lossless mode skips it entirely: no image is re-encoded.
  if (!advanced.lossless && canvasAvailable() && !hasAcroForm(doc, pdfLib)) {
    try {
      const counts = await imagePass(
        doc,
        pdfLib,
        settings.imageQuality,
        settings.maxDpi,
        advanced.grayscale,
        (pagesDone, pagesTotal) =>
          onProgress?.({ stage: 'compressing', attempt, attemptsTotal, pagesDone, pagesTotal }),
        signal,
      );
      imagesProcessed = counts.processed;
      imagesSkipped = counts.skipped;
    } catch (err) {
      if ((err instanceof Error && err.name === 'AbortError') || isMemoryError(err)) throw err;
      // Image pass failed wholesale — fall through to plain re-save.
      imagesProcessed = 0;
    }
  }

  throwIfAborted(signal);
  onProgress?.({
    stage: 'saving',
    attempt,
    attemptsTotal,
    pagesDone: doc.getPageCount(),
    pagesTotal: doc.getPageCount(),
  });
  // updateMetadata:false when stripping, so pdf-lib's save() does not
  // re-add Producer/Creator/dates to the info dict it just cleared.
  const saveOptions = { useObjectStreams: true, updateMetadata: !advanced.stripMetadata };
  let bytes: Uint8Array;
  if (imagesProcessed > 0) {
    // Rebuild so the replaced (orphaned) images are dropped — pdf-lib's
    // save() keeps unreferenced objects, so an in-place save would grow.
    const fresh = await PDFDocument.create();
    if (!advanced.stripMetadata) copyInfoDict(doc, fresh);
    const copied = await fresh.copyPages(doc, doc.getPageIndices());
    copied.forEach((page) => fresh.addPage(page));
    bytes = await fresh.save(saveOptions);
  } else {
    bytes = await doc.save(saveOptions);
  }
  return {
    blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
    imagesProcessed,
    imagesSkipped,
  };
}

/**
 * Best-effort PDF compression: re-save + (in the browser) image
 * downsampling / JPEG re-encoding at the chosen level, with an
 * optional target-size mode that computes the needed quality/DPI
 * up front and compresses in one planned pass (plus at most one
 * correction pass). The 'lossless' level is a
 * plain re-save only — no image is re-encoded, so quality and
 * selectable text are untouched.
 *
 * Default = Light (quality first, Pi7-like — owner order 7 Dec 2026). Never returns a
 * file bigger than the input — when nothing saves, the ORIGINAL blob
 * is returned with savedPercent 0.
 *
 * @throws when the input is empty or cannot be read as a PDF.
 */
export async function compressPdf(pdf: Blob, options: PdfCompressOptions = {}): Promise<PdfCompressionResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('compressPdf needs a non-empty PDF file');
  }
  throwIfAborted(options.signal);
  const originalBytes = pdf.size;
  const settings = resolveCompressSettings(options.level ?? 'light', {
    imageQuality: options.imageQuality,
    maxDpi: options.maxDpi,
  });
  const targetBytes =
    options.targetBytes !== undefined && options.targetBytes !== null && Number.isFinite(options.targetBytes) && options.targetBytes > 0
      ? Math.floor(options.targetBytes)
      : null;

  const onProgress = options.onProgress;
  onProgress?.({ stage: 'reading', attempt: 0, attemptsTotal: 1, pagesDone: 0, pagesTotal: 0 });
  // Lazy-load only: pdf-lib is fetched when the user actually compresses.
  const pdfLib = (await import('pdf-lib')) as PdfLib;
  let pdfBytes: Uint8Array;
  try {
    pdfBytes = new Uint8Array(await pdf.arrayBuffer());
  } catch (err) {
    if (isMemoryError(err)) throw new Error(PDF_COMPRESS_MEMORY_ERROR);
    throw err;
  }
  // No separate validation load: it parsed the whole file a second
  // time and held another copy — on a large file that alone could
  // exhaust memory. compressOnce loads once per attempt and reports
  // an unreadable file with the same honest error.

  const advanced: AdvancedCompressOptions = {
    stripMetadata: options.stripMetadata === true,
    grayscale: options.grayscale === true,
    lossless: settings.level === 'lossless',
  };
  // Aim 2 KB under the named target (Pi7 safety margin, shared
  // helper); targetMet is still reported against the named target.
  const effectiveTarget = targetBytes === null ? null : effectiveTargetBytes(targetBytes);
  let best: CompressOnceResult | null = null;
  let attempts = 0;
  try {
    // Decide the settings for the single planned pass. Target mode
    // probes the file and computes quality/DPI up front; the probed
    // document is reused for the pass (no second parse).
    let step = { imageQuality: settings.imageQuality, maxDpi: settings.maxDpi };
    let preloadedDoc: Awaited<ReturnType<PdfLib['PDFDocument']['load']>> | undefined;
    let probeImages = -1;
    if (effectiveTarget !== null && settings.level !== 'lossless') {
      try {
        preloadedDoc = await pdfLib.PDFDocument.load(pdfBytes);
      } catch (err) {
        if (isMemoryError(err)) throw err;
        throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
      }
      const probe = await probeForTarget(preloadedDoc, pdfLib, advanced.grayscale, options.signal);
      probeImages = probe.images.length;
      const plan = planTargetSettings({
        originalBytes,
        effectiveTargetBytes: effectiveTarget,
        images: probe.images,
        imageBytes: probe.imageBytes,
        bytesPerPixel: probe.bytesPerPixel,
        referenceQuality: probe.referenceQuality,
        startQuality: settings.imageQuality,
        startDpi: settings.maxDpi,
        pageCount: preloadedDoc.getPageCount(),
      });
      step = { imageQuality: plan.imageQuality, maxDpi: plan.maxDpi };
    }
    // One planned pass; at most ONE computed correction pass if it
    // still misses the target (never the old 6-rung ladder).
    for (;;) {
      throwIfAborted(options.signal);
      attempts += 1;
      onProgress?.({
        stage: 'compressing',
        attempt: attempts,
        attemptsTotal: attempts,
        pagesDone: 0,
        pagesTotal: 0,
      });
      const attempt = await compressOnce(
        pdfBytes,
        { ...settings, imageQuality: step.imageQuality, maxDpi: step.maxDpi },
        pdfLib,
        advanced,
        onProgress,
        attempts,
        attempts,
        options.signal,
        attempts === 1 ? preloadedDoc : undefined,
      );
      if (!best || attempt.blob.size < best.blob.size) best = attempt;
      if (effectiveTarget === null || attempt.blob.size <= effectiveTarget) break;
      // A correction pass only helps when images were actually
      // re-encoded and settings can still go lower.
      const canCorrect =
        attempts === 1 &&
        probeImages > 0 &&
        attempt.imagesProcessed > 0 &&
        (step.imageQuality > 0.11 || step.maxDpi > 37);
      if (!canCorrect) break;
      step = adjustTargetSettings(step, attempt.blob.size, effectiveTarget);
      await yieldToUi();
    }
  } catch (err) {
    if (isMemoryError(err)) throw new Error(PDF_COMPRESS_MEMORY_ERROR);
    throw err;
  }
  onProgress?.({
    stage: 'done',
    attempt: attempts,
    attemptsTotal: attempts,
    pagesDone: 0,
    pagesTotal: 0,
  });
  const winner = best as CompressOnceResult;
  const targetMet = targetBytes === null ? null : winner.blob.size <= targetBytes;

  // Never deliver a bigger file than the input.
  if (winner.blob.size >= originalBytes) {
    return {
      blob: pdf,
      originalBytes,
      newBytes: originalBytes,
      savedPercent: 0,
      // The delivered file is the original itself: the target is met
      // when the original is already under it.
      targetMet: targetBytes === null ? null : originalBytes <= targetBytes,
      targetBytes,
      attempts,
      imagesProcessed: 0,
      imagesSkipped: winner.imagesSkipped,
      level: settings.level,
    };
  }
  return {
    blob: winner.blob,
    originalBytes,
    newBytes: winner.blob.size,
    savedPercent: savedPercentOf(originalBytes, winner.blob.size),
    targetMet,
    targetBytes,
    attempts,
    imagesProcessed: winner.imagesProcessed,
    imagesSkipped: winner.imagesSkipped,
    level: settings.level,
  };
}
