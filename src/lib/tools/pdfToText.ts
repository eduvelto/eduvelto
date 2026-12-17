// Eduvelto — PDF to Text Converter logic (2 Dec 2026).
//
// Extracts the text layer of a PDF, page by page, preserving the
// line breaks pdf.js reports (hasEOL). An optional page selection
// extracts only the chosen pages.
//
// Engine: pdf.js (Mozilla, `pdfjs-dist` 5.4.624 legacy build — same
// lazy dynamic-import pattern as pdfToWord.ts / pdfToJpg.ts, so the
// library loads only when the user picks a file). The worker is set
// from the bundled worker asset, exactly as in those tools.
// STANDARD FONTS (verified 27 Nov 2026, pdfToWord.ts): pdf.js text
// extraction returns ZERO items for PDFs that use the standard 14
// fonts (Helvetica/Times/…) unless `standardFontDataUrl` is set — the
// 16 Foxit standard-font files (800 KB) are copied to
// public/pdfjs-standard-fonts/ and served with the site; the browser
// default points there. Node tests pass the node_modules path
// explicitly. Embedded-font PDFs do not need them.
//
// HONEST LIMITS (surfaced in the UI, never hidden):
// - A PDF with no usable text layer (scanned / image PDF) yields
//   empty text — the UI says so instead of pretending it worked.
// - Complex layouts and tables extract as plain text; reading order
//   is best-effort and layout is not preserved.
// Pure except for the dynamic import; no network, no storage.

import { isPdfFile } from './pdfToJpg';

export const PDF_TO_TEXT_MAX_MB = 20;
export const PDF_TO_TEXT_MAX_PAGES = 50;
/** Fewer readable characters than this in the whole PDF = no text layer. */
export const PDF_TO_TEXT_MIN_TEXT_CHARS = 1;

export interface PdfTextPage {
  page: number;
  text: string;
}

export interface PdfTextResult {
  /** Total pages in the PDF (not just the extracted ones). */
  pageCount: number;
  /** Pages actually extracted, in page order. */
  selectedPages: number[];
  /** Extracted pages joined, separated by a blank line between pages. */
  text: string;
  /** Total characters of the joined text (including spaces). */
  charCount: number;
  /** Words across the extracted pages. */
  wordCount: number;
  /** How many extracted pages had any readable text. */
  pagesWithText: number;
  perPage: PdfTextPage[];
}

export interface ExtractPdfTextOptions {
  /** Max pages to extract at a time (default 50). */
  maxPages?: number;
  /**
   * 1-based pages to extract (duplicates removed, page order kept).
   * When given, the cap applies to the selection, so a chosen range
   * of a longer PDF still works. Omit to extract every page.
   */
  pages?: number[];
  /** Called after each selected page is extracted: (done, total). */
  onProgress?: (done: number, total: number) => void;
  /** Override for tests: where pdf.js finds its standard-font files. */
  standardFontDataUrl?: string;
}

/**
 * Join one page's text items into a single line of text: items are
 * joined with a space, runs of whitespace collapse to one space, and
 * the result is trimmed. Hand-check: ['Hello', 'world'] -> 'Hello world'.
 */
export function joinTextItems(items: string[]): string {
  return items
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Join one page's text items keeping the line breaks pdf.js reports:
 * an item with `hasEOL` ends a line, and an empty such item is a
 * blank line (paragraph gap). Spaces inside a line collapse as in
 * joinTextItems; leading/trailing blank lines are dropped and runs
 * of blank lines become one. Hand-check: Hello|world(EOL),
 * Second line(EOL), ''(EOL), Third ->
 * "Hello world\nSecond line\n\nThird".
 */
export function joinTextItemsWithLines(
  items: Array<{ str: string; hasEOL?: boolean }>,
): string {
  const lines: string[] = [];
  let current: string[] = [];
  const flush = (): void => {
    lines.push(joinTextItems(current));
    current = [];
  };
  for (const item of items) {
    current.push(item.str);
    if (item.hasEOL) flush();
  }
  if (current.length > 0) flush();
  const kept: string[] = [];
  for (const line of lines) {
    if (line === '' && (kept.length === 0 || kept[kept.length - 1] === '')) continue;
    kept.push(line);
  }
  while (kept.length > 0 && kept[kept.length - 1] === '') kept.pop();
  return kept.join('\n');
}

/** Words in extracted text (whitespace-separated; Bangla counts too). */
export function countTextWords(text: string): number {
  const trimmed = text.trim();
  return trimmed === '' ? 0 : trimmed.split(/\s+/).length;
}

/**
 * Join per-page texts into the full document text, with a blank line
 * between pages. Empty pages contribute an empty section so page
 * breaks stay aligned with the per-page list.
 */
export function joinPages(perPage: PdfTextPage[]): string {
  return perPage.map((p) => p.text).join('\n\n');
}

/** "report.pdf" -> "report.txt" (same safe-name rules as the JPG tool). */
export function textFileName(baseName: string): string {
  const safe = baseName.replace(/[\\/:*?"<>|]/g, '_').trim() || 'document';
  // Swap a .pdf suffix for .txt instead of stacking them
  // ("report.pdf" -> "report.txt", never "report.pdf.txt").
  const stem = safe.replace(/\.pdf$/i, '');
  return `${stem}.txt`;
}

type PdfJsLib = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
type PdfDocumentProxy = Awaited<ReturnType<PdfJsLib['getDocument']>['promise']>;
type PdfPageProxy = Awaited<ReturnType<PdfDocumentProxy['getPage']>>;
type PdfTextItem = Extract<
  Awaited<ReturnType<PdfPageProxy['getTextContent']>>['items'][number],
  { str: string }
>;

function defaultStandardFontDataUrl(): string {
  if (typeof window !== 'undefined') {
    // Browser: the 16 Foxit standard-font files copied to public/.
    const base = (import.meta.env.BASE_URL as string | undefined) ?? '/';
    return `${base.replace(/\/$/, '')}/pdfjs-standard-fonts/`;
  }
  // Node (vitest): resolve from the working directory (project root).
  return 'node_modules/pdfjs-dist/standard_fonts/';
}

async function loadPdfJs(standardFontDataUrl?: string): Promise<{
  pdfjs: PdfJsLib;
  standardFontDataUrl: string;
}> {
  const pdfjs = (await import('pdfjs-dist/legacy/build/pdf.mjs')) as PdfJsLib;
  // Browser only: point pdf.js at its worker (bundled as an asset URL).
  // In Node tests there is no window and pdf.js uses its fake worker.
  if (typeof window !== 'undefined' && !pdfjs.GlobalWorkerOptions.workerSrc) {
    const { default: workerUrl } = await import(
      'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
    );
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  }
  return {
    pdfjs,
    standardFontDataUrl: standardFontDataUrl ?? defaultStandardFontDataUrl(),
  };
}

function isPasswordError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: string }).name === 'PasswordException'
  );
}

function isInvalidPdfError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: string }).name === 'InvalidPDFException'
  );
}

function readPdfError(error: unknown): Error {
  if (isPasswordError(error)) {
    return new Error('This PDF is password-protected — remove the password first');
  }
  if (isInvalidPdfError(error)) {
    return new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
  return new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
}

export function validatePdfTextFile(file: File): void {
  if (!(file instanceof Blob) || file.size === 0) {
    throw new Error('Choose a non-empty PDF file first');
  }
  if (!isPdfFile(file, file.name)) {
    throw new Error('This tool works on PDF files only — choose a file ending in .pdf');
  }
  if (file.size > PDF_TO_TEXT_MAX_MB * 1024 * 1024) {
    throw new Error(
      `This PDF is larger than ${PDF_TO_TEXT_MAX_MB} MB — choose a smaller file`,
    );
  }
}

/**
 * Extract text from a PDF, page by page — every page, or only the
 * 1-based `pages` selection when given.
 *
 * @throws on empty/non-PDF input, files over the size limit,
 *   password-protected PDFs, an empty/out-of-range page selection,
 *   or more pages to extract than `maxPages`.
 * A scanned / image PDF extracts successfully but yields empty text —
 * the caller checks `charCount` and tells the user honestly.
 */
export async function extractPdfText(
  file: File,
  options?: ExtractPdfTextOptions,
): Promise<PdfTextResult> {
  validatePdfTextFile(file);
  const maxPages = options?.maxPages ?? PDF_TO_TEXT_MAX_PAGES;
  const { pdfjs, standardFontDataUrl } = await loadPdfJs(options?.standardFontDataUrl);
  let doc: PdfDocumentProxy;
  try {
    doc = await pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      standardFontDataUrl,
    }).promise;
  } catch (e) {
    throw readPdfError(e);
  }
  let selectedPages: number[];
  if (options?.pages !== undefined) {
    if (!Array.isArray(options.pages) || options.pages.length === 0) {
      throw new Error('Choose at least one page to extract (e.g. "1,3-5")');
    }
    for (const page of options.pages) {
      if (!Number.isInteger(page) || page < 1 || page > doc.numPages) {
        throw new Error(
          `Page ${page} is out of range: this PDF has ${doc.numPages} page(s), use pages 1-${doc.numPages}`,
        );
      }
    }
    selectedPages = [...new Set(options.pages)].sort((a, b) => a - b);
  } else {
    selectedPages = Array.from({ length: doc.numPages }, (_, i) => i + 1);
  }
  if (selectedPages.length > maxPages) {
    throw new Error(
      `This PDF has ${doc.numPages} pages — this tool extracts up to ${maxPages} pages at a time; choose a page range`,
    );
  }
  const perPage: PdfTextPage[] = [];
  for (const [index, n] of selectedPages.entries()) {
    const page = await doc.getPage(n);
    const tc = await page.getTextContent();
    const items = tc.items.filter(
      (it): it is PdfTextItem => typeof (it as { str?: unknown }).str === 'string',
    );
    perPage.push({
      page: n,
      text: joinTextItemsWithLines(
        items.map((it) => ({
          str: it.str,
          hasEOL: (it as { hasEOL?: boolean }).hasEOL ?? false,
        })),
      ),
    });
    options?.onProgress?.(index + 1, selectedPages.length);
  }
  const text = joinPages(perPage);
  return {
    pageCount: doc.numPages,
    selectedPages,
    text,
    charCount: text.length,
    wordCount: perPage.reduce((sum, p) => sum + countTextWords(p.text), 0),
    pagesWithText: perPage.filter((p) => p.text.trim() !== '').length,
    perPage,
  };
}
