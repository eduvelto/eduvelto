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
 * Target-size mode (5 Dec 2026, pi7-model rebuild, owner order):
 * the user names the KB they need and the tool steps the JPEG quality
 * AND the DPI down in fine steps from the chosen settings (best
 * quality first — the ladder only goes as low as the target forces),
 * so the delivered file is the best-quality version that fits the
 * target (aimed 2 KB under it, Pi7 safety margin). Advanced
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
 * Quality ladder for target-size mode: start at the chosen quality,
 * then step down in fine 0.1 steps (0.85 rounds to the 0.8 rung).
 * At most 6 attempts — each attempt re-runs the whole compression,
 * so the ladder is short on purpose. Fine steps are what make the
 * mode quality-preserving: the delivered file is the best-quality
 * version that fits the target, not a jump from 0.7 straight to 0.45.
 */
export function targetQualitySteps(startQuality: number): number[] {
  const start = clampQuality(startQuality);
  const steps: number[] = [start];
  for (const q of [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1]) {
    if (q < start) steps.push(q);
    if (steps.length >= 6) break;
  }
  return steps;
}

/**
 * Target-size ladder (7 Dec 2026, P1-1): quality AND DPI step down
 * together. Quality alone cannot reach tight targets — the images
 * stay large even at q0.1 when they are still 300 DPI, and DPI is
 * the bigger lever (a 300 DPI photo has ~17x the pixels of a 72 DPI
 * one). DPI follows the level thresholds: above 0.7 keeps the start
 * DPI (Light), 0.6–0.7 drops to 150 (Balanced), 0.5 and below drops
 * to 72 (Strong); DPI never rises above the start DPI. Pure.
 * Hand-check (0.85, 300): (0.85,300) (0.8,300) (0.7,150) (0.6,150)
 * (0.5,72) (0.4,72). Hand-check (0.7, 150): (0.7,150) (0.6,150)
 * (0.5,72) (0.4,72) (0.3,72) (0.2,72).
 */
export function targetLadderSteps(
  startQuality: number,
  startDpi: number,
): Array<{ imageQuality: number; maxDpi: number }> {
  const start = clampDpi(startDpi);
  return targetQualitySteps(startQuality).map((imageQuality) => ({
    imageQuality,
    maxDpi:
      imageQuality > 0.7 ? start : imageQuality > 0.5 ? Math.min(start, 150) : Math.min(start, 72),
  }));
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
  /** Attempts that may run in total (target mode: the ladder length). */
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
  /** How many compression attempts ran (1 without a target). */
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
  const { PDFName, PDFDict, PDFRawStream, PDFNumber, PDFArray, decodePDFRawStream } = pdfLib;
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
        const bpcObj = dict.lookup(PDFName.of('BitsPerComponent'));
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

        let canvas: HTMLCanvasElement;
        if (isJpeg) {
          const jpegBytes = obj.getContents();
          const bitmap = await createImageBitmap(
            new Blob([jpegBytes as BlobPart], { type: 'image/jpeg' }),
          );
          try {
            canvas = drawToCanvas(bitmap, target.width, target.height, grayscale);
          } finally {
            bitmap.close();
          }
        } else {
          // Flate/LZW/RunLength/ASCII: decode to raw samples, then paint.
          const bpc = bpcObj instanceof PDFNumber ? bpcObj.asNumber() : 0;
          if (bpc !== 8) {
            skipped += 1;
            continue;
          }
          const csObj = dict.lookup(PDFName.of('ColorSpace'));
          let colorSpace = '';
          if (csObj instanceof PDFName) colorSpace = csObj.asString();
          else if (csObj instanceof PDFArray) {
            const first = csObj.lookup(0, PDFName);
            colorSpace = first ? first.asString() : '';
          }
          if (colorSpace !== '/DeviceRGB' && colorSpace !== '/DeviceGray') {
            skipped += 1;
            continue;
          }
          const samples = decodePDFRawStream(obj).decode();
          const expected = width * height * (colorSpace === '/DeviceRGB' ? 3 : 1);
          if (samples.length < expected) {
            skipped += 1;
            continue;
          }
          const full = document.createElement('canvas');
          full.width = width;
          full.height = height;
          const fullCtx = full.getContext('2d');
          if (!fullCtx) {
            skipped += 1;
            continue;
          }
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
          canvas = drawToCanvas(full, target.width, target.height, grayscale);
          full.width = 0;
          full.height = 0;
        }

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

async function compressOnce(
  pdfBytes: Uint8Array,
  settings: PdfCompressSettings,
  pdfLib: PdfLib,
  advanced: AdvancedCompressOptions = { stripMetadata: false, grayscale: false },
  onProgress?: (progress: PdfCompressProgress) => void,
  attempt = 1,
  attemptsTotal = 1,
  signal?: AbortSignal,
): Promise<CompressOnceResult> {
  const { PDFDocument } = pdfLib;
  throwIfAborted(signal);
  let doc: Awaited<ReturnType<PdfLib['PDFDocument']['load']>>;
  try {
    doc = await PDFDocument.load(pdfBytes);
  } catch (err) {
    if (isMemoryError(err)) throw err;
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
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
 * optional target-size mode that steps the quality down until the
 * target is hit (or the ladder runs out). The 'lossless' level is a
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

  const qualities =
    settings.level === 'lossless'
      ? [{ imageQuality: 1, maxDpi: settings.maxDpi }] // Lossless: one plain re-save; no ladder to walk.
      : targetBytes === null
        ? [{ imageQuality: settings.imageQuality, maxDpi: settings.maxDpi }]
        : targetLadderSteps(settings.imageQuality, settings.maxDpi);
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
  for (const step of qualities) {
    throwIfAborted(options.signal);
    attempts += 1;
    onProgress?.({
      stage: 'compressing',
      attempt: attempts,
      attemptsTotal: qualities.length,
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
      qualities.length,
      options.signal,
    );
    // Retain ONLY the best attempt's output; a worse attempt's blob
    // is dropped immediately so large files never stack copies.
    if (!best || attempt.blob.size < best.blob.size) best = attempt;
    if (effectiveTarget !== null && attempt.blob.size <= effectiveTarget) break;
    await yieldToUi();
  }
  } catch (err) {
    if (isMemoryError(err)) throw new Error(PDF_COMPRESS_MEMORY_ERROR);
    throw err;
  }
  onProgress?.({
    stage: 'done',
    attempt: attempts,
    attemptsTotal: qualities.length,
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
