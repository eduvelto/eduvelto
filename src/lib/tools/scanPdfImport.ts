// Eduvelto — PDF import into the Doc Scanner (v0.2.8, audit
// Phase 3 / S8).
//
// An existing PDF becomes scanner pages: each page is rendered with
// the shared pdf.js pipeline (pdfRender.ts) at 200 DPI, then it is an
// ordinary scan page — reorder / rotate / delete / add, then export.
// The merge/split/page-number/compress/protect operations themselves
// reuse the separate tools' engines (pdfPageOps, pdfSplitter,
// pdfCompressor, pdfPasswordProtector) directly on the built PDF;
// this module only owns the import step.
//
// Password-protected PDFs are refused with the shared message;
// page count is capped at 50 (PDF_RENDER_MAX_PAGES).

import { renderPdfPages, PDF_RENDER_MAX_PAGES } from './pdfRender';
import type { PdfDomDeps } from './pdfToJpg';

/** 200 DPI render scale (200 / 72). */
export const SCAN_PDF_IMPORT_SCALE = 200 / 72;
export const SCAN_PDF_IMPORT_MAX_PAGES = PDF_RENDER_MAX_PAGES;

export interface ImportedPdfPage {
  /** Rendered page as a JPEG data URL (the scanner page source). */
  dataUrl: string;
  width: number;
  height: number;
}

export interface ImportPdfOptions {
  /** Render scale (default 200 DPI). */
  scale?: number;
  /** Max pages to import (default 50). */
  maxPages?: number;
  /** Called after each page renders: (done, total). */
  onProgress?: (done: number, total: number) => void;
  /** Canvas factory (real browser canvas by default; fake in tests). */
  deps?: PdfDomDeps;
}

/**
 * Render every page of a PDF into scanner pages, in order.
 * @throws on empty/non-PDF input, password-protected PDFs, or more
 *   pages than `maxPages`.
 */
export async function importPdfAsPages(
  pdf: Blob,
  options: ImportPdfOptions = {},
): Promise<ImportedPdfPage[]> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('importPdfAsPages needs a non-empty PDF file');
  }
  const pages: ImportedPdfPage[] = [];
  await renderPdfPages(
    pdf,
    {
      scale: options.scale ?? SCAN_PDF_IMPORT_SCALE,
      maxPages: options.maxPages ?? SCAN_PDF_IMPORT_MAX_PAGES,
      onProgress: options.onProgress,
      deps: options.deps,
    },
    (page) => {
      const canvas = page.canvas as unknown as HTMLCanvasElement;
      pages.push({
        dataUrl: canvas.toDataURL('image/jpeg', 0.92),
        width: page.width,
        height: page.height,
      });
    },
  );
  return pages;
}
