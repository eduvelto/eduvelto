// Eduvelto — OCR inside the Doc Scanner (v0.2.8, audit Phase 2 / S2).
//
// Reuses the existing tesseract.js engine (pdfOcr.ts:
// createDefaultRecognizer — lazy dynamic import, eng+ben supported,
// OcrRecognize injectable for tests). The scanner renders the edited
// page (warp → crop → trim → rotate → erase → enhance, annotations
// included) and recognises that finished image — never the raw photo.
//
// Language data (~10–15 MB) downloads on first use only, when the
// user presses "Extract text" — never on tool load — and is cached by
// the browser afterwards. Searchable-PDF text layer is NOT promised:
// the TXT export carries the text; PDF pages stay images.
//
// Honest limits (stated in the UI, never hidden): clean printed text
// reads well; handwriting, blurry or skewed photos read poorly.

import { createDefaultRecognizer, type OcrRecognize } from './pdfOcr';
import { renderScanPageCanvas, type ScanEditState } from './scanToPdf';

/** OCR languages the scanner offers (a subset of pdfOcr's set). */
export type ScanOcrLanguage = 'eng' | 'ben' | 'eng+ben';

export const SCAN_OCR_LANGUAGES: Record<ScanOcrLanguage, { bn: string; en: string }> = {
  eng: { bn: 'ইংরেজি', en: 'English' },
  ben: { bn: 'বাংলা', en: 'Bangla' },
  'eng+ben': { bn: 'ইংরেজি + বাংলা', en: 'English + Bangla' },
};

export const SCAN_OCR_DEFAULT_LANGUAGE: ScanOcrLanguage = 'eng+ben';

export interface OcrScanPageOptions {
  /** Injected recognizer (tests, or a shared worker for batch runs).
   *  When omitted, a worker is created for this one call and closed. */
  recognize?: OcrRecognize;
  /** Injected page render (tests run in Node, where canvas does not exist). */
  renderPage?: () => Promise<string>;
}

/**
 * Recognise the text of one rendered scan page image.
 * The caller owns the worker when `recognize` is injected (batch
 * runs share one worker); otherwise a worker is created and closed
 * here. Browser-only unless `renderPage` + `recognize` are injected.
 */
export async function ocrScanPageImage(
  dataUrl: string,
  language: ScanOcrLanguage,
  recognize?: OcrRecognize,
): Promise<string> {
  if (!dataUrl) throw new Error('ocrScanPageImage needs a page image');
  const owned = recognize ? null : await createDefaultRecognizer(language);
  try {
    const run = recognize ?? owned!.recognize;
    return (await run(dataUrl, language)).trim();
  } finally {
    await owned?.close();
  }
}

/**
 * Render one edited scan page and recognise its text. The rendered
 * image is the finished page (filters, crop, rotation, annotations
 * applied), not the raw photo.
 */
export async function ocrScanPage(
  dataUrl: string,
  edit: ScanEditState,
  language: ScanOcrLanguage,
  options: OcrScanPageOptions = {},
): Promise<string> {
  const render =
    options.renderPage ??
    (async () => {
      const { canvas } = await renderScanPageCanvas(dataUrl, edit);
      return canvas.toDataURL('image/png');
    });
  const rendered = await render();
  return ocrScanPageImage(rendered, language, options.recognize);
}

/** All pages' OCR text joined, with `--- Page N ---` markers. Pure. */
export function buildScanOcrText(pages: { page: number; text: string }[]): string {
  return pages.map((p) => `--- Page ${p.page} ---\n${p.text.trim()}`).join('\n\n');
}

/** "scan" -> "scan-ocr.txt". Pure. */
export function scanOcrTextFileName(baseName: string): string {
  const safe =
    (baseName || 'scan')
      .trim()
      .replace(/\.pdf$/i, '')
      .replace(/[\\/:*?"<>|]/g, '-')
      .replace(/\s+/g, ' ')
      .trim() || 'scan';
  return `${safe}-ocr.txt`;
}
