// Eduvelto — PDF Word Counter logic (5 Dec 2026, PDF batch slice 1).
//
// Reads the text layer with pdf.js (via extractPdfText in
// pdfToText.ts — same lazy legacy build + standard-font setup) and
// counts words, characters and sentences. Scanned PDFs have no text
// layer: the result carries charCount 0 and the UI says so instead
// of showing a zero count. 100% in-browser; nothing is uploaded.
//
// Counting rules (PrintxPDF parity, documented in the UI footnote):
// - Word = a whitespace-separated token.
// - Sentences = segments split on terminal punctuation (. ! ?).
// - Reading time = words / 238 per minute (PrintxPDF's adult
//   silent-reading speed, reused so results match).
// - The count INCLUDES headers, footers and page numbers on every
//   page, so the total can run higher than the source document's
//   count. Hyphenated line-breaks can split one word into two.

import { extractPdfText } from './pdfToText';

export const PDF_WORD_COUNTER_READING_WPM = 238;
export const PDF_WORD_COUNTER_MAX_PAGES = 50;

export interface TextStats {
  words: number;
  characters: number;
  charactersWithoutSpaces: number;
  sentences: number;
  /** Whole minutes, rounded up (0 when there are no words). */
  readingMinutes: number;
}

/** Pure counting over already-extracted text. */
export function countTextStats(text: string): TextStats {
  const trimmed = (text ?? '').trim();
  const words = trimmed === '' ? 0 : trimmed.split(/\s+/).length;
  const characters = (text ?? '').length;
  const charactersWithoutSpaces = (text ?? '').replace(/\s/g, '').length;
  const sentences =
    trimmed === ''
      ? 0
      : trimmed
          .split(/(?<=[.!?])\s+/)
          .map((s) => s.trim())
          .filter((s) => s.length > 0).length;
  return {
    words,
    characters,
    charactersWithoutSpaces,
    sentences,
    readingMinutes: words === 0 ? 0 : Math.ceil(words / PDF_WORD_COUNTER_READING_WPM),
  };
}

export interface PdfWordCountResult extends TextStats {
  pageCount: number;
  /** Pages that contributed no text (blank or scanned pages). */
  emptyPages: number;
  /** True when the whole PDF yielded no text at all (likely a scan). */
  hasNoText: boolean;
}

/**
 * Count words / characters / sentences in one PDF's text layer.
 *
 * @throws on empty/non-PDF input, files over the size limit,
 *   password-protected PDFs, or more pages than maxPages.
 * A scanned / image PDF resolves successfully with hasNoText true —
 * the caller shows the no-text message instead of a zero count.
 */
export async function countPdfWords(
  file: File,
  options?: { maxPages?: number },
): Promise<PdfWordCountResult> {
  const result = await extractPdfText(file, {
    maxPages: options?.maxPages ?? PDF_WORD_COUNTER_MAX_PAGES,
  });
  const stats = countTextStats(result.text);
  return {
    ...stats,
    pageCount: result.pageCount,
    emptyPages: result.perPage.filter((p) => p.text.trim() === '').length,
    // joinPages puts blank lines between empty pages, so charCount
    // is not 0 for a blank file — trimmed text is the real signal.
    hasNoText: result.text.trim() === '',
  };
}
