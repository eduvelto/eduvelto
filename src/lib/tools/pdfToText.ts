// Eduvelto — PDF to Text Converter logic (2 Dec 2026).
//
// Extracts the text layer of a PDF, page by page, 100% in the
// browser. The file never leaves the device.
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
  pageCount: number;
  /** All pages joined, separated by a blank line between pages. */
  text: string;
  /** Total characters of the joined text (including spaces). */
  charCount: number;
  perPage: PdfTextPage[];
}

export interface ExtractPdfTextOptions {
  /** Max pages to extract (default 50). */
  maxPages?: number;
  /** Called after each page is extracted: (done, total). */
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
 * Extract all text from a PDF, page by page.
 *
 * @throws on empty/non-PDF input, files over the size limit,
 *   password-protected PDFs, or more pages than `maxPages`.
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
  if (doc.numPages > maxPages) {
    throw new Error(
      `This PDF has ${doc.numPages} pages — this tool extracts up to ${maxPages} pages at a time`,
    );
  }
  const perPage: PdfTextPage[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const tc = await page.getTextContent();
    const items = tc.items.filter(
      (it): it is PdfTextItem => typeof (it as { str?: unknown }).str === 'string',
    );
    perPage.push({ page: n, text: joinTextItems(items.map((it) => it.str)) });
    options?.onProgress?.(n, doc.numPages);
  }
  const text = joinPages(perPage);
  return { pageCount: doc.numPages, text, charCount: text.length, perPage };
}
