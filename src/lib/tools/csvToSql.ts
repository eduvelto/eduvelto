// Eduvelto — CSV to SQL logic (Data batch, 6 Dec 2026, PrintxPDF
// replication). Pure logic on the shared csvData engine: a CREATE
// TABLE with column types worked out from the data, and INSERT
// statements with quotes escaped safely. Dialects: PostgreSQL,
// SQLite, MySQL and SQL Server. No primary key is added — add one
// to the CREATE TABLE if the table needs it.

import { inferColumnType, parseCsv, type CsvTable } from './csvData';
import { normalizeBanglaDigits } from './banglaDigits';

export type SqlDialect = 'postgres' | 'sqlite' | 'mysql' | 'sqlserver';

export interface CsvToSqlOptions {
  tableName?: string;
  dialect?: SqlDialect;
  rowsPerInsert?: number;
  includeCreateTable?: boolean;
}

export interface CsvToSqlResult {
  sql: string;
  columnTypes: Array<{ name: string; type: string }>;
}

function quoteIdentifier(name: string, dialect: SqlDialect): string {
  if (dialect === 'mysql') return `\`${name.replace(/`/g, '``')}\``;
  if (dialect === 'sqlserver') return `[${name.replace(/]/g, ']]')}]`;
  return `"${name.replace(/"/g, '""')}"`;
}

function sqlType(kind: string, values: string[], dialect: SqlDialect): string {
  const filled = values.map((v) => normalizeBanglaDigits(v.trim())).filter((v) => v !== '');
  if (kind === 'integer') {
    const big = filled.some((v) => {
      const n = Number(v);
      return !Number.isSafeInteger(n) || Math.abs(n) > 2147483647;
    });
    if (dialect === 'mysql') return big ? 'BIGINT' : 'INT';
    return big ? 'BIGINT' : 'INTEGER';
  }
  if (kind === 'number') {
    // Exponent values (1e5) do not fit a DECIMAL sized from the text.
    if (filled.some((v) => /[eE]/.test(v))) {
      if (dialect === 'postgres') return 'DOUBLE PRECISION';
      if (dialect === 'mysql') return 'DOUBLE';
      if (dialect === 'sqlserver') return 'FLOAT';
      return 'REAL';
    }
    let precision = 0;
    let scale = 0;
    for (const v of filled) {
      const [intPart, fracPart = ''] = v.replace(/^-/, '').split('.');
      precision = Math.max(precision, intPart.length + fracPart.length);
      scale = Math.max(scale, fracPart.length);
    }
    // DECIMAL precision ceilings: SQL Server 38, MySQL 65, Postgres 1000.
    const cap = dialect === 'sqlserver' ? 38 : dialect === 'mysql' ? 65 : 1000;
    if (precision > cap) return 'TEXT';
    return `DECIMAL(${Math.max(precision, 1)},${scale})`;
  }
  if (kind === 'boolean') return dialect === 'sqlserver' ? 'BIT' : 'BOOLEAN';
  if (kind === 'date') return 'DATE';
  const maxLen = Math.max(...filled.map((v) => v.length), 0);
  if (dialect === 'postgres' || dialect === 'sqlite') return 'TEXT';
  return maxLen <= 255 ? `VARCHAR(${Math.max(maxLen, 1)})` : 'TEXT';
}

function escapeText(value: string, dialect: SqlDialect): string {
  if (dialect === 'mysql') return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  return value.replace(/'/g, "''");
}

function sqlLiteral(value: string, kind: string, dialect: SqlDialect): string {
  if (value.trim() === '') return 'NULL';
  if (kind === 'integer' || kind === 'number') {
    // Bangla-digit numbers (২৫) are emitted as plain SQL numbers (25).
    const normalized = normalizeBanglaDigits(value.trim());
    const n = Number(normalized);
    return Number.isNaN(n) ? `'${escapeText(value.trim(), dialect)}'` : normalized;
  }
  if (kind === 'boolean') {
    const lower = value.trim().toLowerCase();
    if (dialect === 'sqlserver') return lower === 'true' ? '1' : '0';
    return lower === 'true' ? 'TRUE' : 'FALSE';
  }
  return `'${escapeText(value, dialect)}'`;
}

export function csvToSql(text: string, opts: CsvToSqlOptions = {}): CsvToSqlResult {
  if (text.trim() === '') throw new Error('Empty input — paste some CSV first.');
  const table: CsvTable = parseCsv(text, { hasHeader: true });
  if (table.headers.length === 0) throw new Error('The first row must be the column names.');
  // Duplicate or empty headers would make invalid SQL — make each
  // column name unique and non-empty, keeping the data.
  const usedNames = new Set<string>();
  table.headers = table.headers.map((name, i) => {
    const base = name.trim() === '' ? `column_${i + 1}` : name;
    // Suffix until unused: "a", "a", "a_2" must not emit a duplicate column.
    let unique = base;
    let n = 2;
    while (usedNames.has(unique)) {
      unique = `${base}_${n}`;
      n += 1;
    }
    usedNames.add(unique);
    return unique;
  });
  const tableName = (opts.tableName ?? 'table_name').trim() === '' ? 'table_name' : (opts.tableName ?? 'table_name').trim();
  const dialect = opts.dialect ?? 'postgres';
  const rowsPerInsert = Math.max(1, Math.min(opts.rowsPerInsert ?? 100, dialect === 'sqlserver' ? 1000 : 10000));
  const includeCreateTable = opts.includeCreateTable ?? true;
  const qName = quoteIdentifier(tableName, dialect);
  const columnTypes = table.headers.map((name, i) => {
    const values = table.rows.map((r) => r[i] ?? '');
    return { name, type: sqlType(inferColumnType(values), values, dialect) };
  });
  const lines: string[] = [];
  if (includeCreateTable) {
    lines.push(`CREATE TABLE ${qName} (`);
    lines.push(
      columnTypes
        .map((c, i) => `  ${quoteIdentifier(c.name, dialect)} ${c.type}${i < columnTypes.length - 1 ? ',' : ''}`)
        .join('\n'),
    );
    lines.push(');');
    lines.push('');
  }
  const columnKinds = table.headers.map((_, i) => inferColumnType(table.rows.map((r) => r[i] ?? '')));
  for (let start = 0; start < table.rows.length; start += rowsPerInsert) {
    const chunk = table.rows.slice(start, start + rowsPerInsert);
    lines.push(
      `INSERT INTO ${qName} (${table.headers.map((h) => quoteIdentifier(h, dialect)).join(', ')}) VALUES`,
    );
    lines.push(
      chunk
        .map(
          (row, ri) =>
            `  (${row.map((cell, i) => sqlLiteral(cell, columnKinds[i], dialect)).join(', ')})${ri < chunk.length - 1 ? ',' : ';'}`,
        )
        .join('\n'),
    );
    lines.push('');
  }
  return { sql: lines.join('\n').trimEnd(), columnTypes };
}
