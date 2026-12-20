// Eduvelto — CSV Remove Duplicates logic (Data batch, 6 Dec 2026,
// PrintxPDF replication). Pure logic on the shared csvData engine:
// delete repeated rows, keeping the first of each. Compare whole
// rows, or one column such as email; optionally ignore letter case
// and stray spaces. Ignoring case/spaces affects only the
// comparison — kept rows are written exactly as they were. Rows
// whose compared column is blank are never duplicates of each other.

import { parseCsv, serializeCsv, type CsvTable } from './csvData';
import { normalizeBanglaDigits } from './banglaDigits';

export interface RemoveDuplicatesOptions {
  hasHeader?: boolean;
  /** 'row' compares whole rows; 'column' compares one column. */
  mode?: 'row' | 'column';
  /** Column name or 1-based number (only for mode 'column'). */
  column?: string;
  ignoreCase?: boolean;
  ignoreSpaces?: boolean;
}

export interface RemoveDuplicatesResult {
  table: CsvTable;
  kept: number;
  removed: number;
  csv: string;
}

function normalize(value: string, opts: { ignoreCase: boolean; ignoreSpaces: boolean }): string {
  let v = value;
  // Collapse every run of whitespace (spaces, tabs, NBSP) to one space,
  // so "Ana  Rahman" and "Ana\u00a0Rahman" compare equal.
  if (opts.ignoreSpaces) v = v.replace(/\s+/g, ' ').trim();
  if (opts.ignoreCase) v = v.toLowerCase();
  return v;
}

export function removeDuplicateCsvRows(text: string, opts: RemoveDuplicatesOptions = {}): RemoveDuplicatesResult {
  if (text.trim() === '') throw new Error('Empty input — paste some CSV first.');
  const hasHeader = opts.hasHeader ?? true;
  const table = parseCsv(text, { hasHeader });
  const ignoreCase = opts.ignoreCase ?? false;
  const ignoreSpaces = opts.ignoreSpaces ?? false;
  // Empty column box means whole rows (the UI note promises this).
  const mode = opts.mode === 'column' && (opts.column ?? '').trim() !== '' ? 'column' : 'row';
  let columnIndex = -1;
  if (mode === 'column') {
    const spec = (opts.column ?? '').trim();
    if (hasHeader) {
      const exact = table.headers.findIndex((h) => h === spec);
      const ci = table.headers.findIndex((h) => h.toLowerCase() === spec.toLowerCase());
      if (exact >= 0) columnIndex = exact;
      else if (ci >= 0) columnIndex = ci;
    }
    if (columnIndex < 0) {
      const n = Number(normalizeBanglaDigits(spec));
      if (Number.isInteger(n) && n >= 1 && n <= Math.max(table.headers.length, ...table.rows.map((r) => r.length), 0)) {
        columnIndex = n - 1;
      } else {
        throw new Error(`No column named "${spec}" — check the header names or use a column number.`);
      }
    }
  }
  const rowKey = (row: string[]): string => {
    const cells = row.map((c) => normalize(c, { ignoreCase, ignoreSpaces }));
    // A trailing empty cell ("Ana,a@x.com,") is the same row as without it.
    while (cells.length > 0 && cells[cells.length - 1] === '') cells.pop();
    return JSON.stringify(cells);
  };
  const seen = new Set<string>();
  // A header line repeated inside the data (merged CSVs) is a duplicate
  // of the header itself in whole-row mode.
  if (hasHeader && mode !== 'column' && table.headers.length > 0) {
    seen.add(rowKey(table.headers));
  }
  const keptRows: string[][] = [];
  for (const row of table.rows) {
    if (mode === 'column') {
      const key = normalize(row[columnIndex] ?? '', { ignoreCase, ignoreSpaces });
      // Rows with a blank compared value are never duplicates of each
      // other — collapsing every blank-email row into one loses data.
      if (key !== '') {
        if (seen.has(key)) continue;
        seen.add(key);
      }
      keptRows.push(row);
      continue;
    }
    const key = rowKey(row);
    if (seen.has(key)) continue;
    seen.add(key);
    keptRows.push(row);
  }
  const outTable: CsvTable = { headers: table.headers, rows: keptRows, delimiter: table.delimiter, hasHeader, raggedRows: table.raggedRows };
  return {
    table: outTable,
    kept: keptRows.length,
    removed: table.rows.length - keptRows.length,
    csv: serializeCsv(outTable.headers, keptRows, table.delimiter),
  };
}
