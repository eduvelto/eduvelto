// Eduvelto — Repair PDF logic (6 Dec 2026, PDF batch step 5).
//
// Best-effort rebuild of a damaged PDF (spec §2.5). Two recovery
// paths, in order:
//
// 1. `resave` — pdf-lib loads the file and saves it again. A plain
//    re-save rebuilds the cross-reference index and the file footer,
//    which fixes a wrong/missing index, a broken footer and a missing
//    end-of-file marker. Pages, text, links and form fields survive
//    untouched.
// 2. `rendered` — when pdf-lib cannot load the file at all, pdf.js
//    (the forgiving reader) opens it and each readable page is
//    rendered to a picture and rebuilt into a fresh PDF at the
//    original page size. Pages pdf.js cannot read are skipped and
//    listed. Recovered pages are pictures: the words are visible but
//    no longer selectable.
//
// Honest scope (spec §2.5, stated in the UI, never hidden): content
// that is not in the file cannot be restored — a cut-off page, a
// corrupt image or a lost page stays lost. If neither reader can open
// the file, the tool reports "could not read" instead of handing
// back a blank PDF. Password-protected files are refused here —
// unlock first (the content stays scrambled without the password).

import { defaultPdfDomDeps, type PdfDomDeps } from './pdfToJpg';
import { openPdfForRender } from './pdfRender';
import { assembleImagePdf, canvasToJpegBytes } from './pdfPageImages';
import { PDF_BATCH_MAX_MB } from './pdfSample';

export const PDF_REPAIR_MAX_MB = PDF_BATCH_MAX_MB;
/** Max pages to recover (render path is slow on long files). */
export const PDF_REPAIR_MAX_PAGES = 50;
/** Render scale for recovered pages: 150 DPI, same as the grayscale tool's High preset. */
export const PDF_REPAIR_RENDER_SCALE = 150 / 72;
/** JPEG quality for recovered pages. */
export const PDF_REPAIR_JPEG_QUALITY = 0.85;

export type RepairMethod = 'resave' | 'rendered';

export interface RepairPdfResult {
  blob: Blob;
  /** Pages in the rebuilt file. */
  pageCount: number;
  /** 1-based pages that made it into the rebuilt file. */
  recoveredPages: number[];
  /** 1-based pages that could not be read (render path only). */
  lostPages: number[];
  method: RepairMethod;
}

export interface RepairPdfOptions {
  maxPages?: number;
  onProgress?: (done: number, total: number) => void;
  deps?: PdfDomDeps;
}

/**
 * Repair a damaged PDF.
 *
 * @throws on empty/non-PDF input, password-protected PDFs, files
 *   over the page cap, or files neither reader can open.
 */
export async function repairPdf(
  pdf: Blob,
  options: RepairPdfOptions = {},
): Promise<RepairPdfResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('repairPdf needs a non-empty PDF file');
  }
  if (pdf.size > PDF_REPAIR_MAX_MB * 1024 * 1024) {
    throw new Error(`This PDF is larger than ${PDF_REPAIR_MAX_MB} MB — choose a smaller file`);
  }
  const maxPages = options.maxPages ?? PDF_REPAIR_MAX_PAGES;
  if (!Number.isInteger(maxPages) || maxPages < 1) {
    throw new Error('repairPdf maxPages must be a positive whole number');
  }

  // Path 1 — pdf-lib re-save (rebuilds the index + footer).
  const { PDFDocument } = await import('pdf-lib');
  const bytes = new Uint8Array(await pdf.arrayBuffer());
  try {
    const doc = await PDFDocument.load(bytes, { updateMetadata: false });
    const pageCount = doc.getPageCount();
    if (pageCount === 0) {
      throw new Error('Could not read this file at all — it has no pages');
    }
    if (pageCount > maxPages) {
      throw new Error(
        `This PDF has ${pageCount} pages — this tool repairs up to ${maxPages} pages at a time`,
      );
    }
    const saved = await doc.save();
    const recoveredPages = Array.from({ length: pageCount }, (_, i) => i + 1);
    options.onProgress?.(pageCount, pageCount);
    return {
      blob: new Blob([saved as BlobPart], { type: 'application/pdf' }),
      pageCount,
      recoveredPages,
      lostPages: [],
      method: 'resave',
    };
  } catch (e) {
    // A pdf-lib load failure is expected for damaged files — fall
    // through to the pdf.js recovery path. But a password error or
    // an over-the-cap error is a real refusal, not damage.
    if (e instanceof Error && /password|encrypted/i.test(e.message)) {
      throw new Error('This PDF is password-protected — unlock it first, then repair it');
    }
    if (e instanceof Error && /up to \d+ pages/.test(e.message)) throw e;
    // Anything else: try the forgiving reader below.
  }

  // Path 2 — pdf.js lenient read + render each readable page.
  const { doc } = await openPdfForRender(pdf);
  const total = doc.numPages;
  if (total > maxPages) {
    throw new Error(
      `This PDF has ${total} pages — this tool repairs up to ${maxPages} pages at a time`,
    );
  }
  const deps = options.deps ?? defaultPdfDomDeps();
  const pages: Array<{ jpegBytes: Uint8Array; width: number; height: number }> = [];
  const recoveredPages: number[] = [];
  const lostPages: number[] = [];
  for (let n = 1; n <= total; n++) {
    try {
      const page = await doc.getPage(n);
      const viewport = page.getViewport({ scale: 1 });
      const width = Math.max(1, Math.round(viewport.width));
      const height = Math.max(1, Math.round(viewport.height));
      const renderViewport = page.getViewport({ scale: PDF_REPAIR_RENDER_SCALE });
      const canvas = deps.createCanvas(
        Math.max(1, Math.round(renderViewport.width)),
        Math.max(1, Math.round(renderViewport.height)),
      );
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not get a 2d canvas context for this page');
      await page.render({
        canvas: canvas as unknown as HTMLCanvasElement,
        viewport: renderViewport,
      }).promise;
      const jpegBytes = await canvasToJpegBytes(canvas, PDF_REPAIR_JPEG_QUALITY);
      pages.push({ jpegBytes, width, height });
      recoveredPages.push(n);
    } catch {
      lostPages.push(n);
    }
    options.onProgress?.(n, total);
  }
  if (pages.length === 0) {
    throw new Error(
      'Could not read this file at all — it may be too damaged to repair, or not a PDF',
    );
  }
  const blob = await assembleImagePdf(pages);
  return {
    blob,
    pageCount: pages.length,
    recoveredPages,
    lostPages,
    method: 'rendered',
  };
}
