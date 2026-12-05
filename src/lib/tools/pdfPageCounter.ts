// Eduvelto — PDF Page Counter logic (5 Dec 2026, PDF batch slice 1).
//
// Counts the pages in any number of PDFs at once, with the sheets
// needed for double-sided printing per file. Engine: pdf-lib
// (dynamic import) — the page count lives outside the encrypted
// content, so most password-protected files count without the
// password. Unreadable files are listed as "could not read" instead
// of a number; the others are still counted. CSV is built by hand
// (no lib). 100% in-browser; nothing is uploaded.

export interface PdfPageCountRow {
  name: string;
  /** Page count, or null when the file could not be read. */
  pages: number | null;
  /** Double-sided sheets = ceil(pages / 2); null when unreadable. */
  sheets: number | null;
  sizeBytes: number;
  error?: string;
}

export interface PdfPageCountResult {
  rows: PdfPageCountRow[];
  totalPages: number;
  totalSheets: number;
  countedFiles: number;
}

export const PDF_PAGE_COUNTER_MAX_FILES = 100;
export const PDF_PAGE_COUNTER_MAX_MB = 50;

/** Sheets for double-sided printing: each document starts on a fresh sheet. */
export function sheetsFor(pages: number): number {
  return Math.ceil(pages / 2);
}

/**
 * Count pages across many PDFs. Never throws for a single bad file —
 * that file gets a null count and an error note. Throws only when
 * the file list itself is empty or over the cap.
 */
export async function countPdfPages(files: File[]): Promise<PdfPageCountResult> {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Choose at least one PDF file');
  }
  if (files.length > PDF_PAGE_COUNTER_MAX_FILES) {
    throw new Error(`Count up to ${PDF_PAGE_COUNTER_MAX_FILES} files at a time`);
  }
  const { PDFDocument } = await import('pdf-lib');
  const rows: PdfPageCountRow[] = [];
  for (const file of files) {
    if (!(file instanceof Blob) || file.size === 0) {
      rows.push({ name: file?.name ?? 'file', pages: null, sheets: null, sizeBytes: 0, error: 'Empty file' });
      continue;
    }
    if (file.size > PDF_PAGE_COUNTER_MAX_MB * 1024 * 1024) {
      rows.push({
        name: file.name,
        pages: null,
        sheets: null,
        sizeBytes: file.size,
        error: `Over ${PDF_PAGE_COUNTER_MAX_MB} MB`,
      });
      continue;
    }
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const pages = doc.getPageCount();
      rows.push({ name: file.name, pages, sheets: sheetsFor(pages), sizeBytes: file.size });
    } catch {
      rows.push({
        name: file.name,
        pages: null,
        sheets: null,
        sizeBytes: file.size,
        error: 'Could not read',
      });
    }
  }
  return {
    rows,
    totalPages: rows.reduce((sum, r) => sum + (r.pages ?? 0), 0),
    totalSheets: rows.reduce((sum, r) => sum + (r.sheets ?? 0), 0),
    countedFiles: rows.filter((r) => r.pages !== null).length,
  };
}

/** CSV for the count table (opens in Excel / Sheets). */
export function pageCountCsv(result: PdfPageCountResult): string {
  const esc = (v: string): string =>
    /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  const lines = ['File,Pages,Double-sided sheets,Size (bytes)'];
  for (const row of result.rows) {
    lines.push(
      [
        esc(row.name),
        row.pages === null ? 'could not read' : String(row.pages),
        row.sheets === null ? '' : String(row.sheets),
        String(row.sizeBytes),
      ].join(','),
    );
  }
  lines.push(`Total,${result.totalPages},${result.totalSheets},`);
  return lines.join('\n');
}
