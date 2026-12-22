// Eduvelto — shared render pipeline for the PDF batch (6 Dec 2026,
// PrintxPDF build, slice 2b: render pipelines).
//
// ONE helper for every tool that needs to look at PDF pages as pixels:
// pdf-blank-page-remover (ink coverage), pdf-grayscale-converter
// (luminance pass), pdf-comparer (pixel diff, later slice). The page
// is rendered once with pdf.js onto a canvas; the caller gets the
// canvas, its 2d context and the raw pixels, and decides what to do
// with them. Canvas access goes through the injected `PdfDomDeps`
// (same shape as pdfToJpg.ts) so Node tests can supply a fake canvas;
// the browser uses a real one.
//
// Engine: pdf.js (Mozilla, `pdfjs-dist` 5.4.624, LEGACY build), loaded
// with a dynamic `import()` INSIDE the functions only (never a static
// import), so the library is lazy-loaded when the user picks a file.
// Same worker setup as pdfToJpg.ts / pdfToText.ts.
//
// Pure functions (apart from the lazy library load): no network, no
// storage. `ImageData` is NOT a global in Node, so pixels are typed
// as `ImageDataLike` ({ data, width, height }) — a real ImageData
// satisfies it in the browser, a plain object satisfies it in tests.

import {
  defaultPdfDomDeps,
  type PdfCanvas,
  type PdfDomDeps,
} from './pdfToJpg';

export type { PdfCanvas, PdfDomDeps } from './pdfToJpg';

export interface ImageDataLike {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export interface RenderedCanvasPage {
  pageNumber: number;
  width: number;
  height: number;
  /** Exact page size in PDF points (viewport / scale, unrounded).
   *  width/scale drifts by up to ~0.3pt from px rounding. */
  pointWidth: number;
  pointHeight: number;
  canvas: PdfCanvas;
  ctx: CanvasRenderingContext2D;
  imageData: ImageDataLike;
}

export interface RenderPdfPagesOptions {
  /** Render scale: 1 = 72 DPI, 2 = 144 DPI. */
  scale: number;
  /** Max pages to render (default 50). */
  maxPages?: number;
  /** Called after each page renders: (done, total). */
  onProgress?: (done: number, total: number) => void;
  /** Canvas factory (real browser canvas by default; fake in tests). */
  deps?: PdfDomDeps;
}

type PdfJsLib = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
type PdfDocumentProxy = Awaited<ReturnType<PdfJsLib['getDocument']>['promise']>;

function defaultStandardFontDataUrl(): string {
  if (typeof window !== 'undefined') {
    // Browser: the 16 Foxit standard-font files copied to public/.
    const base = (import.meta.env.BASE_URL as string | undefined) ?? '/';
    return `${base.replace(/\/$/, '')}/pdfjs-standard-fonts/`;
  }
  // Node (vitest): resolve from the working directory (project root).
  return 'node_modules/pdfjs-dist/standard_fonts/';
}

/**
 * Shared pdf.js loader. `standardFontDataUrl` is only needed by
 * text extraction (pdfToMarkdown); page rendering works without it
 * (same as pdfToJpg.ts).
 */
export async function loadPdfJs(standardFontDataUrl?: string): Promise<{
  pdfjs: PdfJsLib;
  standardFontDataUrl: string;
}> {
  const pdfjs = (await import('pdfjs-dist/legacy/build/pdf.mjs')) as PdfJsLib;
  // Browser only: point pdf.js at its worker (bundled as an asset URL).
  // In Node tests there is no window and pdf.js uses its fake worker.
  if (typeof window !== 'undefined' && !pdfjs.GlobalWorkerOptions.workerSrc) {
    const { default: workerUrl } = await import(
      'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
    );
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  }
  return {
    pdfjs,
    standardFontDataUrl: standardFontDataUrl ?? defaultStandardFontDataUrl(),
  };
}

function isPasswordError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: string }).name === 'PasswordException'
  );
}

/** Open a PDF for rendering; maps pdf.js errors to plain messages. */
export async function openPdfForRender(
  pdf: Blob,
  standardFontDataUrl?: string,
): Promise<{ pdfjs: PdfJsLib; doc: PdfDocumentProxy }> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('openPdfForRender needs a non-empty PDF file');
  }
  const { pdfjs, standardFontDataUrl: fontUrl } = await loadPdfJs(standardFontDataUrl);
  let doc: PdfDocumentProxy;
  try {
    doc = await pdfjs.getDocument({
      data: new Uint8Array(await pdf.arrayBuffer()),
      standardFontDataUrl: fontUrl,
    }).promise;
  } catch (e) {
    if (isPasswordError(e)) {
      throw new Error('This PDF is password-protected — remove the password first');
    }
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
  return { pdfjs, doc };
}

/**
 * Render every page of a PDF to a canvas and hand each page to
 * `onPage` with its pixels. The document is loaded once; pages are
 * rendered in order. The caller owns what happens per page (measure
 * ink, repaint grey, diff pixels) — this helper only renders.
 *
 * @throws on empty/non-PDF input, password-protected PDFs, more pages
 *   than `maxPages`, or a bad scale.
 */
export async function renderPdfPages(
  pdf: Blob,
  options: RenderPdfPagesOptions,
  onPage: (page: RenderedCanvasPage) => void | Promise<void>,
): Promise<{ pageCount: number }> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('renderPdfPages needs a non-empty PDF file');
  }
  if (!Number.isFinite(options.scale) || options.scale < 0.25 || options.scale > 4) {
    throw new Error('Render scale must be between 0.25 and 4');
  }
  const maxPages = options.maxPages ?? Number.POSITIVE_INFINITY;
  if (maxPages !== Number.POSITIVE_INFINITY && (!Number.isInteger(maxPages) || maxPages < 1)) {
    throw new Error(`maxPages must be a whole number of 1 or more, got ${options.maxPages}`);
  }
  const deps = options.deps ?? defaultPdfDomDeps();
  const { doc } = await openPdfForRender(pdf);
  if (doc.numPages > maxPages) {
    throw new Error(
      `This PDF has ${doc.numPages} pages — this tool processes up to ${maxPages} pages at a time`,
    );
  }
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const viewport = page.getViewport({ scale: options.scale });
    const width = Math.max(1, Math.round(viewport.width));
    const height = Math.max(1, Math.round(viewport.height));
    const canvas = deps.createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get a 2d canvas context for this page');
    }
    // pdf.js 5.4 takes the canvas element (it gets the 2d context
    // itself); passing canvasContext instead is ignored when canvas
    // is present, so pass the canvas.
    await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
    const imageData = ctx.getImageData(0, 0, width, height) as unknown as ImageDataLike;
    await onPage({
      pageNumber: n,
      width,
      height,
      pointWidth: viewport.width / options.scale,
      pointHeight: viewport.height / options.scale,
      canvas,
      ctx,
      imageData,
    });
    options.onProgress?.(n, doc.numPages);
  }
  return { pageCount: doc.numPages };
}

/**
 * Share of pixels darker than near-white. A pixel counts as ink when
 * any channel drops below `darkBelow` (default 240 — a speck of
 * colour, a smudge or a faint page number still counts). Pure.
 */
export function inkCoverage(imageData: ImageDataLike, darkBelow = 240): number {
  const d = imageData.data;
  const pixels = Math.floor(d.length / 4);
  if (pixels === 0) return 0;
  let ink = 0;
  for (let i = 0; i < d.length; i += 4) {
    // Composite over white first: a transparent pixel (0,0,0,0) is
    // blank on the page, not black ink (depth9).
    const a = d[i + 3] / 255;
    const r = d[i] * a + 255 * (1 - a);
    const g = d[i + 1] * a + 255 * (1 - a);
    const b = d[i + 2] * a + 255 * (1 - a);
    if (r < darkBelow || g < darkBelow || b < darkBelow) ink += 1;
  }
  return ink / pixels;
}

/** True when the page holds no more ink than `maxInkFraction` (0–1). Pure. */
export function isBlankPage(imageData: ImageDataLike, maxInkFraction: number): boolean {
  return inkCoverage(imageData) <= maxInkFraction;
}

/** Luminance of one pixel (ITU-R BT.601, same weights as pdfCompressor). Pure. */
export function grayscaleValue(r: number, g: number, b: number): number {
  return Math.round(0.299 * r + 0.587 * g + 0.114 * b);
}

/**
 * Turn pixels grey in place (R = G = B = luminance). Alpha is left
 * alone. Pure.
 */
export function applyGrayscale(imageData: ImageDataLike): void {
  const d = imageData.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = grayscaleValue(d[i], d[i + 1], d[i + 2]);
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
  }
}
