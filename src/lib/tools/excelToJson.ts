// Eduvelto — Excel to JSON logic (Data batch, 6 Dec 2026, PrintxPDF
// replication). Pure logic: the page reads the workbook with the
// already-installed xlsx package (dynamic import) and hands each
// sheet over as an array of arrays; this module turns rows into JSON.
// Numbers stay numbers, dates become ISO text, formulas give the
// last calculated value Excel saved, merged cells read as the
// top-left value with the rest empty.

export interface ExcelSheetInput {
  name: string;
  /** Rows from XLSX.utils.sheet_to_json(ws, { header: 1, raw: true }). */
  rows: unknown[][];
}

export type ExcelSheetChoice = 'first' | 'all';

export interface ExcelToJsonOptions {
  sheet?: ExcelSheetChoice;
  hasHeader?: boolean;
  emptyAsNull?: boolean;
}

function cellValue(value: unknown): unknown {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString();
  return value;
}

function sheetToJson(sheet: ExcelSheetInput, opts: { hasHeader: boolean; emptyAsNull: boolean }): unknown {
  const rows = sheet.rows;
  if (rows.length === 0) return [];
  if (!opts.hasHeader) {
    return rows.map((row) =>
      row.map((cell) => {
        if (cell === undefined || cell === '') return opts.emptyAsNull ? null : '';
        return cellValue(cell);
      }),
    );
  }
  // Duplicate headers get a suffix so no column silently overwrites
  // another; rows wider than the header extend it with Column N.
  const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
  const seenHeaders = new Map<string, number>();
  const headers = Array.from({ length: width }, (_, i) => {
    const cell = rows[0][i];
    const text = cell === undefined || cell === null ? '' : String(cell);
    const base = text === '' ? `Column ${i + 1}` : text;
    const count = seenHeaders.get(base) ?? 0;
    seenHeaders.set(base, count + 1);
    return count === 0 ? base : `${base} (${count + 1})`;
  });
  const out: Array<Record<string, unknown>> = [];
  for (const row of rows.slice(1)) {
    const obj: Record<string, unknown> = Object.create(null);
    for (let i = 0; i < headers.length; i += 1) {
      const cell = row[i];
      if (cell === undefined || cell === '') {
        obj[headers[i]] = opts.emptyAsNull ? null : '';
      } else {
        obj[headers[i]] = cellValue(cell);
      }
    }
    out.push(obj);
  }
  return out;
}

/** Convert parsed workbook sheets to JSON (one sheet, or all keyed by name). */
export function excelSheetsToJson(sheets: ExcelSheetInput[], opts: ExcelToJsonOptions = {}): unknown {
  if (sheets.length === 0) throw new Error('No sheets found in this workbook.');
  const hasHeader = opts.hasHeader ?? true;
  const emptyAsNull = opts.emptyAsNull ?? true;
  if (opts.sheet === 'all') {
    const out: Record<string, unknown> = Object.create(null);
    for (const sheet of sheets) out[sheet.name] = sheetToJson(sheet, { hasHeader, emptyAsNull });
    return out;
  }
  return sheetToJson(sheets[0], { hasHeader, emptyAsNull });
}
