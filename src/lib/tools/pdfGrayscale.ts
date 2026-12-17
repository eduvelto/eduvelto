// Eduvelto — Grayscale PDF logic (6 Dec 2026, PDF batch slice 2b).
//
// Turns every page of a colour PDF into shades of grey: each page is
// rendered with pdf.js, its pixels are converted to luminance in
// place (shared `applyGrayscale` from pdfRender.ts), re-encoded as
// JPEG and assembled into a new PDF with pdf-lib at the original page
// size.
//
// Honest trade-off (spec §2.33, stated in the UI): output pages are
// pictures — text is NO LONGER selectable, links stop working and
// form fields become flat. Text-only documents usually GROW (text
// becomes images); photo-heavy files may shrink.

import {
  applyGrayscale,
  renderPdfPages,
  type PdfCanvas,
  type PdfDomDeps,
} from './pdfRender';

export type GrayscaleQuality = 'standard' | 'high' | 'print';

/**
 * Quality presets — render scale + JPEG quality. DPI vocabulary
 * matches the existing compressor's: Standard ~110 DPI (smallest
 * file), High ~150 DPI (default, suits most printing), Print ~220
 * DPI (sharpest, largest file).
 */
export const GRAYSCALE_PRESETS: Record<GrayscaleQuality, { scale: number; quality: number }> = {
  standard: { scale: 110 / 72, quality: 0.7 },
  high: { scale: 150 / 72, quality: 0.85 },
  print: { scale: 220 / 72, quality: 0.92 },
};

export const GRAYSCALE_LABELS: Record<GrayscaleQuality, { bn: string; en: string }> = {
  standard: { bn: 'সাধারণ — প্রায় 110 DPI (সবচেয়ে ছোট ফাইল)', en: 'Standard — about 110 DPI (smallest file)' },
  high: { bn: 'ভালো — প্রায় 150 DPI (বেশিরভাগ প্রিন্টের জন্য)', en: 'High — about 150 DPI (suits most printing)' },
  print: { bn: 'প্রিন্ট — প্রায় 220 DPI (সবচেয়ে ঝকঝকে)', en: 'Print — about 220 DPI (sharpest)' },
};

export interface GrayscalePdfOptions {
  quality?: GrayscaleQuality;
  maxPages?: number;
  onProgress?: (done: number, total: number) => void;
  deps?: PdfDomDeps;
}

export interface GrayscalePdfResult {
  blob: Blob;
  pageCount: number;
}

function canvasToJpegBytes(canvas: PdfCanvas, quality: number): Promise<Uint8Array> {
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

/**
 * Convert a whole PDF to greyscale, page by page.
 *
 * @throws on empty/non-PDF input, password-protected PDFs, or more
 *   pages than `maxPages`.
 */
export async function grayscalePdf(
  pdf: Blob,
  options: GrayscalePdfOptions = {},
): Promise<GrayscalePdfResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('grayscalePdf needs a non-empty PDF file');
  }
  const quality = options.quality ?? 'high';
  if (!(quality in GRAYSCALE_PRESETS)) {
    throw new Error(`Quality must be standard, high or print, got "${quality}"`);
  }
  if (
    options.maxPages !== undefined &&
    (!Number.isInteger(options.maxPages) || options.maxPages < 1)
  ) {
    throw new Error(`maxPages must be a whole number of 1 or more, got ${options.maxPages}`);
  }
  const preset = GRAYSCALE_PRESETS[quality];
  const jpegBytes: Uint8Array[] = [];
  const pageSizes: Array<{ width: number; height: number }> = [];
  const { pageCount } = await renderPdfPages(
    pdf,
    {
      scale: preset.scale,
      maxPages: options.maxPages,
      onProgress: options.onProgress,
      deps: options.deps,
    },
    async (page) => {
      applyGrayscale(page.imageData);
      page.ctx.putImageData(
        page.imageData as unknown as ImageData,
        0,
        0,
      );
      jpegBytes.push(await canvasToJpegBytes(page.canvas, preset.quality));
      pageSizes.push({ width: page.width / preset.scale, height: page.height / preset.scale });
    },
  );

  const { PDFDocument } = await import('pdf-lib');
  const out = await PDFDocument.create();
  for (let i = 0; i < jpegBytes.length; i++) {
    const size = pageSizes[i];
    const page = out.addPage([size.width, size.height]);
    const image = await out.embedJpg(jpegBytes[i]);
    page.drawImage(image, { x: 0, y: 0, width: size.width, height: size.height });
  }
  const bytes = await out.save();
  return { blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }), pageCount };
}
