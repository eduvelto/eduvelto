// Eduvelto — CSV Column Extractor logic (Data batch, 6 Dec 2026,
// PrintxPDF replication). Pure logic on the shared csvData engine:
// keep only the columns listed, in the order listed. Refer to
// columns by header name or by number (1 is the first column).
// Names are matched first, so a column headed 2024 is found by its
// name before the number is read as a position. A column listed
// twice appears twice.

import { parseCsv, serializeCsv, type CsvTable } from './csvData';
import { normalizeBanglaDigits } from './banglaDigits';

/**
 * Split the column spec on commas, honouring double-quoted names so a
 * header that itself contains a comma can be named: "Last, First", age.
 * A quoted name is matched by name only, never read as a position.
 */
function parseSpec(spec: string): Array<{ name: string; quoted: boolean }> {
  const out: Array<{ name: string; quoted: boolean }> = [];
  let i = 0;
  while (i < spec.length) {
    while (i < spec.length && (spec[i] === ' ' || spec[i] === '\t' || spec[i] === ',')) i += 1;
    if (i >= spec.length) break;
    if (spec[i] === '"') {
      i += 1;
      let name = '';
      while (i < spec.length) {
        if (spec[i] === '"') {
          if (spec[i + 1] === '"') { name += '"'; i += 2; continue; }
          i += 1;
          break;
        }
        name += spec[i];
        i += 1;
      }
      if (name.trim() !== '') out.push({ name: name.trim(), quoted: true });
      while (i < spec.length && spec[i] !== ',') i += 1;
    } else {
      let name = '';
      while (i < spec.length && spec[i] !== ',') { name += spec[i]; i += 1; }
      if (name.trim() !== '') out.push({ name: name.trim(), quoted: false });
    }
  }
  return out;
}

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
  const names = parseSpec(spec);
  if (names.length === 0) throw new Error('List the columns to keep, separated by commas.');
  const indexes: number[] = [];
  const picked: string[] = [];
  for (const { name, quoted } of names) {
    let idx = -1;
    if (hasHeader) {
      const exact = table.headers.findIndex((h) => h === name);
      const ci = table.headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());
      if (exact >= 0) idx = exact;
      else if (ci >= 0) idx = ci;
    }
    if (idx < 0 && !quoted) {
      // Column numbers may be typed in Bangla digits (২ = column 2).
      const n = Number(normalizeBanglaDigits(name));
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
