// Eduvelto — CSV Column Extractor logic (Data batch, 6 Dec 2026,
// PrintxPDF replication). Pure logic on the shared csvData engine:
// keep only the columns listed, in the order listed. Refer to
// columns by header name or by number (1 is the first column).
// Names are matched first, so a column headed 2024 is found by its
// name before the number is read as a position. A column listed
// twice appears twice.

import { parseCsv, serializeCsv, type CsvTable } from './csvData';

export interface ExtractColumnsResult {
  table: CsvTable;
  csv: string;
  picked: string[];
}

export function extractCsvColumns(text: string, spec: string, opts: { hasHeader?: boolean } = {}): ExtractColumnsResult {
  if (text.trim() === '') throw new Error('Empty input — paste some CSV first.');
  const hasHeader = opts.hasHeader ?? true;
  const table = parseCsv(text, { hasHeader });
  const width = Math.max(table.headers.length, ...table.rows.map((r) => r.length), 0);
  const names = spec.split(',').map((s) => s.trim()).filter((s) => s !== '');
  if (names.length === 0) throw new Error('List the columns to keep, separated by commas.');
  const indexes: number[] = [];
  const picked: string[] = [];
  for (const name of names) {
    let idx = -1;
    if (hasHeader) {
      const exact = table.headers.findIndex((h) => h === name);
      const ci = table.headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());
      if (exact >= 0) idx = exact;
      else if (ci >= 0) idx = ci;
    }
    if (idx < 0) {
      const n = Number(name);
      if (Number.isInteger(n) && n >= 1 && n <= width) idx = n - 1;
    }
    if (idx < 0) {
      const list = Array.from({ length: width }, (_, i) => `${i + 1}. ${table.headers[i] ?? `Column ${i + 1}`}`).join(', ');
      throw new Error(`No column named "${name}". Columns: ${list}.`);
    }
    indexes.push(idx);
    picked.push(table.headers[idx] ?? `Column ${idx + 1}`);
  }
  const headers = hasHeader ? indexes.map((i) => table.headers[i] ?? '') : [];
  const rows = table.rows.map((row) => indexes.map((i) => row[i] ?? ''));
  const outTable: CsvTable = { headers, rows, delimiter: table.delimiter, hasHeader, raggedRows: table.raggedRows };
  return { table: outTable, csv: serializeCsv(headers, rows, table.delimiter), picked };
}
