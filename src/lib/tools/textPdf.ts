/**
 * Text to PDF + Images to PDF — jsPDF engine (Batch 3, 27 Nov 2026).
 *
 * jsPDF is loaded with a dynamic `import()` INSIDE the build function
 * only. HONEST LIMIT (same precedent as Certificate Maker): jsPDF has
 * NO Bangla glyphs — Bangla (and any non-Latin-1) characters cannot be
 * rendered into the PDF. The UI shows the text on screen in full, and
 * the PDF contains the English/Latin text only; non-Latin characters
 * are replaced with '?' and the count is reported. Nothing is silently
 * dropped.
 */

/** Replace every non-Latin-1 character with '?'. Returns the cleaned text + how many were replaced. Pure. */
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
        for (let i = 0; i < word.length; i += maxChars) lines.push(word.slice(i, i + maxChars));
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

export type TextPdfFont = 'helvetica' | 'times' | 'courier';
export type TextPdfPageSize = 'a4' | 'letter' | 'a3' | 'a5' | 'legal' | 'tabloid';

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

/** Build a PDF from plain text (Latin only — see sanitizeForPdf). */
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
  const { clean } = sanitizeForPdf(text);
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
  doc.setFont(font);
  let y = margin;
  if (options.title) {
    const { clean: title } = sanitizeForPdf(options.title);
    doc.setFontSize(18);
    doc.text(title || 'Document', margin, y);
    y += 30;
  }
  doc.setFontSize(fontSize);
  for (const line of splitTextToLines(clean, maxChars)) {
    if (y + lineHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    if (line) doc.text(line, margin, y);
    y += lineHeight;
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
  const margin =
    options.marginMm === undefined ? 36 : mmToPt(Math.min(50, Math.max(0, options.marginMm)));
  /** Page size for one image: 'same' = the image's own size; otherwise
   *  A4/Letter, landscape when the image is wider than tall. */
  const pageSizeFor = (img: PdfImageInput): [number, number] => {
    if (pageSize === 'same') return [Math.max(1, img.width), Math.max(1, img.height)];
    const base = pageSize === 'letter' ? { width: 612, height: 792 } : { width: 595.28, height: 841.89 };
    return img.width > img.height ? [base.height, base.width] : [base.width, base.height];
  };
  const { jsPDF } = await import('jspdf');
  const first = pageSizeFor(images[0]);
  // jsPDF normalises a [w, h] format to portrait unless the
  // orientation is stated, so wide pages need 'landscape' explicitly.
  const doc = new jsPDF({
    unit: 'pt',
    format: first,
    orientation: first[0] > first[1] ? 'landscape' : 'portrait',
  });
  images.forEach((img, i) => {
    if (i > 0) {
      const size = pageSizeFor(img);
      doc.addPage(size, size[0] > size[1] ? 'landscape' : 'portrait');
    }
    const format = img.dataUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG';
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    if (pageSize === 'same') {
      // Page exactly the image's size, no margin, no scaling.
      doc.addImage(img.dataUrl, format, 0, 0, pageW, pageH);
      return;
    }
    const { w, h, x, y } = placeImageOnPage(img.width, img.height, pageW, pageH, margin, fit);
    doc.addImage(img.dataUrl, format, x, y, w, h);
  });
  const out = doc.output('arraybuffer');
  return new Blob([out], { type: 'application/pdf' });
}
