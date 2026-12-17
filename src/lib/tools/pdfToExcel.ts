/**
 * PDF to Excel — pure logic (S12, 12 Dec 2026).
 *
 * Converts a PDF's text layer into a real .xlsx workbook.
 *
 * Pipeline: pdf.js (same lazy pattern as pdfToWord.ts, incl. the
 * standardFontDataUrl fix — without it standard-14-font PDFs extract
 * zero items) gives positioned text items per page. Items are grouped
 * into rows by baseline y, then split into cells by horizontal gaps,
 * so table-like PDFs land as real rows/columns. SheetJS (`xlsx`,
 * already a dependency, dynamic import) writes one sheet per PDF page
 * ("Page 1", "Page 2", …). Cells that are plain numbers become real
 * Excel numbers; everything else stays text.
 *
 * HONEST LIMITS (surfaced in the UI, never hidden):
 * - This reads the text layer only. A scanned/image PDF has no text
 *   to extract and is refused with a clear message instead of an
 *   empty workbook.
 * - Column splitting is by horizontal gap, so a borderless table
 *   whose columns sit very close together may merge into one cell,
 *   and a wide gap inside a sentence may split it. The preview shows
 *   exactly the rows/cells that will be written.
 * - Images, colours, merged cells and formulas are not carried over.
 */

import { baseNameOf, isPdfFile } from './pdfToJpg';

export const PDF_TO_EXCEL_MAX_MB = 10;
export const PDF_TO_EXCEL_MAX_PAGES = 50;
/** Fewer readable characters than this in the whole PDF = no text layer. */
export const PDF_TO_EXCEL_MIN_TEXT_CHARS = 20;

export interface PositionedItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PdfPageRows {
  pageNumber: number;
  /** Rows in reading order; each row is its cells left → right. */
  rows: string[][];
}

export interface ExtractedPdfRows {
  pageCount: number;
  pages: PdfPageRows[];
  totalChars: number;
  totalRows: number;
  totalCells: number;
  /** Rows with 2+ cells — the table-like rows. */
  multiCellRows: number;
  maxColumns: number;
}

export interface ConvertedExcel {
  blob: Blob;
  fileName: string;
  pageCount: number;
  totalRows: number;
  totalCells: number;
  multiCellRows: number;
  maxColumns: number;
}

/**
 * Group one page's positioned items into rows of cells.
 *
 * Rows: items whose baselines are within half the taller item's
 * height (min 2pt) share a row; rows are ordered top → bottom
 * (PDF y grows upwards). Cells: inside a row, items are ordered by x
 * and a new cell starts when the horizontal gap from the previous
 * item's right edge exceeds max(14pt, 1.4× font height) — wider than
 * a normal word space, narrower than typical table column spacing.
 * Items inside one cell are joined with a space unless the gap is
 * tiny (kerning fragments of one word).
 */
export function itemsToRows(items: PositionedItem[]): string[][] {
  const usable = items.filter((it) => it.str.trim() !== '');
  if (usable.length === 0) return [];
  const sorted = [...usable].sort((a, b) => b.y - a.y || a.x - b.x);
  const rowGroups: PositionedItem[][] = [];
  for (const item of sorted) {
    const last = rowGroups[rowGroups.length - 1];
    if (last) {
      const anchor = last[0];
      const tolerance = Math.max(2, Math.max(anchor.height, item.height) * 0.5);
      if (Math.abs(item.y - anchor.y) <= tolerance) {
        last.push(item);
        continue;
      }
    }
    rowGroups.push([item]);
  }
  return rowGroups.map((group) => {
    const ordered = [...group].sort((a, b) => a.x - b.x);
    const cells: string[] = [];
    let current = '';
    let prevRight = Number.NEGATIVE_INFINITY;
    let prevHeight = 12;
    for (const item of ordered) {
      const gap = item.x - prevRight;
      const cellGap = Math.max(14, prevHeight * 1.4);
      if (current !== '' && gap > cellGap) {
        cells.push(current.trim());
        current = item.str;
      } else if (current === '') {
        current = item.str;
      } else {
        // Same cell: join fragments. A gap under ~1pt is a kerning
        // split of one word; anything wider is a word space (unless
        // either side already carries one).
        const needsSpace =
          gap > 1 && !current.endsWith(' ') && !item.str.startsWith(' ');
        current += (needsSpace ? ' ' : '') + item.str;
      }
      prevRight = Math.max(prevRight, item.x + item.width);
      prevHeight = Math.max(1, item.height);
    }
    if (current.trim() !== '') cells.push(current.trim());
    return cells;
  }).filter((row) => row.length > 0);
}

/**
 * A cell that is plainly a number becomes a real Excel number so
 * sums/sorting work: "1,250" → 1250, "85.5" → 85.5, "-3" → -3,
 * Bangla digits "১২৫০" → 1250, lakh grouping "1,25,000" → 125000.
 * Percentages, dates, phone-like strings with leading zeros,
 * over-long digit strings (>15 significant digits, which a double
 * cannot hold exactly) and anything with letters stay text
 * (converting those would lose data).
 */
export function cellValue(cell: string): string | number {
  // Bangla digits (১২৫০, ৪২.৫) are numbers too — a Bangla result sheet
  // must sum in Excel exactly like an English one (depth8).
  const text = cell
    .trim()
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  // Western grouping (1,250,000) and lakh grouping (12,50,000) both
  // occur in Bangladeshi documents; either is a plain number.
  if (
    /^-?(0|[1-9]\d{0,2}(,\d{3})+|[1-9]\d{0,2}(,\d{2})*,\d{3}|[1-9]\d*)(\.\d+)?$/.test(text)
  ) {
    const digits = text.replace(/[-,.]/g, '').replace(/^0+(?=\d)/, '');
    // More than 15 significant digits cannot survive a JS/Excel
    // double exactly (12345678901234567890 would silently change) —
    // keep those as text instead of corrupting the value.
    if (digits.length > 15) return cell;
    const n = Number(text.replace(/,/g, ''));
    if (Number.isFinite(n)) return n;
  }
  return cell;
}

/** "report.pdf" -> "report.xlsx" (same safe-name rules as Word tool). */
export function xlsxFileName(baseName: string): string {
  const safe =
    baseName
      .replace(/[\\/:*?"<>|]/g, '_')
      .trim()
      .replace(/[. ]+$/, '')
      .slice(0, 100)
      .replace(/[. ]+$/, '') || 'document';
  return `${safe}.xlsx`;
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
    const base = (import.meta.env.BASE_URL as string | undefined) ?? '/';
    return `${base.replace(/\/$/, '')}/pdfjs-standard-fonts/`;
  }
  return 'node_modules/pdfjs-dist/standard_fonts/';
}

async function loadPdfJs(standardFontDataUrl?: string): Promise<{
  pdfjs: PdfJsLib;
  standardFontDataUrl: string;
}> {
  const pdfjs = (await import('pdfjs-dist/legacy/build/pdf.mjs')) as PdfJsLib;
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

function readPdfError(error: unknown): Error {
  const name =
    typeof error === 'object' && error !== null && 'name' in error
      ? (error as { name?: string }).name
      : undefined;
  if (name === 'PasswordException') {
    return new Error('This PDF is password-protected — remove the password first');
  }
  return new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
}

/**
 * Extract a PDF's text as rows of cells, page by page.
 * @throws on empty/non-PDF input, password PDFs, or too many pages.
 */
export async function extractPdfRows(
  pdf: Blob,
  options?: {
    maxPages?: number;
    onProgress?: (done: number, total: number) => void;
    standardFontDataUrl?: string;
  },
): Promise<ExtractedPdfRows> {
  if (!isPdfFile(pdf, (pdf as File).name) || pdf.size === 0) {
    throw new Error('extractPdfRows needs a non-empty PDF file');
  }
  const maxPages = options?.maxPages ?? PDF_TO_EXCEL_MAX_PAGES;
  const { pdfjs, standardFontDataUrl } = await loadPdfJs(options?.standardFontDataUrl);
  let doc: PdfDocumentProxy;
  try {
    doc = await pdfjs.getDocument({
      data: new Uint8Array(await pdf.arrayBuffer()),
      standardFontDataUrl,
    }).promise;
  } catch (e) {
    throw readPdfError(e);
  }
  if (doc.numPages > maxPages) {
    throw new Error(
      `This PDF has ${doc.numPages} pages — this tool converts up to ${maxPages} pages at a time`,
    );
  }
  const pages: PdfPageRows[] = [];
  let totalChars = 0;
  let totalRows = 0;
  let totalCells = 0;
  let multiCellRows = 0;
  let maxColumns = 0;
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const tc = await page.getTextContent();
    const items: PositionedItem[] = tc.items
      .filter((it): it is PdfTextItem => typeof (it as { str?: unknown }).str === 'string')
      .map((it) => ({
        str: it.str,
        x: it.transform[4] ?? 0,
        y: it.transform[5] ?? 0,
        width: it.width ?? 0,
        height: Math.max(1, it.height ?? 12),
      }));
    const rows = itemsToRows(items);
    for (const row of rows) {
      totalRows += 1;
      totalCells += row.length;
      if (row.length >= 2) multiCellRows += 1;
      maxColumns = Math.max(maxColumns, row.length);
      totalChars += row.join('').replace(/\s+/g, '').length;
    }
    pages.push({ pageNumber: n, rows });
    options?.onProgress?.(n, doc.numPages);
  }
  return {
    pageCount: doc.numPages,
    pages,
    totalChars,
    totalRows,
    totalCells,
    multiCellRows,
    maxColumns,
  };
}

/** Build the .xlsx Blob from extracted rows (one sheet per page). */
export async function buildExcelWorkbook(extracted: ExtractedPdfRows): Promise<Blob> {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();
  for (const page of extracted.pages) {
    const aoa = page.rows.map((row) => row.map(cellValue));
    const ws = XLSX.utils.aoa_to_sheet(aoa.length > 0 ? aoa : [['']]);
    // Column widths from the longest cell in each column (capped).
    const widths: number[] = [];
    for (const row of page.rows) {
      row.forEach((cell, i) => {
        widths[i] = Math.min(48, Math.max(widths[i] ?? 10, cell.length + 2));
      });
    }
    ws['!cols'] = widths.map((wch) => ({ wch }));
    XLSX.utils.book_append_sheet(wb, ws, `Page ${page.pageNumber}`);
  }
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  return new Blob([out], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

/**
 * Full pipeline: extract rows, refuse scanned/image PDFs instead of
 * delivering an empty workbook, then build the .xlsx.
 */
export async function convertPdfToExcel(
  pdf: Blob,
  options?: {
    maxPages?: number;
    onProgress?: (done: number, total: number) => void;
    standardFontDataUrl?: string;
  },
): Promise<ConvertedExcel> {
  const extracted = await extractPdfRows(pdf, options);
  if (extracted.totalChars < PDF_TO_EXCEL_MIN_TEXT_CHARS) {
    throw new Error(
      'This PDF has no readable text — it looks like a scanned or image PDF. Tables cannot be extracted from pictures of pages.',
    );
  }
  const blob = await buildExcelWorkbook(extracted);
  return {
    blob,
    fileName: xlsxFileName(baseNameOf((pdf as File).name ?? 'document')),
    pageCount: extracted.pageCount,
    totalRows: extracted.totalRows,
    totalCells: extracted.totalCells,
    multiCellRows: extracted.multiCellRows,
    maxColumns: extracted.maxColumns,
  };
}
