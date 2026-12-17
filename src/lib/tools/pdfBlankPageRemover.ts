// Eduvelto — Remove Blank Pages logic (6 Dec 2026, PDF batch slice 2b).
//
// Finds near-empty pages (blank backs of duplex scans) and deletes
// them in one pass. Each page is rendered small with pdf.js and the
// share of pixels darker than near-white ("ink coverage") is measured
// against a sensitivity threshold; kept pages are copied exactly,
// untouched, via pdf-lib `removePdfPages()`.
//
// Safety rule (spec §2.4): if EVERY page looks blank, nothing is
// removed — a very pale document must never be wiped by mistake.

import { inkCoverage, renderPdfPages, type PdfDomDeps } from './pdfRender';
import { removePdfPages } from './pdfPageOps';

export type BlankPageSensitivity = 'strict' | 'default' | 'tolerant';

/** Ink-coverage thresholds: share of non-white pixels a page may hold and still count as blank. */
export const BLANK_PAGE_THRESHOLDS: Record<BlankPageSensitivity, number> = {
  /** Only truly empty pages (0.05%). */
  strict: 0.0005,
  /** Allows a few specks (0.2%). */
  default: 0.002,
  /** Scans with smudges, shadows or a lone page number (1%). */
  tolerant: 0.01,
};

export const BLANK_PAGE_LABELS: Record<BlankPageSensitivity, { bn: string; en: string }> = {
  strict: { bn: 'খুব কড়া — 0.05% (শুধু একদম খালি পাতা)', en: 'Very strict — 0.05% (only truly empty pages)' },
  default: { bn: 'সাধারণ — 0.2% (কয়েকটি দাগ চলবে)', en: 'Normal — 0.2% (a few specks allowed)' },
  tolerant: { bn: 'সহনশীল — 1% (দাগ, ছায়া বা পাতার নম্বর চলবে)', en: 'Tolerant — 1% (smudges, shadows or a page number allowed)' },
};

export interface FindBlankPagesOptions {
  sensitivity?: BlankPageSensitivity;
  /** Render scale for the pixel check (default 1 = 72 DPI — small and fast). */
  scale?: number;
  maxPages?: number;
  onProgress?: (done: number, total: number) => void;
  deps?: PdfDomDeps;
}

export interface FindBlankPagesResult {
  pageCount: number;
  /** 1-based page numbers that look blank. */
  blankPages: number[];
}

export interface RemoveBlankPagesResult extends FindBlankPagesResult {
  /** The rebuilt PDF (kept pages copied whole). Null when nothing was removed. */
  blob: Blob | null;
  /** True when every page looked blank — nothing was removed on purpose. */
  allBlank: boolean;
}

/**
 * Measure every page and list the ones under the threshold.
 * Does not change the file.
 */
export async function findBlankPages(
  pdf: Blob,
  options: FindBlankPagesOptions = {},
): Promise<FindBlankPagesResult> {
  const sensitivity = options.sensitivity ?? 'default';
  if (!(sensitivity in BLANK_PAGE_THRESHOLDS)) {
    throw new Error(
      `Blank-page sensitivity must be strict, default or tolerant, got "${sensitivity}"`,
    );
  }
  const threshold = BLANK_PAGE_THRESHOLDS[sensitivity];
  const blankPages: number[] = [];
  const { pageCount } = await renderPdfPages(
    pdf,
    {
      scale: options.scale ?? 1,
      maxPages: options.maxPages,
      onProgress: options.onProgress,
      deps: options.deps,
    },
    (page) => {
      if (inkCoverage(page.imageData) <= threshold) blankPages.push(page.pageNumber);
    },
  );
  return { pageCount, blankPages };
}

/**
 * Remove the blank pages and return the rebuilt PDF. When no page is
 * under the threshold, or when EVERY page is (allBlank), the original
 * file is left alone: `blob` is null and the caller tells the user.
 */
export async function removeBlankPages(
  pdf: Blob,
  options: FindBlankPagesOptions = {},
): Promise<RemoveBlankPagesResult> {
  const found = await findBlankPages(pdf, options);
  const allBlank = found.blankPages.length > 0 && found.blankPages.length === found.pageCount;
  if (found.blankPages.length === 0 || allBlank) {
    return { ...found, blob: null, allBlank };
  }
  const blob = await removePdfPages(pdf, found.blankPages);
  return { ...found, blob, allBlank: false };
}
