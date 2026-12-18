/**
 * PDF to JPG — pure logic + pdf.js rendering.
 *
 * Renders each page of a PDF to a JPG image.
 * Engine: pdf.js (Mozilla, `pdfjs-dist` 5.4.624, LEGACY build), loaded
 * with a dynamic `import()` INSIDE the functions only (never a static
 * import), so the library is lazy-loaded when the user picks a file.
 *
 * Version note (verified 27 Nov 2026): the current 6.x line (6.5.438)
 * needs ES2025 APIs (`Math.sumPrecise`, `Uint8Array.toHex`) that this
 * project's Node v24.22.1 does not have, and it dropped the legacy
 * build — so it cannot run in Node tests and would fail on older
 * browsers too. 5.4.624 (Nov 2025, same Mozilla repo) is the newest
 * line with a legacy build that runs in Node tests and all modern
 * browsers, so the legacy build is used here, in the browser as well.
 *
 * Pure functions (apart from the lazy library load): no network, no
 * storage. Canvas access goes through the injected `PdfDomDeps` so
 * Node tests can supply a fake canvas; the browser uses a real one.
 */

export const PDF_TO_JPG_MAX_MB = 10;
export const PDF_TO_JPG_MAX_PAGES = 50;
/**
 * Canvas safety cap (phase2 fix, 18 Dec 2026): an A0/A1 poster page
 * at 300 DPI is a ~140-megapixel canvas, which mobile browsers
 * refuse or crash on (blank image / dead tab). Rendering is refused
 * with a clear message above this many pixels — about an A3 page at
 * 300 DPI (4961x3508 ≈ 17.4 MP) still works; A2 at 300 DPI does not,
 * and the user is told to pick a lower DPI instead of getting a
 * silently blank JPG.
 */
export const PDF_RENDER_MAX_PIXELS = 24_000_000;

export function assertRenderSizeSafe(width: number, height: number): void {
  if (width * height > PDF_RENDER_MAX_PIXELS) {
    throw new Error(
      `This page is too large to render at the chosen quality (${width}x${height}px) — choose a lower DPI`,
    );
  }
}

export interface PdfPageSize {
  width: number;
  height: number;
}

export interface PdfInfo {
  pageCount: number;
  pages: PdfPageSize[];
}

export interface RenderedPage {
  pageNumber: number;
  width: number;
  height: number;
  blob: Blob;
}

export interface PdfToJpgOptions {
  /** Render scale: 1 = 72 DPI, 2 = 144 DPI, 3 = 216 DPI, 25/6 ≈ 300 DPI. */
  scale: number;
  /** JPEG quality 0.1–1 (ignored for PNG output). */
  quality: number;
  /** Output format: 'jpeg' (default) or 'png'. */
  format?: 'jpeg' | 'png';
  /** 1-based pages to render; default = every page. */
  pages?: number[];
  /** Max pages to render (default 50). */
  maxPages?: number;
  /** Called after each page renders: (done, total). */
  onProgress?: (done: number, total: number) => void;
}

export interface PdfCanvas {
  width: number;
  height: number;
  getContext(contextId: '2d'): CanvasRenderingContext2D | null;
  toBlob(callback: (blob: Blob | null) => void, type?: string, quality?: number): void;
  toDataURL?(type?: string, quality?: number): string;
}

export interface PdfDomDeps {
  createCanvas(width: number, height: number): PdfCanvas;
}

export function defaultPdfDomDeps(): PdfDomDeps {
  return {
    createCanvas: (width: number, height: number) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      return canvas as unknown as PdfCanvas;
    },
  };
}

export function isPdfFile(file: Blob, name?: string): boolean {
  return (
    file.type === 'application/pdf' ||
    (typeof name === 'string' && name.toLowerCase().endsWith('.pdf'))
  );
}

/** Strip directories and the .pdf suffix: "a/b/c.PDF" -> "c". */
export function baseNameOf(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  return base.replace(/\.pdf$/i, '').replace(/^[\s.]+|[\s.]+$/g, '') || 'pdf-page';
}

/** "report.pdf" page 2 of 3 -> "report-p2.jpg"; single page -> "report.jpg". */
export function jpegFileName(baseName: string, pageNumber: number, totalPages: number): string {
  return imageFileName(baseName, pageNumber, totalPages, 'jpeg');
}

/** Same naming as jpegFileName, for either output format. */
export function imageFileName(
  baseName: string,
  pageNumber: number,
  totalPages: number,
  format: 'jpeg' | 'png' = 'jpeg',
): string {
  const cleaned = baseName
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, '_')
    .trim()
    .replace(/^[\s.]+|[\s.]+$/g, '');
  const safe = (cleaned || 'pdf-page').slice(0, 100);
  const ext = format === 'png' ? 'png' : 'jpg';
  return totalPages <= 1 ? `${safe}.${ext}` : `${safe}-p${pageNumber}.${ext}`;
}

/** DPI presets: 72 / 144 / 216 / 300 (scale = DPI / 72). */
export const PDF_TO_JPG_DPI_PRESETS = [72, 144, 216, 300] as const;

/** Scale for a DPI value (300 DPI -> 25/6 ≈ 4.1667). */
export function scaleForDpi(dpi: number): number {
  return dpi / 72;
}

export function validateRenderOptions(scale: number, quality: number): void {
  if (!Number.isFinite(scale) || scale < 0.5 || scale > 4.2) {
    throw new Error('Scale must be between 0.5 and 4.2 (up to 300 DPI)');
  }
  if (!Number.isFinite(quality) || quality < 0.1 || quality > 1) {
    throw new Error('JPEG quality must be between 0.1 and 1');
  }
}

/** Pixel size of a rendered page: PDF points (1/72 inch) x scale. */
export function computeRenderSize(page: PdfPageSize, scale: number): PdfPageSize {
  return {
    width: Math.max(1, Math.round(page.width * scale)),
    height: Math.max(1, Math.round(page.height * scale)),
  };
}

type PdfJsLib = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
type PdfDocumentProxy = Awaited<ReturnType<PdfJsLib['getDocument']>['promise']>;

async function loadPdfJs(): Promise<PdfJsLib> {
  const pdfjs = (await import('pdfjs-dist/legacy/build/pdf.mjs')) as PdfJsLib;
  // Browser only: point pdf.js at its worker (bundled as an asset URL).
  // In Node tests there is no window and pdf.js uses its fake worker.
  if (typeof window !== 'undefined' && !pdfjs.GlobalWorkerOptions.workerSrc) {
    const { default: workerUrl } = await import(
      'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
    );
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  }
  return pdfjs;
}

function isPasswordError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: string }).name === 'PasswordException'
  );
}

function isInvalidPdfError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: string }).name === 'InvalidPDFException'
  );
}

/**
 * Read a PDF's page count and each page's size (in PDF points).
 *
 * @param pdf the source PDF as a File/Blob.
 * @throws when the input is empty/not a PDF, or password-protected.
 */
export async function getPdfInfo(pdf: Blob): Promise<PdfInfo> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('getPdfInfo needs a non-empty PDF file');
  }
  const pdfjs = await loadPdfJs();
  let doc: PdfDocumentProxy;
  try {
    doc = await pdfjs.getDocument({ data: new Uint8Array(await pdf.arrayBuffer()) }).promise;
  } catch (e) {
    if (isPasswordError(e)) {
      throw new Error('This PDF is password-protected — remove the password first');
    }
    if (isInvalidPdfError(e)) {
      throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
    }
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
  try {
    const pages: PdfPageSize[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const viewport = page.getViewport({ scale: 1 });
      pages.push({ width: viewport.width, height: viewport.height });
      page.cleanup();
    }
    return { pageCount: doc.numPages, pages };
  } finally {
    await doc.destroy().catch(() => undefined);
  }
}

/**
 * Render pages of a PDF to JPG or PNG Blobs (one per page).
 *
 * Loads the document once, then renders pages in order. `options.pages`
 * limits the render to the given 1-based pages (default: every page).
 * `options.format` picks JPG (default, honours `quality`) or PNG
 * (lossless, quality ignored). The canvas comes from `deps` (real
 * browser canvas by default; inject a fake one in Node tests — the
 * real image bytes are verified in a live browser, where a real
 * canvas exists).
 *
 * @throws on empty/non-PDF input, password-protected PDFs, more pages
 *   than `maxPages`, a page number out of range, or bad scale/quality.
 */
export async function renderPdfToJpegs(
  pdf: Blob,
  options: PdfToJpgOptions,
  deps: PdfDomDeps = defaultPdfDomDeps(),
): Promise<RenderedPage[]> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('renderPdfToJpegs needs a non-empty PDF file');
  }
  validateRenderOptions(options.scale, options.quality);
  const format = options.format ?? 'jpeg';
  if (format !== 'jpeg' && format !== 'png') {
    throw new Error(`Image format must be "jpeg" or "png", got "${format}"`);
  }
  const maxPages = options.maxPages ?? PDF_TO_JPG_MAX_PAGES;
  if (!Number.isInteger(maxPages) || maxPages < 1) {
    throw new Error(`maxPages must be a whole number of 1 or more, got ${options.maxPages}`);
  }
  const pdfjs = await loadPdfJs();
  let doc: PdfDocumentProxy;
  try {
    doc = await pdfjs.getDocument({ data: new Uint8Array(await pdf.arrayBuffer()) }).promise;
  } catch (e) {
    if (isPasswordError(e)) {
      throw new Error('This PDF is password-protected — remove the password first');
    }
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
  try {
  // Duplicates render once (first occurrence wins): rendering page 2
  // twice would also clash on the same output file name in a ZIP.
  const wanted = [
    ...new Set(options.pages ?? Array.from({ length: doc.numPages }, (_, i) => i + 1)),
  ];
  if (wanted.length === 0) {
    throw new Error('Select at least one page to convert');
  }
  // The cap is on pages CONVERTED, not document length: a 51-page PDF
  // with pages [1] converts fine; converting all 51 at once does not.
  if (wanted.length > maxPages) {
    throw new Error(
      `This PDF has ${doc.numPages} pages — this tool converts up to ${maxPages} pages at a time; select a page range of ${maxPages} pages or fewer`,
    );
  }
  wanted.forEach((p) => {
    if (!Number.isInteger(p) || p < 1 || p > doc.numPages) {
      throw new Error(
        `Page ${p} is out of range: this PDF has ${doc.numPages} page(s), use pages 1-${doc.numPages}`,
      );
    }
  });
  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  const out: RenderedPage[] = [];
  for (let i = 0; i < wanted.length; i++) {
    const n = wanted[i];
    const page = await doc.getPage(n);
    const viewport = page.getViewport({ scale: options.scale });
    const width = Math.max(1, Math.round(viewport.width));
    const height = Math.max(1, Math.round(viewport.height));
    assertRenderSizeSafe(width, height);
    const canvas = deps.createCanvas(width, height);
    // pdf.js 5.4 takes the canvas element (it gets the 2d context
    // itself); passing canvasContext instead is ignored when canvas
    // is present, so pass the canvas.
    await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error(`Could not encode this page as ${format === 'png' ? 'PNG' : 'JPG'}`))),
        mime,
        format === 'png' ? undefined : options.quality,
      );
    });
    out.push({ pageNumber: n, width, height, blob });
    page.cleanup();
    options.onProgress?.(i + 1, wanted.length);
  }
  return out;
  } finally {
    await doc.destroy().catch(() => undefined);
  }
}

export interface PdfThumbnail {
  pageNumber: number;
  width: number;
  height: number;
  /** JPEG data URL of the rendered thumbnail ('' when the canvas cannot export one). */
  dataUrl: string;
}

/**
 * Render a small thumbnail of every page (long edge at most
 * `maxEdge` px, default 160) for page previews — used by the page
 * reorder tool. Same pdf.js + injected-canvas pattern as
 * renderPdfToJpegs; the caller caps the page count before calling.
 */
export async function renderPdfThumbnails(
  pdf: Blob,
  deps: PdfDomDeps = defaultPdfDomDeps(),
  maxEdge = 160,
): Promise<PdfThumbnail[]> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('renderPdfThumbnails needs a non-empty PDF file');
  }
  const pdfjs = await loadPdfJs();
  let doc: PdfDocumentProxy;
  try {
    doc = await pdfjs.getDocument({ data: new Uint8Array(await pdf.arrayBuffer()) }).promise;
  } catch (e) {
    if (isPasswordError(e)) {
      throw new Error('This PDF is password-protected — remove the password first');
    }
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
  const out: PdfThumbnail[] = [];
  try {
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const scale = Math.min(maxEdge / base.width, maxEdge / base.height, 1);
    const viewport = page.getViewport({ scale });
    const width = Math.max(1, Math.round(viewport.width));
    const height = Math.max(1, Math.round(viewport.height));
    const canvas = deps.createCanvas(width, height);
    await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
    let dataUrl = '';
    try {
      dataUrl = canvas.toDataURL?.('image/jpeg', 0.7) ?? '';
    } catch {
      dataUrl = '';
    }
    out.push({ pageNumber: n, width, height, dataUrl });
    page.cleanup();
  }
  return out;
  } finally {
    await doc.destroy().catch(() => undefined);
  }
}
