/**
 * Text to PDF + Images to PDF — jsPDF engine (Batch 3, 27 Nov 2026).
 *
 * jsPDF is loaded with a dynamic `import()` INSIDE the build function
 * only. BANGLA (7 Dec 2026, coordinator #8): jsPDF's built-in fonts
 * have NO Bangla glyphs, and jsPDF cannot shape Indic scripts even
 * with an embedded font — it has no complex-script shaping, so
 * conjuncts would break apart and vowel signs would land wrong. So a
 * line that contains any non-Latin-1 character is drawn on an
 * offscreen canvas — the browser shapes Bangla correctly — and
 * embedded in the PDF as a PNG image. Latin-only lines stay real
 * jsPDF text (selectable, searchable, tiny file). The UI says this
 * plainly: Bangla lines look right but cannot be selected or copied.
 */

/** True when the text has any character outside Latin-1 (Bangla, Arabic, emoji, …). Pure. */
export function hasNonLatin1(text: string): boolean {
  return /[^\x00-\xFF]/.test(text);
}

/**
 * Replace every non-Latin-1 character with '?'. Returns the cleaned text + how many were replaced.
 * Kept for character stats (the UI used to show this count) — the builder no longer replaces:
 * non-Latin lines now go to canvas images instead. Pure.
 */
export function sanitizeForPdf(text: string): { clean: string; replaced: number; hadBangla: boolean } {
  let replaced = 0;
  let hadBangla = false;
  const clean = text.replace(/[^\x00-\xFF]/g, (ch) => {
    replaced++;
    if (/[\u0980-\u09FF]/.test(ch)) hadBangla = true;
    return '?';
  });
  return { clean, replaced, hadBangla };
}

/** Wrap text into lines of at most `maxChars` characters, keeping words whole where possible. Pure. */
export function splitTextToLines(text: string, maxChars: number): string[] {
  if (!Number.isInteger(maxChars) || maxChars < 10) {
    throw new Error(`maxChars must be an integer of at least 10, got ${maxChars}`);
  }
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    if (paragraph.trim() === '') {
      lines.push('');
      continue;
    }
    let current = '';
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      if (word.length > maxChars) {
        if (current) { lines.push(current); current = ''; }
        // Split by code point so surrogate pairs (emoji) never tear.
        const chars = [...word];
        for (let i = 0; i < chars.length; i += maxChars) lines.push(chars.slice(i, i + maxChars).join(''));
        continue;
      }
      const next = current ? `${current} ${word}` : word;
      if (next.length > maxChars) {
        lines.push(current);
        current = word;
      } else {
        current = next;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

/** Bangla-capable font stack for canvas image lines — the site's own body stack (index.css). */
const CANVAS_FONT_FAMILY = `'Hind Siliguri', 'Noto Sans Bengali', sans-serif`;
/** Canvas render scale: 2x keeps image lines crisp in print. */
const CANVAS_SCALE = 2;

/**
 * Wrap one line into lines that fit `maxWidthPx`, measured by `measure`
 * (a canvas measureText wrapper in the browser; any width function in
 * tests). Words longer than the width are hard-split by character. Pure.
 */
export function wrapLineByWidth(
  text: string,
  maxWidthPx: number,
  measure: (s: string) => number,
): string[] {
  if (!Number.isFinite(maxWidthPx) || maxWidthPx <= 0) {
    throw new Error(`maxWidthPx must be a positive number, got ${maxWidthPx}`);
  }
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (measure(next) <= maxWidthPx) {
      current = next;
      continue;
    }
    if (current) {
      lines.push(current);
      current = '';
    }
    if (measure(word) <= maxWidthPx) {
      current = word;
      continue;
    }
    // Over-long word: hard-split by character.
    let chunk = '';
    for (const ch of word) {
      if (chunk && measure(chunk + ch) > maxWidthPx) {
        lines.push(chunk);
        chunk = ch;
      } else {
        chunk += ch;
      }
    }
    if (chunk) current = chunk;
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

/** Best-effort: make sure the Bangla webfonts are loaded before canvas measure/draw. */
export async function ensureBanglaFont(): Promise<void> {
  try {
    if (typeof document !== 'undefined' && document.fonts) {
      await document.fonts.load('16px "Hind Siliguri"');
      await document.fonts.load('16px "Noto Sans Bengali"');
    }
  } catch {
    // Fall back to the next family in the stack — the line still draws.
  }
}

interface LineImage {
  dataUrl: string;
  widthPt: number;
  heightPt: number;
}

/**
 * Draw one line on an offscreen canvas and return it as a PNG sized in
 * points. Browser-only: throws a clear error without a DOM/canvas.
 * The canvas is 1.5x the font size tall, matching the PDF line height.
 */
export function renderLineImage(line: string, fontSizePt: number, color = '#000000'): LineImage {
  if (typeof document === 'undefined') {
    throw new Error('Bangla lines need a browser canvas — this PDF cannot be built here.');
  }
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Bangla lines need a browser canvas — 2d context unavailable.');
  }
  const fontPx = fontSizePt * CANVAS_SCALE;
  const heightPx = Math.ceil(fontPx * 1.5);
  ctx.font = `${fontPx}px ${CANVAS_FONT_FAMILY}`;
  const widthPx = Math.max(1, Math.ceil(ctx.measureText(line).width));
  canvas.width = widthPx;
  canvas.height = Math.max(1, heightPx);
  // Resizing resets the context state — set the font again.
  ctx.font = `${fontPx}px ${CANVAS_FONT_FAMILY}`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  ctx.fillText(line, 0, 0);
  return {
    dataUrl: canvas.toDataURL('image/png'),
    widthPt: widthPx / CANVAS_SCALE,
    heightPt: heightPx / CANVAS_SCALE,
  };
}

export type TextPdfFont = 'helvetica' | 'times' | 'courier';
export type TextPdfPageSize = 'a4' | 'letter' | 'a3' | 'a5' | 'legal' | 'tabloid';

/**
 * Create a canvas-based text measurer for a font size (mission, 8 Dec 2026 —
 * extracted from the `measureFor` closure in buildTextPdf so the Markdown
 * builder can wrap Bangla lines the same way). Browser-only: throws the
 * same clear error without a DOM/canvas.
 */
export function createCanvasMeasure(sizePt: number): (s: string) => number {
  if (typeof document === 'undefined') {
    throw new Error('Bangla lines need a browser canvas — this PDF cannot be built here.');
  }
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Bangla lines need a browser canvas — 2d context unavailable.');
  }
  ctx.font = `${sizePt * CANVAS_SCALE}px ${CANVAS_FONT_FAMILY}`;
  return (s: string) => ctx.measureText(s).width / CANVAS_SCALE;
}

/** Page sizes in points (1 pt = 1/72 inch), portrait. */
export const TEXT_PDF_PAGE_SIZES: Record<TextPdfPageSize, { width: number; height: number; labelBn: string; labelEn: string }> = {
  a4: { width: 595.28, height: 841.89, labelBn: 'A4', labelEn: 'A4' },
  letter: { width: 612, height: 792, labelBn: 'Letter', labelEn: 'Letter' },
  a3: { width: 841.89, height: 1190.55, labelBn: 'A3', labelEn: 'A3' },
  a5: { width: 419.53, height: 595.28, labelBn: 'A5', labelEn: 'A5' },
  legal: { width: 612, height: 1008, labelBn: 'Legal', labelEn: 'Legal' },
  tabloid: { width: 792, height: 1224, labelBn: 'Tabloid', labelEn: 'Tabloid' },
};

export interface TextPdfOptions {
  title?: string;
  /** Font size in points (default 12, range 6–36). */
  fontSize?: number;
  /** Font: 'helvetica' (Sans, default) / 'times' (Serif) / 'courier' (Monospaced). */
  font?: TextPdfFont;
  /** Sheet size (default 'a4'). */
  pageSize?: TextPdfPageSize;
  /** Margin in millimetres, 5–60 (default: the pre-existing 48 pt ≈ 17 mm). */
  marginMm?: number;
  /** Draw "Page N" at the bottom of every page (default false). */
  pageNumbers?: boolean;
}

/** Millimetres to points. */
export function mmToPt(mm: number): number {
  return (mm * 72) / 25.4;
}

/** Clamp a margin in mm to the 5–60 mm range. */
export function clampMarginMm(mm: number): number {
  if (!Number.isFinite(mm)) return 17;
  return Math.min(60, Math.max(5, mm));
}

/** Build a PDF from plain text (Latin lines as real text, non-Latin lines as canvas images — see header). */
export async function buildTextPdf(text: string, options: TextPdfOptions = {}): Promise<Blob> {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Text must not be empty');
  }
  const fontSize = options.fontSize ?? 12;
  if (!Number.isFinite(fontSize) || fontSize < 6 || fontSize > 36) {
    throw new Error(`fontSize must be between 6 and 36, got ${fontSize}`);
  }
  const font = options.font ?? 'helvetica';
  if (font !== 'helvetica' && font !== 'times' && font !== 'courier') {
    throw new Error(`font must be helvetica, times or courier, got "${font}"`);
  }
  const size = TEXT_PDF_PAGE_SIZES[options.pageSize ?? 'a4'];
  if (!size) {
    throw new Error(
      `pageSize must be one of a4, letter, a3, a5, legal, tabloid, got "${options.pageSize}"`,
    );
  }
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: [size.width, size.height] });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = options.marginMm === undefined ? 48 : mmToPt(clampMarginMm(options.marginMm));
  const lineHeight = fontSize * 1.5;
  // Average character width as a share of the font size: Courier is
  // fixed-width and wider, Times a little narrower than Helvetica.
  const charWidth = font === 'courier' ? 0.6 : font === 'times' ? 0.5 : 0.55;
  const maxChars = Math.max(20, Math.floor((pageWidth - margin * 2) / (fontSize * charWidth)));
  const availWidth = pageWidth - margin * 2;
  // Image lines need a pixel measure — created lazily, only when the
  // text actually has non-Latin lines (Latin-only builds never touch
  // the DOM, so they keep working in node tests). One measure per font
  // size: the canvas font is set at creation time.
  const measures = new Map<number, (s: string) => number>();
  const measureFor = (fontSizePt: number): ((s: string) => number) => {
    const cached = measures.get(fontSizePt);
    if (cached) return cached;
    if (typeof document === 'undefined') {
      throw new Error('Bangla lines need a browser canvas — this PDF cannot be built here.');
    }
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Bangla lines need a browser canvas — 2d context unavailable.');
    }
    ctx.font = `${fontSizePt * CANVAS_SCALE}px ${CANVAS_FONT_FAMILY}`;
    const measure = (s: string) => ctx.measureText(s).width / CANVAS_SCALE;
    measures.set(fontSizePt, measure);
    return measure;
  };
  const needsImages = hasNonLatin1(text) || (options.title !== undefined && hasNonLatin1(options.title));
  if (needsImages) await ensureBanglaFont();
  const drawLine = (line: string, y: number): void => {
    if (hasNonLatin1(line)) {
      const img = renderLineImage(line, fontSize);
      // y is the text baseline; the image spans roughly y - fontSize .. y + fontSize / 2.
      doc.addImage(img.dataUrl, 'PNG', margin, y - fontSize, img.widthPt, img.heightPt);
    } else {
      doc.text(line, margin, y);
    }
  };
  doc.setFont(font);
  let y = margin;
  if (options.title) {
    const title = options.title;
    doc.setFontSize(18);
    if (hasNonLatin1(title)) {
      const titleMeasure = measureFor(18);
      for (const line of wrapLineByWidth(title, availWidth, titleMeasure)) {
        if (y + 27 > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }
        const img = renderLineImage(line, 18);
        doc.addImage(img.dataUrl, 'PNG', margin, y - 18, img.widthPt, img.heightPt);
        y += 27;
      }
    } else {
      // Wrap long Latin titles too — a single doc.text() ran off
      // the right edge of the page.
      const titleChars = Math.max(10, Math.floor(availWidth / (18 * 0.55)));
      for (const line of splitTextToLines(title, titleChars)) {
        if (y + 27 > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }
        if (line) doc.text(line, margin, y);
        y += 27;
      }
      y += 3;
    }
  }
  doc.setFontSize(fontSize);
  for (const rawLine of text.split('\n')) {
    const raw = rawLine.replace(/\r$/, '').replace(/\t/g, '    ');
    const lines =
      raw.trim() === ''
        ? ['']
        : hasNonLatin1(raw)
          ? wrapLineByWidth(raw, availWidth, measureFor(fontSize))
          : splitTextToLines(raw, maxChars);
    for (const line of lines) {
      if (y + lineHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      if (line) drawLine(line, y);
      y += lineHeight;
    }
  }
  if (options.pageNumbers === true) {
    const total = doc.getNumberOfPages();
    doc.setFontSize(10);
    for (let p = 1; p <= total; p++) {
      doc.setPage(p);
      const label = `Page ${p}`;
      const labelWidth = doc.getTextWidth(label);
      doc.text(label, (pageWidth - labelWidth) / 2, pageHeight - margin / 2);
    }
  }
  const out = doc.output('arraybuffer');
  return new Blob([out], { type: 'application/pdf' });
}

/** Fit an image inside a page box (margins included), keeping aspect ratio. Pure. */
export function fitImageToPage(
  imgW: number,
  imgH: number,
  pageW: number,
  pageH: number,
  margin: number,
): { w: number; h: number; x: number; y: number } {
  return placeImageOnPage(imgW, imgH, pageW, pageH, margin, 'fit');
}

export type ImagePdfPageSize = 'a4' | 'letter' | 'same';
export type ImagePdfFit = 'fit' | 'fill' | 'original';

/**
 * Place an image on a page box (margins included). Pure.
 * - 'fit': inside the box, aspect kept, never upscaled (the old behaviour).
 * - 'fill': scaled to cover the whole box, centred — edges past the box
 *   are clipped by the page (jsPDF draws past the edge; the viewer clips).
 * - 'original': natural size (1 px = 1 pt), centred, never scaled.
 */
export function placeImageOnPage(
  imgW: number,
  imgH: number,
  pageW: number,
  pageH: number,
  margin: number,
  fit: ImagePdfFit = 'fit',
): { w: number; h: number; x: number; y: number } {
  if (imgW <= 0 || imgH <= 0 || pageW <= 0 || pageH <= 0 || margin < 0) {
    throw new Error('placeImageOnPage needs positive dimensions and a non-negative margin');
  }
  const availW = pageW - margin * 2;
  const availH = pageH - margin * 2;
  if (availW <= 0 || availH <= 0) throw new Error('Margin is too large for this page size');
  if (fit === 'original') {
    return { w: imgW, h: imgH, x: (pageW - imgW) / 2, y: (pageH - imgH) / 2 };
  }
  const scale =
    fit === 'fill'
      ? Math.max(availW / imgW, availH / imgH)
      : Math.min(availW / imgW, availH / imgH, 1);
  const w = imgW * scale;
  const h = imgH * scale;
  return { w, h, x: (pageW - w) / 2, y: (pageH - h) / 2 };
}

export interface PdfImageInput {
  /** data:image/... URL of the image. */
  dataUrl: string;
  width: number;
  height: number;
}

export interface ImagesPdfOptions {
  /** Page size: 'a4' (default) / 'letter' / 'same' (page = image size). */
  pageSize?: ImagePdfPageSize;
  /** How the image sits on the page: 'fit' (default) / 'fill' / 'original'. */
  fit?: ImagePdfFit;
  /** Margin in millimetres, 0–50 (default: the pre-existing 36 pt ≈ 13 mm). */
  marginMm?: number;
  /** Called after each page is placed: (donePages, totalPages). */
  onProgress?: (donePages: number, totalPages: number) => void;
}

/** One page's geometry in PDF points: the page size and the rect the
 *  image is drawn into (top-left origin, y measured from the top). */
export interface PdfPageLayout {
  pageW: number;
  pageH: number;
  /** Image rect: x/y/w/h in points, y from the top of the page. */
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Per-page geometry for buildImagesPdf — the page size and the rect
 * the image is drawn into, in PDF points. Pure (no jsPDF): the
 * searchable-PDF text layer (scanSearchablePdf) reuses it to place
 * OCR words over the same pixels the PDF shows. Must stay in step
 * with buildImagesPdf below — both use this function.
 */
export function pdfPagesLayout(
  images: PdfImageInput[],
  options: ImagesPdfOptions = {},
): PdfPageLayout[] {
  if (!Array.isArray(images) || images.length === 0) {
    throw new Error('At least one image is required');
  }
  const fit = options.fit ?? 'fit';
  if (fit !== 'fit' && fit !== 'fill' && fit !== 'original') {
    throw new Error(`fit must be fit, fill or original, got "${fit}"`);
  }
  const pageSize = options.pageSize ?? 'a4';
  if (pageSize !== 'a4' && pageSize !== 'letter' && pageSize !== 'same') {
    throw new Error(`pageSize must be a4, letter or same, got "${pageSize}"`);
  }
  if (options.marginMm !== undefined && !Number.isFinite(options.marginMm)) {
    throw new Error(`marginMm must be a number between 0 and 50, got ${options.marginMm}`);
  }
  const margin =
    options.marginMm === undefined ? 36 : mmToPt(Math.min(50, Math.max(0, options.marginMm)));
  /** Page size for one image: 'same' = the image's own size; otherwise
   *  A4/Letter, landscape when the image is wider than tall. */
  const pageSizeFor = (img: PdfImageInput): [number, number] => {
    if (pageSize === 'same') return [Math.max(1, img.width), Math.max(1, img.height)];
    const base = pageSize === 'letter' ? { width: 612, height: 792 } : { width: 595.28, height: 841.89 };
    return img.width > img.height ? [base.height, base.width] : [base.width, base.height];
  };
  return images.map((img) => {
    const [pageW, pageH] = pageSizeFor(img);
    if (pageSize === 'same') {
      // Page exactly the image's size, no margin, no scaling.
      return { pageW, pageH, x: 0, y: 0, w: pageW, h: pageH };
    }
    const { w, h, x, y } = placeImageOnPage(img.width, img.height, pageW, pageH, margin, fit);
    return { pageW, pageH, x, y, w, h };
  });
}

/**
 * Build a PDF with one image per page from data URLs (JPEG/PNG).
 * PNG images with transparency get a white page behind them. With
 * pageSize 'a4'/'letter', a wide image gets a landscape page
 * (auto-landscape); 'same' makes each page exactly the image's size.
 */
export async function buildImagesPdf(
  images: PdfImageInput[],
  options: ImagesPdfOptions = {},
): Promise<Blob> {
  const layout = pdfPagesLayout(images, options);
  const { jsPDF } = await import('jspdf');
  const first = layout[0];
  // jsPDF normalises a [w, h] format to portrait unless the
  // orientation is stated, so wide pages need 'landscape' explicitly.
  const doc = new jsPDF({
    unit: 'pt',
    format: [first.pageW, first.pageH],
    orientation: first.pageW > first.pageH ? 'landscape' : 'portrait',
  });
  images.forEach((img, i) => {
    const page = layout[i];
    if (i > 0) {
      doc.addPage([page.pageW, page.pageH], page.pageW > page.pageH ? 'landscape' : 'portrait');
    }
    // Never declare other bytes (e.g. WebP renamed .jpg) as JPEG —
    // that embeds a corrupt image. Only real PNG/JPEG data URLs embed.
    const format = img.dataUrl.startsWith('data:image/png')
      ? 'PNG'
      : img.dataUrl.startsWith('data:image/jpeg') || img.dataUrl.startsWith('data:image/jpg')
        ? 'JPEG'
        : null;
    if (format === null) {
      throw new Error(
        'One image is not really a JPG or PNG file (its contents are a different format) — convert it to JPG or PNG first',
      );
    }
    doc.addImage(img.dataUrl, format, page.x, page.y, page.w, page.h);
    options.onProgress?.(i + 1, images.length);
  });
  const out = doc.output('arraybuffer');
  return new Blob([out], { type: 'application/pdf' });
}
