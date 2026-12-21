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
/**
 * A page whose text layer holds fewer non-whitespace characters
 * than this is treated as a scan and OCR'd anyway (phase2 fix,
 * 18 Dec 2026): scanned books often carry a stray text layer with
 * only the page number / a header, and the old "any text = keep"
 * rule returned just "1" for a full scanned page. When OCR finds
 * no more than the text layer had, the exact text layer is kept.
 */
export const PDF_OCR_MIN_TEXT_CHARS = 20;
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
  const { createOcrWorker } = await import('./tesseractWorker');
  const worker = await createOcrWorker(language);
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

/**
 * One recognised word with its bounding box in the image's own
 * pixels (top-left origin). `confidence` is tesseract's 0–100 score
 * when available, otherwise -1. Boxes are what the searchable-PDF
 * text layer positions the invisible text with — so the PDF's text
 * lands exactly over the words in the picture.
 */
export interface OcrWord {
  text: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  confidence: number;
}

export interface OcrWordsResult {
  /** Words with non-empty text, in reading order (tesseract's order). */
  words: OcrWord[];
  /** The image's pixel size — the boxes are in this coordinate space. */
  width: number;
  height: number;
  /** The whole recognised text (same as the plain OCR result). */
  text: string;
}

/** One OCR call: image data URL in, recognised words out. */
export type OcrWordsRecognize = (
  imageDataUrl: string,
  language: string,
  onRecognizeProgress?: (percent: number) => void,
) => Promise<OcrWordsResult>;

export interface WordsRecognizer {
  recognizeWords: OcrWordsRecognize;
  close: () => Promise<void>;
}

/** Clean one tesseract word box into an OcrWord, or null when it
 *  carries no usable text or geometry. Pure. */
export function cleanOcrWord(
  word: {
    text?: string;
    bbox?: { x0?: number; y0?: number; x1?: number; y1?: number };
    confidence?: number;
  } | null | undefined,
): OcrWord | null {
  if (!word || typeof word.text !== 'string') return null;
  const text = word.text.trim();
  if (!text) return null;
  const bbox = word.bbox ?? {};
  const x0 = Number(bbox.x0);
  const y0 = Number(bbox.y0);
  const x1 = Number(bbox.x1);
  const y1 = Number(bbox.y1);
  if (![x0, y0, x1, y1].every((n) => Number.isFinite(n)) || x1 <= x0 || y1 <= y0) return null;
  const confidence = typeof word.confidence === 'number' && Number.isFinite(word.confidence)
    ? word.confidence
    : -1;
  return { text, x0, y0, x1, y1, confidence };
}

/**
 * Word-level OCR engine: same tesseract.js worker as the plain
 * recognizer, but keeps the word boxes (bounding boxes) instead of
 * only the joined text. The caller keeps one worker for the whole
 * call; `close()` terminates it.
 *
 * tesseract.js v7 detail: the default recognise output is TEXT
 * ONLY — `data.blocks` is null unless requested. Word boxes live
 * in `blocks[].paragraphs[].lines[].words[]`, so this passes
 * `{ blocks: true }` as the third recognise() argument. There is
 * no top-level `data.words` in v7.
 */
export async function createWordsRecognizer(language: string): Promise<WordsRecognizer> {
  const { createOcrWorker } = await import('./tesseractWorker');
  const worker = await createOcrWorker(language);
  return {
    recognizeWords: async (imageDataUrl: string) => {
      const { data } = await worker.recognize(imageDataUrl, {}, { blocks: true });
      const words: OcrWord[] = [];
      for (const block of data.blocks ?? []) {
        for (const paragraph of block.paragraphs ?? []) {
          for (const line of paragraph.lines ?? []) {
            for (const word of line.words ?? []) {
              const clean = cleanOcrWord(word);
              if (clean) words.push(clean);
            }
          }
        }
      }
      return {
        words,
        // v7 reports no image size — the caller fills this in from
        // the rendered image it already knows (ocrScanPageImageWords
        // takes renderedWidth/renderedHeight for exactly this).
        width: 0,
        height: 0,
        text: (data.text || '').trim(),
      };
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
  const textChars = (text: string): number => text.replace(/\s+/g, '').length;
  const pages: OcrPageResult[] = extracted.perPage.map((p) => ({
    page: p.page,
    text: p.text,
    source: (textChars(p.text) >= PDF_OCR_MIN_TEXT_CHARS ? 'text' : 'ocr') as OcrPageSource,
  }));
  const candidatePages = pages.filter((p) => p.source === 'ocr').map((p) => p.page);

  // Phase 2 — OCR only the pages without a usable text layer.
  // Progress stays monotonic across the phases: phase 1 reported
  // (done, pageCount); phase 2 continues from pageCount towards
  // pageCount + candidates instead of jumping back to the page
  // number (the old sequence went 3/3 then 2/3 — phase2 fix).
  let ocrDone = 0;
  if (candidatePages.length > 0) {
    const { doc } = await openPdfForRender(pdf, options.standardFontDataUrl);
    const deps = options.deps ?? defaultPdfDomDeps();
    // One tesseract worker for the whole call (unless the caller
    // injected its own recognizer, e.g. a test stub).
    const owned = options.recognize ? null : await createDefaultRecognizer(language);
    const recognize = options.recognize ?? owned!.recognize;
    try {
      for (const n of candidatePages) {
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
        if (target) {
          // Keep whichever read more: a near-empty text layer
          // ("Chapter 1") beats an OCR that found nothing, and a
          // full OCR beats a stray page-number text layer.
          if (textChars(text) > textChars(target.text)) {
            target.text = text;
          } else {
            target.source = 'text';
          }
        }
        ocrDone += 1;
        options.onProgress?.(
          extracted.pageCount + ocrDone,
          extracted.pageCount + candidatePages.length,
        );
      }
    } finally {
      await owned?.close();
      // Release the pdf.js document/worker memory — a 50-page scan
      // otherwise stays resident until the tab is closed.
      await doc.destroy().catch(() => undefined);
    }
  }

  const ocrPages = pages.filter((p) => p.source === 'ocr').map((p) => p.page);
  const textPages = pages.filter((p) => p.source === 'text').map((p) => p.page);
  const text = pages.map((p) => `--- Page ${p.page} ---\n${p.text}`).join('\n\n');
  return { pageCount: extracted.pageCount, pages, text, ocrPages, textPages };
}
