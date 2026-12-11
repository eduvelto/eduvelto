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
// the browser afterwards. The word-level variant (ocrScanPageWords) embeds an invisible
// OCR text layer in the exported PDF when the user opts in.
//
// Honest limits (stated in the UI, never hidden): clean printed text
// reads well; handwriting, blurry or skewed photos read poorly.

import {
  createDefaultRecognizer,
  createWordsRecognizer,
  type OcrRecognize,
  type OcrWordsRecognize,
  type OcrWordsResult,
} from './pdfOcr';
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

export interface OcrScanPageWordsOptions {
  /** Injected word recognizer (tests, or a shared worker for batch runs).
   *  When omitted, a worker is created for this one call and closed. */
  recognizeWords?: OcrWordsRecognize;
  /** Injected page render (tests run in Node, where canvas does not exist). */
  renderPage?: () => Promise<string>;
  /** Pixel size of the rendered image when the recognizer does not
   *  report it (tests). Real runs get it from the tesseract result. */
  renderedWidth?: number;
  renderedHeight?: number;
}

/**
 * Recognise the words of one already-rendered scan page image, with
 * bounding boxes in the image's own pixels. The caller owns the
 * worker when `recognizeWords` is injected (batch runs share one
 * worker); otherwise a worker is created and closed here.
 * Browser-only unless `recognizeWords` is injected.
 */
export async function ocrScanPageImageWords(
  dataUrl: string,
  language: ScanOcrLanguage,
  recognizeWords?: OcrWordsRecognize,
  renderedWidth?: number,
  renderedHeight?: number,
): Promise<OcrWordsResult> {
  if (!dataUrl) throw new Error('ocrScanPageImageWords needs a page image');
  const owned = recognizeWords ? null : await createWordsRecognizer(language);
  try {
    const run = recognizeWords ?? owned!.recognizeWords;
    const result = await run(dataUrl, language);
    return {
      ...result,
      width: result.width || renderedWidth || 0,
      height: result.height || renderedHeight || 0,
    };
  } finally {
    await owned?.close();
  }
}

/**
 * Render one edited scan page and recognise its words WITH bounding
 * boxes, in the rendered image's own pixels. The caller owns the
 * worker when `recognizeWords` is injected (batch runs share one
 * worker); otherwise a worker is created and closed here.
 * Browser-only unless `renderPage` + `recognizeWords` are injected.
 */
export async function ocrScanPageWords(
  dataUrl: string,
  edit: ScanEditState,
  language: ScanOcrLanguage,
  options: OcrScanPageWordsOptions = {},
): Promise<OcrWordsResult> {
  const render =
    options.renderPage ??
    (async () => {
      const { canvas } = await renderScanPageCanvas(dataUrl, edit);
      return canvas.toDataURL('image/png');
    });
  const rendered = await render();
  return ocrScanPageImageWords(
    rendered,
    language,
    options.recognizeWords,
    options.renderedWidth,
    options.renderedHeight,
  );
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
