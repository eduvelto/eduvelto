/**
 * Image to Word — pure logic (pi7 image-tools build, 5 Dec 2026).
 *
 * Builds a .docx with the installed `docx` package (dynamic import inside
 * the builder, so the library is only loaded when the user actually builds
 * a document). Each image lands on its own page (page break between
 * images), fitted inside the A4 text area (6.5 x 9 in at 1-inch margins).
 * All processing is 100% in the browser; files never leave the device.
 *
 * EMU math: 1 inch = 914400 EMU. At 96 dpi, 1 px = 914400 / 96 = 9525 EMU.
 */

export const DOCX_PAGE_MAX_WIDTH_PX = 624; // 6.5 in at 96 dpi
export const DOCX_PAGE_MAX_HEIGHT_PX = 864; // 9 in at 96 dpi

/** Pixels -> English Metric Units at the given DPI. Pure. */
export function pxToEmu(px: number, dpi = 96): number {
  if (!Number.isFinite(px) || px < 0) throw new Error(`Pixels must be 0 or more, got ${px}`);
  if (!Number.isFinite(dpi) || dpi <= 0) throw new Error(`DPI must be above 0, got ${dpi}`);
  return Math.round((px * 914400) / dpi);
}

/**
 * Fit an image inside the Word page area, keeping its aspect ratio.
 * Never upscales: a smaller image keeps its own size. Pure.
 *
 * Hand-checks: 1200x800 -> 624x416; 800x1200 -> 576x864; 400x300 -> 400x300.
 */
export function fitImageToPage(
  width: number,
  height: number,
  maxWidthPx: number = DOCX_PAGE_MAX_WIDTH_PX,
  maxHeightPx: number = DOCX_PAGE_MAX_HEIGHT_PX,
): { width: number; height: number } {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${width}x${height}`);
  }
  if (!Number.isFinite(maxWidthPx) || maxWidthPx <= 0 || !Number.isFinite(maxHeightPx) || maxHeightPx <= 0) {
    throw new Error(`Page area must be positive numbers, got ${maxWidthPx}x${maxHeightPx}`);
  }
  const scale = Math.min(1, maxWidthPx / width, maxHeightPx / height);
  // Extreme aspect ratios (1x10000) round the short side to 0, which
  // ImageRun cannot draw — keep at least 1px on each side.
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export type DocxImageType = 'jpg' | 'png' | 'gif' | 'bmp';

/**
 * The `docx` ImageRun type for a MIME type, or null when `docx` cannot
 * embed it directly (e.g. WebP — the UI converts those to PNG first).
 */
export function docxImageType(mime: string): DocxImageType | null {
  switch (mime.toLowerCase()) {
    case 'image/jpeg':
    case 'image/jpg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/gif':
      return 'gif';
    case 'image/bmp':
      return 'bmp';
    default:
      return null;
  }
}

export interface DocxImageEntry {
  /** Raw image bytes. */
  data: ArrayBuffer;
  /** The `docx` image type (must match the bytes). */
  type: DocxImageType;
  /** Natural pixel width. */
  width: number;
  /** Natural pixel height. */
  height: number;
}

/**
 * Build a .docx with one image per page. The `docx` package is loaded
 * with a dynamic import here, inside the handler path — never a static
 * import, so it stays out of the main bundle.
 */
export async function buildImagesDocx(images: DocxImageEntry[]): Promise<Blob> {
  if (!images || images.length === 0) {
    throw new Error('At least one image is required to build a Word document');
  }
  for (const entry of images) {
    if (!Number.isFinite(entry.width) || entry.width <= 0 || !Number.isFinite(entry.height) || entry.height <= 0) {
      throw new Error(`Image dimensions must be positive numbers, got ${entry.width}x${entry.height}`);
    }
  }
  const { Document, Packer, Paragraph, ImageRun, PageBreak } = await import('docx');
  const children: import('docx').Paragraph[] = [];
  images.forEach((entry, index) => {
    if (index > 0) children.push(new Paragraph({ children: [new PageBreak()] }));
    const fitted = fitImageToPage(entry.width, entry.height);
    children.push(
      new Paragraph({
        children: [
          new ImageRun({
            type: entry.type,
            data: entry.data,
            transformation: { width: fitted.width, height: fitted.height },
          }),
        ],
      }),
    );
  });
  const document = new Document({ sections: [{ children }] });
  return Packer.toBlob(document);
}
