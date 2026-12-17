// Eduvelto — Redact PDF logic (6 Dec 2026, PDF batch slice 3: canvas
// editors).
//
// TRUE redaction by the method the spec fixes (spec §2.23): pages
// with boxes are rendered at 2x with pdf.js, the boxes are painted
// black onto the picture, and the page is saved back as a JPEG page —
// so the words underneath no longer exist in the file. Untouched
// pages are copied whole (text, links and structure intact).
//
// Honest scope, stated in the UI: marked pages become pictures
// (text no longer selectable/searchable there, file grows); metadata,
// bookmarks and attachments survive — run pdf-metadata-remover on the
// result before sending. No search-and-redact: boxes are manual only.
//
// Pure except for the lazy pdf-lib/pdf.js loads.

import {
  pageRectToScreenRect,
  type ItemsByPage,
  type RectEditorItem,
} from './pdfCanvasEditor';
import { renderPdfPages, type PdfDomDeps } from './pdfRender';

export const REDACT_JPEG_QUALITY = 0.85;
export const REDACT_RENDER_SCALE = 2;

export interface RedactPdfOptions {
  /** Render scale for marked pages: 2 = 144 DPI. */
  scale?: number;
  /** JPEG quality for rasterised pages. */
  jpegQuality?: number;
  /** Max pages to process (default 50). */
  maxPages?: number;
  /** Called after each page is handled: (done, total). */
  onProgress?: (done: number, total: number) => void;
  /** Canvas factory (real browser canvas by default; fake in tests). */
  deps?: PdfDomDeps;
}

export interface RedactPdfResult {
  blob: Blob;
  pageCount: number;
  /** 1-based pages that were rasterised (had at least one box). */
  redactedPages: number[];
}

function canvasToJpegBytes(
  canvas: { toBlob(cb: (blob: Blob | null) => void, type?: string, quality?: number): void },
  quality: number,
): Promise<Uint8Array> {
  return new Promise<Uint8Array>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not encode this page as a JPEG image'));
          return;
        }
        blob
          .arrayBuffer()
          .then((buf) => resolve(new Uint8Array(buf)))
          .catch(() => reject(new Error('Could not read the encoded page image')));
      },
      'image/jpeg',
      quality,
    );
  });
}

/** The redaction boxes on one page (rect/highlight items only). */
export function redactionsOnPage(items: ItemsByPage, pageNumber: number): RectEditorItem[] {
  return (items[pageNumber] ?? []).filter(
    (it): it is RectEditorItem =>
      (it.kind === 'rect' || it.kind === 'highlight') &&
      Number.isFinite(it.x) && Number.isFinite(it.y) &&
      Number.isFinite(it.width) && Number.isFinite(it.height) &&
      it.width > 0 && it.height > 0,
  );
}

/**
 * Burn the boxes out of the PDF.
 *
 * @throws on empty/non-PDF input, password-protected PDFs, more pages
 *   than `maxPages`, or when no box was placed at all.
 */
export async function redactPdf(pdf: Blob, items: ItemsByPage, options: RedactPdfOptions = {}): Promise<RedactPdfResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('redactPdf needs a non-empty PDF file');
  }
  const scale = options.scale ?? REDACT_RENDER_SCALE;
  const jpegQuality = options.jpegQuality ?? REDACT_JPEG_QUALITY;
  if (!Number.isFinite(scale) || scale <= 0 || scale > 4) {
    throw new Error('redactPdf scale must be a number between 0 and 4');
  }
  if (!Number.isFinite(jpegQuality) || jpegQuality <= 0 || jpegQuality > 1) {
    throw new Error('redactPdf jpegQuality must be a number between 0 and 1');
  }
  if (options.maxPages !== undefined &&
      (!Number.isInteger(options.maxPages) || options.maxPages < 1)) {
    throw new Error('redactPdf maxPages must be a positive whole number');
  }
  const { PDFDocument } = await import('pdf-lib');
  let source: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    source = await PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or password-protected');
  }
  const pageCount = source.getPageCount();
  const markedPages = Object.keys(items)
    .map(Number)
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= pageCount && redactionsOnPage(items, n).length > 0)
    .sort((a, b) => a - b);
  if (markedPages.length === 0) {
    throw new Error('Draw a box over something private first — nothing is marked for redaction');
  }
  const marked = new Set(markedPages);
  const rasterised = new Map<number, { jpeg: Uint8Array; width: number; height: number }>();

  await renderPdfPages(
    pdf,
    { scale, maxPages: options.maxPages, onProgress: options.onProgress, deps: options.deps },
    async (page) => {
      if (!marked.has(page.pageNumber)) return;
      const srcPage = source.getPage(page.pageNumber - 1);
      const { width: pageWidth, height: pageHeight } = srcPage.getSize();
      const rotation = srcPage.getRotation().angle;
      // The rendered canvas is the page AS SEEN (rotation applied),
      // so map each PDF-space box to canvas pixels with the same
      // rotation-aware mapping the editor uses.
      const ctx = page.ctx;
      ctx.fillStyle = '#000000';
      for (const box of redactionsOnPage(items, page.pageNumber)) {
        const r = pageRectToScreenRect(
          box.x,
          box.y,
          box.width,
          box.height,
          page.width,
          page.height,
          pageWidth,
          pageHeight,
          rotation,
        );
        ctx.fillRect(r.x, r.y, r.width, r.height);
      }
      const jpeg = await canvasToJpegBytes(page.canvas, jpegQuality);
      rasterised.set(page.pageNumber, {
        jpeg,
        width: page.width / scale,
        height: page.height / scale,
      });
    },
  );

  const out = await PDFDocument.create();
  for (let n = 1; n <= pageCount; n++) {
    const raster = rasterised.get(n);
    if (raster) {
      // Displayed size, rotation baked in: the picture IS the page.
      const newPage = out.addPage([raster.width, raster.height]);
      const image = await out.embedJpg(raster.jpeg);
      newPage.drawImage(image, { x: 0, y: 0, width: raster.width, height: raster.height });
    } else {
      const [copied] = await out.copyPages(source, [n - 1]);
      out.addPage(copied);
    }
  }
  const bytes = await out.save();
  return {
    blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
    pageCount,
    redactedPages: markedPages,
  };
}
