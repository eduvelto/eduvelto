// Eduvelto — shared CSV engine (Data batch, 6 Dec 2026, PrintxPDF
// replication). Pure logic, no browser APIs: delimiter detection,
// RFC-4180-style parsing (quoted fields, embedded newlines, doubled
// quotes), serialisation, column-type inference and column summaries.
// Used by csv-viewer, csv-remove-duplicates, csv-column-extractor,
// csv-to-sql, csv-to-markdown-table and csv-to-pdf.

import { normalizeBanglaDigits } from './banglaDigits';

export interface CsvTable {
  headers: string[];
  rows: string[][];
  delimiter: string;
  hasHeader: boolean;
  /** Rows (header included) whose field count differs from the widest row. */
  raggedRows: number;
}

export type ColumnKind = 'integer' | 'number' | 'date' | 'boolean' | 'text';

export interface ColumnSummary {
  name: string;
  index: number;
  kind: ColumnKind;
  filled: number;
  empty: number;
  distinct: number;
}

export interface CsvOverview {
  rows: number;
  columns: number;
  emptyCells: number;
  duplicateRows: number;
  raggedRows: number;
}

const DELIMITER_CANDIDATES = [',', ';', '\t', '|'];

function countOutsideQuotes(line: string, delimiter: string): number {
  let count = 0;
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      count += 1;
    }
  }
  return count;
}

/** Pick the delimiter that appears most consistently across the first lines. */
export function detectDelimiter(text: string): string {
  const lines = text.split(/\r\n|\n|\r/).filter((l) => l.trim() !== '').slice(0, 5);
  if (lines.length === 0) return ',';
  let best = ',';
  let bestScore = -1;
  for (const d of DELIMITER_CANDIDATES) {
    let score = 0;
    let consistent = true;
    let prev = -1;
    for (const line of lines) {
      const n = countOutsideQuotes(line, d);
      if (prev >= 0 && n !== prev) consistent = false;
      prev = n;
      score += n;
    }
    if (consistent && score > 0) score += 10;
    if (score > bestScore) {
      bestScore = score;
      best = d;
    }
  }
  return best;
}

export function parseCsv(
  rawText: string,
  opts: { delimiter?: string; hasHeader?: boolean } = {},
): CsvTable {
  // Excel writes a UTF-8 BOM — it must not pollute the first header.
  const text = rawText.replace(/^\uFEFF/, '');
  const delimiter = opts.delimiter ?? detectDelimiter(text);
  const hasHeader = opts.hasHeader ?? true;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let fieldStarted = false;
  let quoteStartLine = 1;
  let lineNo = 1;
  const pushField = (): void => {
    row.push(field);
    field = '';
    fieldStarted = false;
  };
  const pushRow = (): void => {
    pushField();
    rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        if (ch === '\n') lineNo += 1;
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      if (field === '' && !fieldStarted) {
        inQuotes = true;
        quoteStartLine = lineNo;
        fieldStarted = true;
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === delimiter) {
      pushField();
      continue;
    }
    if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1;
      lineNo += 1;
      pushRow();
      continue;
    }
    if (ch === '\n') {
      lineNo += 1;
      pushRow();
      continue;
    }
    field += ch;
    fieldStarted = true;
  }
  if (inQuotes) {
    throw new Error(`A quoted field starting on line ${quoteStartLine} is never closed — check for a missing closing quote (").`);
  }
  if (field !== '' || fieldStarted || row.length > 0) pushRow();
  // Drop a single trailing empty row produced by a final newline.
  while (rows.length > 0 && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === '') {
    rows.pop();
  }
  const width = rows.reduce((max, r) => Math.max(max, r.length), 0);
  const raggedRows = rows.filter((r) => r.length !== width).length;
  const padded = rows.map((r) => {
    const out = r.slice();
    while (out.length < width) out.push('');
    return out;
  });
  const headers = hasHeader && padded.length > 0 ? padded[0] : [];
  const dataRows = hasHeader ? padded.slice(1) : padded;
  return { headers, rows: dataRows, delimiter, hasHeader, raggedRows };
}

function escapeCsvField(value: string, delimiter: string): string {
  // Spreadsheet formula injection: a cell starting = + - @ can run as
  // a formula when the download is opened in Excel/Sheets. Prefix an
  // apostrophe (the spreadsheet "treat as text" marker), except for
  // plain negative numbers, which are data.
  const guarded =
    /^[\s]*[=+\-@|%]/.test(value) && !/^-\d+(\.\d+)?$/.test(value.trim()) ? `'${value}` : value;
  if (guarded.includes('"') || guarded.includes(delimiter) || guarded.includes('\n') || guarded.includes('\r')) {
    return `"${guarded.replace(/"/g, '""')}"`;
  }
  return guarded;
}

export function serializeCsv(headers: string[], rows: string[][], delimiter = ','): string {
  const lines: string[] = [];
  if (headers.length > 0) lines.push(headers.map((h) => escapeCsvField(h, delimiter)).join(delimiter));
  for (const row of rows) lines.push(row.map((c) => escapeCsvField(c, delimiter)).join(delimiter));
  return lines.join('\r\n');
}

function isValidDate(value: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getFullYear() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]);
}

/** A column earns a type only when every filled cell fits it (source rule). */
export function inferColumnType(values: string[]): ColumnKind {
  // Bangla digits (২৫) are numbers too — normalise before typing,
  // the same way csv-to-markdown-table already aligns them.
  const filled = values.map((v) => normalizeBanglaDigits(v.trim())).filter((v) => v !== '');
  if (filled.length === 0) return 'text';
  // Leading-zero values (01712345678, 007) are codes/phone numbers,
  // not integers — typing them as numbers would drop the zero.
  if (filled.every((v) => /^-?(0|[1-9]\d*)$/.test(v))) return 'integer';
  if (filled.every((v) => /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(v))) return 'number';
  if (filled.every((v) => /^(true|false)$/i.test(v))) return 'boolean';
  if (filled.every((v) => isValidDate(v))) return 'date';
  return 'text';
}

export function summarizeColumns(table: CsvTable): ColumnSummary[] {
  const width = Math.max(table.headers.length, ...table.rows.map((r) => r.length), 0);
  const out: ColumnSummary[] = [];
  for (let i = 0; i < width; i += 1) {
    const values = table.rows.map((r) => r[i] ?? '');
    const filledValues = values.filter((v) => v.trim() !== '');
    out.push({
      name: table.headers[i] ?? `Column ${i + 1}`,
      index: i,
      kind: inferColumnType(values),
      filled: filledValues.length,
      empty: values.length - filledValues.length,
      distinct: new Set(filledValues).size,
    });
  }
  return out;
}

export function csvOverview(table: CsvTable): CsvOverview {
  const width = Math.max(table.headers.length, ...table.rows.map((r) => r.length), 0);
  let emptyCells = 0;
  const seen = new Set<string>();
  let duplicateRows = 0;
  for (const row of table.rows) {
    for (const cell of row) if (cell.trim() === '') emptyCells += 1;
    const key = JSON.stringify(row);
    if (seen.has(key)) duplicateRows += 1;
    else seen.add(key);
  }
  return { rows: table.rows.length, columns: width, emptyCells, duplicateRows, raggedRows: table.raggedRows };
}
