// Eduvelto — Compare PDFs logic (6 Dec 2026, PDF batch step 5).
//
// Visual (pixel) comparison of two versions of a document (spec
// §2.25). Each page of both files is rendered
// at the same fixed scale and checked dot by dot:
// - changed pixels are painted red in the diff picture;
// - unchanged pixels fade to light grey, keeping the page shape;
// - each page reports a % difference.
//
// Works on scans (no text layer needed); it cannot list which
// sentence changed — for words, use pdf-to-text + a text diff.
// The result downloads as one diff PDF with one picture page per
// page of the longer file.
//
// Honest limits (spec §2.25, stated in the UI, never hidden):
// - Different page sizes/rotations show as fully changed — warn.
// - An added line shifts everything below it, so the whole column
//   below shows as changed (inherent to pixel diff).
// - Two scans of the same paper differ slightly in position/speckle,
//   so expect a small background % even with no changes.
// - Large files are slow — progress is reported per page, and the
//   render scale is capped.
//
// Rendering reuses the shared pdf.js loader (`openPdfForRender`
// from pdfRender.ts); the pixel math is pure and tested with
// hand-built pixels, because the Node fake canvas cannot tell two
// different text pages apart (both paint the same synthetic ink).

import { defaultPdfDomDeps, type PdfDomDeps } from './pdfToJpg';
import { openPdfForRender, type ImageDataLike } from './pdfRender';

export type { ImageDataLike } from './pdfRender';
import { assembleImagePdf, canvasToJpegBytes } from './pdfPageImages';
import { PDF_BATCH_MAX_MB } from './pdfSample';

export const PDF_COMPARE_MAX_MB = PDF_BATCH_MAX_MB;
/** Max pages per file (render loop is slow on long files). */
export const PDF_COMPARE_MAX_PAGES = 50;
/** Fixed render scale for both files: 150 DPI, so sizes match. */
export const PDF_COMPARE_RENDER_SCALE = 150 / 72;
/** JPEG quality for the diff / preview pictures. */
export const PDF_COMPARE_JPEG_QUALITY = 0.85;
/** Tolerance slider range (0–90), as the spec's UI states. */
export const PDF_COMPARE_TOLERANCE_MIN = 0;
export const PDF_COMPARE_TOLERANCE_MAX = 90;

/** Red used to paint changed pixels in the diff picture. */
export const DIFF_CHANGED_RGB = { r: 220, g: 38, b: 38 } as const;

export interface ComparePageDiff {
  pageNumber: number;
  /** Share of pixels that differ, 0–100. 100 for pages that exist in only one file. */
  percentDifferent: number;
  /** Which file this page exists in only, or null when it exists in both. */
  onlyIn: 'a' | 'b' | null;
  /** The diff picture (changed = red, unchanged = light grey). */
  diffJpeg: Blob;
  /** The rendered A page (blank white when the page exists only in B). */
  aJpeg: Blob;
  /** The rendered B page (blank white when the page exists only in A). */
  bJpeg: Blob;
  /** Page size in PDF points (the larger of the two renders). */
  width: number;
  height: number;
}

export interface ComparePdfsResult {
  pages: ComparePageDiff[];
  pageCount: number;
  pageCountA: number;
  pageCountB: number;
  /** One diff picture per page of the longer file. */
  diffPdf: Blob;
}

export interface ComparePdfsOptions {
  /** How different a pixel must be to count: 0–90 (default 10). */
  tolerance?: number;
  maxPages?: number;
  onProgress?: (done: number, total: number) => void;
  deps?: PdfDomDeps;
}

export function validateTolerance(tolerance: number): void {
  if (
    !Number.isFinite(tolerance) ||
    tolerance < PDF_COMPARE_TOLERANCE_MIN ||
    tolerance > PDF_COMPARE_TOLERANCE_MAX
  ) {
    throw new Error(
      `Tolerance must be between ${PDF_COMPARE_TOLERANCE_MIN} and ${PDF_COMPARE_TOLERANCE_MAX}`,
    );
  }
}

/** Luminance of one pixel (ITU-R BT.601, same weights as pdfRender). Pure. */
export function diffLuminance(r: number, g: number, b: number): number {
  return Math.round(0.299 * r + 0.587 * g + 0.114 * b);
}

/**
 * Pad a smaller image with white pixels to (width, height). Pure —
 * lets two renders of different sizes be compared on one canvas,
 * with the missing area counting as white (blank paper).
 */
export function padToSize(image: ImageDataLike, width: number, height: number): ImageDataLike {
  if (image.width === width && image.height === height) return image;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 255;
    data[i + 1] = 255;
    data[i + 2] = 255;
    data[i + 3] = 255;
  }
  const copyW = Math.min(image.width, width);
  const copyH = Math.min(image.height, height);
  for (let y = 0; y < copyH; y++) {
    for (let x = 0; x < copyW; x++) {
      const src = (y * image.width + x) * 4;
      const dst = (y * width + x) * 4;
      data[dst] = image.data[src];
      data[dst + 1] = image.data[src + 1];
      data[dst + 2] = image.data[src + 2];
      data[dst + 3] = image.data[src + 3];
    }
  }
  return { data, width, height };
}

export interface PixelDiffResult {
  percentDifferent: number;
  changedPixels: number;
  totalPixels: number;
  /** Same size as the inputs: changed = red, unchanged = light grey. */
  diff: ImageDataLike;
}

/**
 * Compare two same-size pixel buffers. A pixel counts as different
 * when its largest channel difference exceeds `tolerance`. Pure.
 */
export function diffPixels(
  a: ImageDataLike,
  b: ImageDataLike,
  tolerance: number,
): PixelDiffResult {
  if (a.width !== b.width || a.height !== b.height) {
    throw new Error('diffPixels needs two images of the same size — pad them first');
  }
  const expectedBytes = a.width * a.height * 4;
  if (
    !Number.isInteger(a.width) ||
    !Number.isInteger(a.height) ||
    a.width < 0 ||
    a.height < 0 ||
    a.data.length !== expectedBytes ||
    b.data.length !== expectedBytes
  ) {
    throw new Error('diffPixels pixel buffers do not match the image size');
  }
  validateTolerance(tolerance);
  const totalPixels = a.width * a.height;
  const diffData = new Uint8ClampedArray(a.data.length);
  let changed = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    const d = Math.max(
      Math.abs(a.data[i] - b.data[i]),
      Math.abs(a.data[i + 1] - b.data[i + 1]),
      Math.abs(a.data[i + 2] - b.data[i + 2]),
      Math.abs(a.data[i + 3] - b.data[i + 3]),
    );
    if (d > tolerance) {
      changed += 1;
      diffData[i] = DIFF_CHANGED_RGB.r;
      diffData[i + 1] = DIFF_CHANGED_RGB.g;
      diffData[i + 2] = DIFF_CHANGED_RGB.b;
      diffData[i + 3] = 255;
    } else {
      // Unchanged: fade the A pixel to light grey, keeping the shape.
      const lum = diffLuminance(a.data[i], a.data[i + 1], a.data[i + 2]);
      const faded = Math.round(255 - (255 - lum) * 0.2);
      diffData[i] = faded;
      diffData[i + 1] = faded;
      diffData[i + 2] = faded;
      diffData[i + 3] = 255;
    }
  }
  return {
    percentDifferent: totalPixels === 0 ? 0 : (changed / totalPixels) * 100,
    changedPixels: changed,
    totalPixels,
    diff: { data: diffData, width: a.width, height: a.height },
  };
}

/** A blank white pixel buffer of the given size. Pure. */
export function blankImageData(width: number, height: number): ImageDataLike {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 255;
    data[i + 1] = 255;
    data[i + 2] = 255;
    data[i + 3] = 255;
  }
  return { data, width, height };
}

/**
 * Wrap a plain `{ data, width, height }` pixel buffer in a REAL
 * `ImageData` for `putImageData`, via the context's own
 * `createImageData` (same pattern as pdfImageExtractor's
 * `makeImageData`). A real browser `putImageData` type-checks its
 * first argument: passing the plain object `diffPixels` returns
 * throws `TypeError: ... parameter 1 is not of type 'ImageData'`
 * on EVERY Run, with any input — which is how this shipped
 * (6 Dec 2026: reproduced with the tool's own samples and two
 * different uploaded PDFs; the Node fake canvas accepts anything,
 * so the tests never caught it). Falls back to the plain buffer
 * when the context offers no `createImageData` (Node fake canvas).
 */
export function toRealImageData(
  ctx: CanvasRenderingContext2D,
  image: ImageDataLike,
): ImageDataLike {
  try {
    const created = (
      ctx as unknown as {
        createImageData?: (w: number, h: number) => ImageDataLike;
      }
    ).createImageData?.(image.width, image.height);
    if (created && created.data instanceof Uint8ClampedArray) {
      created.data.set(image.data);
      return created;
    }
  } catch {
    // Fall through to the plain buffer.
  }
  return image;
}

/**
 * Compare two PDFs page by page.
 *
 * @throws on empty/non-PDF input, password-protected PDFs, files
 *   over the page cap, or a bad tolerance.
 */
export async function comparePdfs(
  a: Blob,
  b: Blob,
  options: ComparePdfsOptions = {},
): Promise<ComparePdfsResult> {
  if (!(a instanceof Blob) || a.size === 0 || !(b instanceof Blob) || b.size === 0) {
    throw new Error('comparePdfs needs two non-empty PDF files');
  }
  for (const f of [a, b]) {
    if (f.size > PDF_COMPARE_MAX_MB * 1024 * 1024) {
      throw new Error(`A PDF is larger than ${PDF_COMPARE_MAX_MB} MB — choose a smaller file`);
    }
  }
  const tolerance = options.tolerance ?? 10;
  validateTolerance(tolerance);
  const maxPages = options.maxPages ?? PDF_COMPARE_MAX_PAGES;
  if (!Number.isInteger(maxPages) || maxPages < 1) {
    throw new Error(`Compare page limit must be a whole number of 1 or more, got ${maxPages}`);
  }
  const deps = options.deps ?? defaultPdfDomDeps();
  const scale = PDF_COMPARE_RENDER_SCALE;

  const docA = await openPdfForRender(a);
  // Pre-fetch A's page proxies BEFORE opening B: with pdf.js's
  // fake worker (Node/tests) opening B makes A's later pages
  // throw "Invalid page request" when A is the longer file
  // (Batch 67A). Cached proxies render correctly afterwards.
  const pagesA = [];
  for (let n = 1; n <= docA.doc.numPages; n++) {
    pagesA.push(await docA.doc.getPage(n));
  }
  const docB = await openPdfForRender(b);
  const pageCountA = docA.doc.numPages;
  const pageCountB = docB.doc.numPages;
  const pageCount = Math.max(pageCountA, pageCountB);
  if (pageCount > maxPages) {
    throw new Error(
      `The longer PDF has ${pageCount} pages — this tool compares up to ${maxPages} pages at a time`,
    );
  }

  const pages: ComparePageDiff[] = [];
  const diffPages: Array<{ jpegBytes: Uint8Array; width: number; height: number }> = [];

  for (let n = 1; n <= pageCount; n++) {
    const onlyIn: 'a' | 'b' | null =
      n > pageCountA ? 'b' : n > pageCountB ? 'a' : null;

    // Render whichever pages exist at the fixed scale.
    let imgA: ImageDataLike | null = null;
    let imgB: ImageDataLike | null = null;
    let sizeA = { width: 0, height: 0 };
    let sizeB = { width: 0, height: 0 };
    let canvasA: { canvas: ReturnType<PdfDomDeps['createCanvas']>; width: number; height: number } | null = null;
    let canvasB: { canvas: ReturnType<PdfDomDeps['createCanvas']>; width: number; height: number } | null = null;

    if (n <= pageCountA) {
      const page = pagesA[n - 1];
      const viewport = page.getViewport({ scale });
      const width = Math.max(1, Math.round(viewport.width));
      const height = Math.max(1, Math.round(viewport.height));
      const canvas = deps.createCanvas(width, height);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not get a 2d canvas context for this page');
      await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
      imgA = ctx.getImageData(0, 0, width, height) as unknown as ImageDataLike;
      sizeA = { width: viewport.width / scale, height: viewport.height / scale };
      canvasA = { canvas, width, height };
    }
    if (n <= pageCountB) {
      const page = await docB.doc.getPage(n);
      const viewport = page.getViewport({ scale });
      const width = Math.max(1, Math.round(viewport.width));
      const height = Math.max(1, Math.round(viewport.height));
      const canvas = deps.createCanvas(width, height);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not get a 2d canvas context for this page');
      await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
      imgB = ctx.getImageData(0, 0, width, height) as unknown as ImageDataLike;
      sizeB = { width: viewport.width / scale, height: viewport.height / scale };
      canvasB = { canvas, width, height };
    }

    const width = Math.max(imgA?.width ?? 0, imgB?.width ?? 0);
    const height = Math.max(imgA?.height ?? 0, imgB?.height ?? 0);
    const normA = padToSize(imgA ?? blankImageData(width, height), width, height);
    const normB = padToSize(imgB ?? blankImageData(width, height), width, height);
    const { percentDifferent, diff } = diffPixels(normA, normB, tolerance);

    // Diff picture: paint the diff pixels onto a canvas and JPEG it.
    // putImageData needs a REAL ImageData (see toRealImageData) —
    // the plain object diffPixels returns crashes every Run here.
    const diffCanvas = deps.createCanvas(width, height);
    const diffCtx = diffCanvas.getContext('2d');
    if (!diffCtx) throw new Error('Could not get a 2d canvas context for the diff page');
    diffCtx.putImageData(toRealImageData(diffCtx, diff) as unknown as ImageData, 0, 0);
    const diffJpegBytes = await canvasToJpegBytes(diffCanvas, PDF_COMPARE_JPEG_QUALITY);
    const diffJpeg = new Blob([diffJpegBytes as BlobPart], { type: 'image/jpeg' });

    // A / B preview pictures (blank white when the page is missing).
    const aJpeg = canvasA
      ? new Blob([(await canvasToJpegBytes(canvasA.canvas, PDF_COMPARE_JPEG_QUALITY)) as BlobPart], { type: 'image/jpeg' })
      : new Blob([(await canvasToJpegBytes(blankCanvas(deps, width, height), PDF_COMPARE_JPEG_QUALITY)) as BlobPart], { type: 'image/jpeg' });
    const bJpeg = canvasB
      ? new Blob([(await canvasToJpegBytes(canvasB.canvas, PDF_COMPARE_JPEG_QUALITY)) as BlobPart], { type: 'image/jpeg' })
      : new Blob([(await canvasToJpegBytes(blankCanvas(deps, width, height), PDF_COMPARE_JPEG_QUALITY)) as BlobPart], { type: 'image/jpeg' });

    const pageWidthPt = Math.max(sizeA.width, sizeB.width);
    const pageHeightPt = Math.max(sizeA.height, sizeB.height);
    diffPages.push({ jpegBytes: diffJpegBytes, width: pageWidthPt, height: pageHeightPt });
    pages.push({
      pageNumber: n,
      // A page that exists in only one file is entirely changed.
      percentDifferent: onlyIn ? 100 : percentDifferent,
      onlyIn,
      diffJpeg,
      aJpeg,
      bJpeg,
      width: pageWidthPt,
      height: pageHeightPt,
    });
    options.onProgress?.(n, pageCount);
  }

  const diffPdf = await assembleImagePdf(diffPages);
  return { pages, pageCount, pageCountA, pageCountB, diffPdf };
}

function blankCanvas(
  deps: PdfDomDeps,
  width: number,
  height: number,
): ReturnType<PdfDomDeps['createCanvas']> {
  const canvas = deps.createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  return canvas;
}
