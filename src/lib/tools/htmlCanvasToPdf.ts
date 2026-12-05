// Eduvelto — HTML/Markdown to PDF engine (PDF batch 4, 6 Dec 2026).
//
// Renders a DOM element to a PDF with html2canvas + jsPDF, paginated
// by slicing the rendered canvas. Output pages are pictures — text in
// the PDF is NOT selectable and links are NOT clickable (same honest
// trade-off as PrintxPDF's html-to-pdf / markdown-to-pdf). Non-Latin
// scripts and emoji DO render, because the page is drawn as an image.
//
// html2canvas and jsPDF are loaded with dynamic `import()` INSIDE the
// build function only, so they never enter the main bundle. 100%
// in-browser; nothing is uploaded.

export type HtmlPdfPageSize = 'a4' | 'letter';

/** Page sizes in points (1 pt = 1/72 inch), portrait. */
export const HTML_PDF_PAGE_SIZES: Record<HtmlPdfPageSize, { width: number; height: number }> = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
};

/** Millimetres to points. */
export function htmlMmToPt(mm: number): number {
  return (mm * 72) / 25.4;
}

/**
 * Strip the dangerous parts out of pasted/uploaded HTML before it is
 * ever put in the page: `<script>`, `<iframe>`, `<object>`, `<embed>`,
 * `<link>` and internal `<style>` blocks (stylesheets are stripped,
 * inline `style` attributes are kept, per the PrintxPDF behaviour),
 * inline event handlers (`onclick="…"` etc.) and `javascript:` links.
 * Pure — safe to unit-test in Node.
 */
export function sanitizeHtml(html: string): string {
  let out = html;
  out = out.replace(/<script[\s\S]*?<\/script\s*>/gi, '');
  out = out.replace(/<script[^>]*\/?>/gi, '');
  out = out.replace(/<iframe[\s\S]*?<\/iframe\s*>/gi, '');
  out = out.replace(/<iframe[^>]*\/?>/gi, '');
  out = out.replace(/<object[\s\S]*?<\/object\s*>/gi, '');
  out = out.replace(/<object[^>]*\/?>/gi, '');
  out = out.replace(/<embed[^>]*\/?>/gi, '');
  out = out.replace(/<link[^>]*\/?>/gi, '');
  out = out.replace(/<style[\s\S]*?<\/style\s*>/gi, '');
  out = out.replace(/<meta[^>]*\/?>/gi, '');
  // Inline event handlers: on<name>="…" / on<name>='…' / on<name>=bare
  out = out.replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  out = out.replace(/href\s*=\s*(?:"javascript:[^"]*"|'javascript:[^']*')/gi, 'href="#"');
  out = out.replace(/src\s*=\s*(?:"javascript:[^"]*"|'javascript:[^']*')/gi, 'src=""');
  return out;
}

/**
 * How many PDF pages a canvas of `totalHeightPx` needs when each page
 * holds `pageHeightPx` of it. Pure.
 */
export function pageCountForCanvas(totalHeightPx: number, pageHeightPx: number): number {
  if (!Number.isFinite(totalHeightPx) || totalHeightPx < 0) {
    throw new Error(`totalHeightPx must be a non-negative number, got ${totalHeightPx}`);
  }
  if (!Number.isFinite(pageHeightPx) || pageHeightPx <= 0) {
    throw new Error(`pageHeightPx must be a positive number, got ${pageHeightPx}`);
  }
  return Math.max(1, Math.ceil(totalHeightPx / pageHeightPx));
}

export interface HtmlToPdfOptions {
  /** Page size: 'a4' (default) / 'letter'. */
  pageSize?: HtmlPdfPageSize;
  /** Margin in millimetres, 0–30 (default 10). */
  marginMm?: number;
  /** html2canvas render scale (default 2 for readable text). */
  scale?: number;
  /** Called after each page is placed (1-based). */
  onProgress?: (done: number, total: number) => void;
}

/**
 * Render a DOM element (already in the document) to a PDF. The element
 * is captured with html2canvas, then the tall canvas is sliced into
 * page-height pieces and each piece is placed as a JPEG on its own PDF
 * page. Browser-only (needs DOM + canvas); throws on an empty element.
 */
export async function htmlElementToPdf(
  element: HTMLElement,
  options: HtmlToPdfOptions = {},
): Promise<Blob> {
  if (!element || element.offsetWidth <= 0 || element.offsetHeight <= 0) {
    throw new Error('htmlElementToPdf needs a visible element with a size');
  }
  const size = HTML_PDF_PAGE_SIZES[options.pageSize ?? 'a4'];
  if (!size) {
    throw new Error(`pageSize must be a4 or letter, got "${options.pageSize}"`);
  }
  const marginMm = options.marginMm ?? 10;
  if (!Number.isFinite(marginMm) || marginMm < 0 || marginMm > 30) {
    throw new Error(`marginMm must be between 0 and 30, got ${marginMm}`);
  }
  const scale = options.scale ?? 2;
  if (!Number.isFinite(scale) || scale <= 0 || scale > 4) {
    throw new Error(`scale must be between 0 and 4, got ${scale}`);
  }
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);
  const canvas = await html2canvas(element, {
    scale,
    backgroundColor: '#ffffff',
    useCORS: true,
  });
  const margin = htmlMmToPt(marginMm);
  const contentW = size.width - margin * 2;
  const contentH = size.height - margin * 2;
  // Pixels per point, from the rendered canvas width vs the content box.
  const pxPerPt = canvas.width / contentW;
  const pageHPx = Math.max(1, Math.floor(contentH * pxPerPt));
  const total = pageCountForCanvas(canvas.height, pageHPx);
  const doc = new jsPDF({ unit: 'pt', format: [size.width, size.height] });
  for (let i = 0; i < total; i += 1) {
    const sliceH = Math.min(pageHPx, canvas.height - i * pageHPx);
    const slice = document.createElement('canvas');
    slice.width = canvas.width;
    slice.height = sliceH;
    const ctx = slice.getContext('2d');
    if (!ctx) throw new Error('Could not create a canvas for the PDF page');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, slice.width, slice.height);
    ctx.drawImage(canvas, 0, i * pageHPx, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
    if (i > 0) doc.addPage([size.width, size.height]);
    doc.addImage(
      slice.toDataURL('image/jpeg', 0.92),
      'JPEG',
      margin,
      margin,
      contentW,
      sliceH / pxPerPt,
    );
    options.onProgress?.(i + 1, total);
  }
  const out = doc.output('arraybuffer');
  return new Blob([out], { type: 'application/pdf' });
}
