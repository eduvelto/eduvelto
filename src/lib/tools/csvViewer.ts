// Eduvelto — CSV Viewer logic (Data batch, 6 Dec 2026, PrintxPDF
// replication). Pure logic on top of the shared csvData engine: parse,
// overview counts (rows, columns, empty cells, duplicates, ragged
// rows) and a per-column summary that guesses each column's type.
// The viewer shows the first 500 rows on screen; a download keeps
// them all (the page enforces the 500-row display cap).

import { csvOverview, parseCsv, serializeCsv, summarizeColumns, type ColumnSummary, type CsvOverview, type CsvTable } from './csvData';

// Display-only cap KEPT: rendering more table rows than this makes
// the page unusable; the full file is still parsed (no size cap).
export const CSV_VIEWER_DISPLAY_LIMIT = 500;

export interface CsvViewerResult {
  table: CsvTable;
  overview: CsvOverview;
  summaries: ColumnSummary[];
  displayRows: string[][];
}

export function viewCsv(text: string, opts: { hasHeader?: boolean } = {}): CsvViewerResult {
  if (text.trim() === '') throw new Error('Empty input — paste some CSV first.');
  const table = parseCsv(text, { hasHeader: opts.hasHeader ?? true });
  return {
    table,
    overview: csvOverview(table),
    summaries: summarizeColumns(table),
    displayRows: table.rows.slice(0, CSV_VIEWER_DISPLAY_LIMIT),
  };
}

/** The full table back to CSV (the download keeps every row). */
export function viewerTableToCsv(table: CsvTable): string {
  return serializeCsv(table.headers, table.rows, table.delimiter);
}
