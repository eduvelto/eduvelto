// Eduvelto — OCR PDF logic (6 Dec 2026, PDF batch step 5).
//
// Turns a PDF into text, page by page, 100% in the browser. The
// rule is simple and honest:
// - a page WITH a text layer keeps its text (fast, exact);
// - a page WITHOUT one (a scan / photo page) is rendered with
//   pdf.js and read with the client-side tesseract.js engine —
//   the same engine the image-to-text OCR tool already uses.
//
// Engine: pdf.js (text layer + page render) + tesseract.js 7.0.0
// (already in package.json; lazy dynamic import, worker created
// once and reused across the OCR pages). Language data downloads
// ON DEMAND the first time a language is used (never bundled) —
// that first run needs internet, exactly like the image OCR tool.
// The file itself is never uploaded anywhere.
//
// Honest limits (stated in the UI, never hidden):
// - OCR reads printed text; handwriting, blurry photos or skewed
//   pages can give errors — check the result.
// - OCR pages take seconds each; long scanned files take a while.
// - Layout/tables come across as plain lines, not tables.

import { defaultPdfDomDeps, type PdfDomDeps } from './pdfToJpg';
import { openPdfForRender } from './pdfRender';
import { extractPdfText } from './pdfToText';
import { PDF_TO_TEXT_MAX_PAGES } from './pdfToText';

export const PDF_OCR_MAX_PAGES = PDF_TO_TEXT_MAX_PAGES;
/** Render scale for OCR pages: 144 DPI — tesseract reads printed text well at this size. */
export const PDF_OCR_RENDER_SCALE = 2;

export type OcrLanguage = 'eng' | 'ben' | 'hin' | 'ara' | 'spa' | 'eng+ben';

export const OCR_LANGUAGES: Record<OcrLanguage, { bn: string; en: string }> = {
  eng: { bn: 'ইংরেজি', en: 'English' },
  ben: { bn: 'বাংলা', en: 'Bangla' },
  hin: { bn: 'হিন্দি', en: 'Hindi' },
  ara: { bn: 'আরবি', en: 'Arabic' },
  spa: { bn: 'স্প্যানিশ', en: 'Spanish' },
  'eng+ben': { bn: 'ইংরেজি + বাংলা', en: 'English + Bangla' },
};

export type OcrPageSource = 'text' | 'ocr';

export interface OcrPageResult {
  page: number;
  text: string;
  source: OcrPageSource;
}

export interface OcrPdfResult {
  pageCount: number;
  pages: OcrPageResult[];
  /** All pages joined, with `--- Page N ---` markers between pages. */
  text: string;
  /** 1-based pages that needed OCR (no text layer). */
  ocrPages: number[];
  /** 1-based pages whose text layer was kept. */
  textPages: number[];
}

export interface OcrPdfOptions {
  language?: OcrLanguage;
  maxPages?: number;
  /** Called after each page is done: (done, total). */
  onProgress?: (done: number, total: number) => void;
  /** Canvas factory (real browser canvas by default; fake in tests). */
  deps?: PdfDomDeps;
  /** Override for tests: where pdf.js finds its standard-font files. */
  standardFontDataUrl?: string;
  /**
   * The OCR engine. Defaults to the real tesseract.js worker
   * (lazy-loaded, one worker reused across pages). Tests inject a
   * stub so no language data is downloaded.
   */
  recognize?: OcrRecognize;
}

/** One OCR call: image data URL in, recognised text out. */
export type OcrRecognize = (
  imageDataUrl: string,
  language: string,
  onRecognizeProgress?: (percent: number) => void,
) => Promise<string>;

/**
 * Default OCR engine: tesseract.js, loaded lazily. The caller keeps
 * one worker for the whole call (creating a worker per page is
 * slow); `close()` terminates it.
 */
export interface DefaultRecognizer {
  recognize: OcrRecognize;
  close: () => Promise<void>;
}

export async function createDefaultRecognizer(language: string): Promise<DefaultRecognizer> {
  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker(language);
  return {
    recognize: async (imageDataUrl: string) => {
      const { data } = await worker.recognize(imageDataUrl);
      return (data.text || '').trim();
    },
    close: async () => {
      await worker.terminate();
    },
  };
}

/** "report.pdf" page 2 of 3 -> "report-p2.txt"; whole doc -> "report-ocr.txt". */
export function ocrTextFileName(baseName: string): string {
  const safe = baseName.replace(/\.pdf$/i, '').replace(/[\\/:*?"<>|]/g, '_').trim() || 'document';
  return `${safe}-ocr.txt`;
}

/**
 * OCR a PDF: keep text-layer pages, OCR the rest.
 *
 * @throws on empty/non-PDF input, password-protected PDFs, or more
 *   pages than `maxPages`.
 */
export async function ocrPdf(
  pdf: File,
  options: OcrPdfOptions = {},
): Promise<OcrPdfResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('ocrPdf needs a non-empty PDF file');
  }
  const language = options.language ?? 'eng';
  const maxPages = options.maxPages ?? PDF_OCR_MAX_PAGES;

  // Phase 1 — the text layer, page by page (fast, exact).
  const extracted = await extractPdfText(pdf, {
    maxPages,
    standardFontDataUrl: options.standardFontDataUrl,
    onProgress: (done, total) => options.onProgress?.(done, total),
  });
  const pages: OcrPageResult[] = extracted.perPage.map((p) => ({
    page: p.page,
    text: p.text,
    source: (p.text.trim() !== '' ? 'text' : 'ocr') as OcrPageSource,
  }));
  const ocrPages = pages.filter((p) => p.source === 'ocr').map((p) => p.page);
  const textPages = pages.filter((p) => p.source === 'text').map((p) => p.page);

  // Phase 2 — OCR only the pages that have no text.
  if (ocrPages.length > 0) {
    const { doc } = await openPdfForRender(pdf, options.standardFontDataUrl);
    const deps = options.deps ?? defaultPdfDomDeps();
    // One tesseract worker for the whole call (unless the caller
    // injected its own recognizer, e.g. a test stub).
    const owned = options.recognize ? null : await createDefaultRecognizer(language);
    const recognize = options.recognize ?? owned!.recognize;
    try {
      for (const n of ocrPages) {
        const page = await doc.getPage(n);
        const viewport = page.getViewport({ scale: PDF_OCR_RENDER_SCALE });
        const width = Math.max(1, Math.round(viewport.width));
        const height = Math.max(1, Math.round(viewport.height));
        const canvas = deps.createCanvas(width, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get a 2d canvas context for this page');
        await page.render({
          canvas: canvas as unknown as HTMLCanvasElement,
          viewport,
        }).promise;
        const dataUrl = (canvas as unknown as HTMLCanvasElement).toDataURL('image/png');
        const text = await recognize(dataUrl, language);
        const target = pages.find((p) => p.page === n);
        if (target) target.text = text;
        options.onProgress?.(n, extracted.pageCount);
      }
    } finally {
      await owned?.close();
    }
  }

  const text = pages.map((p) => `--- Page ${p.page} ---\n${p.text}`).join('\n\n');
  return { pageCount: extracted.pageCount, pages, text, ocrPages, textPages };
}
