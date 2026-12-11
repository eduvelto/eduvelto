// Eduvelto — DOCX export from scans (v0.2.8, audit Phase 3 / S9).
//
// Scanned pages embed as images with the OCR text underneath —
// honestly labelled "image + OCR text", never a retyped Word
// document. Uses the existing `docx` dependency (dynamic import,
// like pdfToWord.ts) and the existing JSZip-free Packer path.
//
// A page with no OCR text yet exports as image only; the label still
// says so. Pages are separated by page breaks.

export interface ScanDocxPageInput {
  /** Rendered page image (JPEG/PNG bytes). */
  image: Blob;
  /** Rendered image dimensions, for the on-page size. */
  width: number;
  height: number;
  /** OCR text for this page, when extracted (may be empty). */
  ocrText?: string;
}

export const SCAN_DOCX_MAX_IMAGE_WIDTH = 600;

/** Scale an image to fit within `maxWidth` px, keeping aspect. Pure. */
export function fitDocxImageSize(
  width: number,
  height: number,
  maxWidth: number = SCAN_DOCX_MAX_IMAGE_WIDTH,
): { width: number; height: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { width: maxWidth, height: Math.round(maxWidth * 1.414) };
  }
  if (width <= maxWidth) return { width: Math.round(width), height: Math.round(height) };
  const scale = maxWidth / width;
  return { width: maxWidth, height: Math.max(1, Math.round(height * scale)) };
}

/**
 * Build a .docx Blob: one image per scanned page, OCR text under it.
 * @throws when there are no pages.
 */
export async function buildScanDocx(pages: ScanDocxPageInput[]): Promise<Blob> {
  if (!Array.isArray(pages) || pages.length === 0) {
    throw new Error('buildScanDocx needs at least one page');
  }
  const { Document, Paragraph, TextRun, ImageRun, PageBreak } = await import('docx');
  const children: import('docx').Paragraph[] = [];
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: 'Scanned pages — images with OCR text (not a retyped document)',
          bold: true,
          size: 28,
        }),
      ],
    }),
  );
  for (let i = 0; i < pages.length; i += 1) {
    const page = pages[i];
    if (i > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `Page ${i + 1}`, bold: true, size: 24 })],
      }),
    );
    const bytes = new Uint8Array(await page.image.arrayBuffer());
    const size = fitDocxImageSize(page.width, page.height);
    // The scanner renders JPEG pages; a PNG input stays PNG — the
    // declared type must match the bytes, or Word cannot open it.
    const imageType = page.image.type === 'image/png' ? 'png' : 'jpg';
    children.push(
      new Paragraph({
        children: [
          new ImageRun({
            data: bytes,
            type: imageType,
            transformation: { width: size.width, height: size.height },
          }),
        ],
      }),
    );
    const ocr = (page.ocrText ?? '').trim();
    if (ocr) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: 'Text from this page (OCR):', bold: true, size: 22 })],
        }),
      );
      for (const line of ocr.split('\n')) {
        children.push(new Paragraph({ children: [new TextRun({ text: line, size: 22 })] }));
      }
    } else {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: 'No text extracted from this page yet — use “Extract text” in the scanner to add it.',
              italics: true,
              size: 22,
            }),
          ],
        }),
      );
    }
  }
  const document = new Document({ sections: [{ children }] });
  const { Packer } = await import('docx');
  return Packer.toBlob(document);
}

/** "scan" -> "scan.docx". Pure. */
export function scanDocxFileName(baseName: string): string {
  const safe =
    (baseName || 'scan')
      .trim()
      .replace(/\.pdf$/i, '')
      .replace(/[\\/:*?"<>|]/g, '-')
      .replace(/\s+/g, ' ')
      .trim() || 'scan';
  return `${safe}.docx`;
}
