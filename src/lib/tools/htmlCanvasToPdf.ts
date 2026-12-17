// Eduvelto — HTML/Markdown to PDF engine (PDF batch 4, 6 Dec 2026).
//
// Renders a DOM element to a PDF with html2canvas + jsPDF, paginated
// by slicing the rendered canvas. Output pages are pictures — text in
// the PDF is NOT selectable and links are NOT clickable (same honest
// trade-off as PrintxPDF's html-to-pdf / markdown-to-pdf). Non-Latin
// scripts and emoji DO render, because the page is drawn as an image.
//
// html2canvas and jsPDF are loaded with dynamic `import()` INSIDE the
// build function only, so they never enter the main bundle.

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
  // Whole dangerous elements, closed or unclosed (an unclosed
  // <script> previously left its body behind as page text).
  for (const tag of ['script', 'iframe', 'object', 'style', 'noscript', 'template', 'title']) {
    out = out.replace(new RegExp(`<${tag}\\b[\\s\\S]*?</${tag}\\s*>`, 'gi'), '');
    out = out.replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*$`, 'gi'), '');
    out = out.replace(new RegExp(`</?${tag}\\b[^>]*/?>`, 'gi'), '');
  }
  out = out.replace(/<\/?(?:embed|link|meta|base|form|input|button|select|textarea|keygen|frame|frameset|applet|audio|video|source|track)\b[^>]*\/?>/gi, '');
  // Inline event handlers. The separator before the attribute can be
  // whitespace OR a slash (<img/onerror=…> is parsed as an attribute
  // by browsers and slipped past the old \s-only rule, depth13).
  out = out.replace(/[\s/]on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, ' ');
  // Dangerous URL schemes in any URL-bearing attribute, quoted or
  // bare, with leading spaces/control characters or HTML entities
  // (&#106;avascript: is decoded by the browser before use).
  out = out.replace(
    /\b(href|src|action|formaction|xlink:href|poster|background|cite|data|ping)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
    (whole, attr: string, dq?: string, sq?: string, bare?: string) => {
      const raw = dq ?? sq ?? bare ?? '';
      const decoded = raw
        .replace(/&#x([0-9a-f]+);?/gi, (_m, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
        .replace(/&#(\d+);?/g, (_m, dec: string) => String.fromCodePoint(parseInt(dec, 10)))
        .replace(/&Tab;|&NewLine;/gi, '')
        // Browsers strip tabs/newlines inside URLs and trim leading
        // C0 controls/spaces before scheme matching.
        .replace(/[\t\n\r]/g, '')
        .replace(/^[\x00-\x20]+/, '');
      if (/^(?:javascript|vbscript|livescript)\s*:/i.test(decoded)) return `${attr}="#"`;
      if (/^data\s*:\s*text\/html/i.test(decoded)) return `${attr}="#"`;
      return whole;
    },
  );
  // Inline styles: keep layout, drop legacy script-bearing values and
  // external fetches (url(...) in a style would load a remote file
  // while the page is merely being rendered to PDF).
  out = out.replace(
    /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi,
    (_whole, dq?: string, sq?: string) => {
      const value = (dq ?? sq ?? '')
        .replace(/expression\s*\([^)]*\)/gi, '')
        .replace(/url\s*\([^)]*\)/gi, '')
        .replace(/-moz-binding\s*:[^;]*/gi, '')
        .replace(/behavior\s*:[^;]*/gi, '');
      return `style="${value.replace(/"/g, '&quot;')}"`;
    },
  );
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
