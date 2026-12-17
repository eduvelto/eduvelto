// Eduvelto — CSV to Markdown Table logic (Data batch, 6 Dec 2026,
// PrintxPDF replication). Pure logic on the shared csvData engine:
// CSV or tab-separated rows become a GitHub Flavored Markdown table.
// A | inside a cell is escaped, line breaks become <br>, columns
// are padded so the source stays readable, and numbers can be
// right-aligned automatically. Without a header the columns are
// titled Column 1, Column 2 and so on.

import { inferColumnType, parseCsv } from './csvData';

export type MarkdownAlignment = 'auto' | 'left' | 'center' | 'right';

export interface CsvToMarkdownOptions {
  hasHeader?: boolean;
  alignment?: MarkdownAlignment;
  pad?: boolean;
}

function escapeCell(value: string): string {
  // Escape HTML first so a cell cannot inject markup into the rendered
  // table; the <br> for real line breaks is added afterwards.
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\|/g, '\\|')
    .replace(/\r\n|\n|\r/g, '<br>');
}

export function csvToMarkdownTable(text: string, opts: CsvToMarkdownOptions = {}): string {
  if (text.trim() === '') throw new Error('Empty input — paste some CSV first.');
  const hasHeader = opts.hasHeader ?? true;
  const table = parseCsv(text, { hasHeader });
  const width = Math.max(table.headers.length, ...table.rows.map((r) => r.length), 0);
  if (width === 0) throw new Error('No data found.');
  // Rows wider than the header row still need a full-width header,
  // otherwise the table renders with mismatched column counts.
  const headers = Array.from({ length: width }, (_, i) => {
    const h = hasHeader ? (table.headers[i] ?? '') : '';
    return h === '' ? `Column ${i + 1}` : h;
  });
  const body = table.rows.map((row) => Array.from({ length: width }, (_, i) => row[i] ?? ''));
  const alignment = opts.alignment ?? 'auto';
  const aligns: Array<'left' | 'center' | 'right'> = headers.map((_, i) => {
    if (alignment === 'auto') {
      const kind = inferColumnType(body.map((r) => r[i].replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))));
      return kind === 'integer' || kind === 'number' ? 'right' : 'left';
    }
    return alignment;
  });
  const pad = opts.pad ?? true;
  const escapedHeaders = headers.map(escapeCell);
  const escapedBody = body.map((row) => row.map(escapeCell));
  const colWidths = headers.map((_, i) => {
    const cells = [escapedHeaders[i], ...escapedBody.map((r) => r[i])];
    return Math.max(3, ...cells.map((c) => c.length));
  });
  const renderRow = (cells: string[]): string => {
    const parts = cells.map((c, i) => {
      const w = pad ? colWidths[i] : c.length;
      if (aligns[i] === 'right') return c.padStart(w);
      if (aligns[i] === 'center') {
        const left = Math.floor((w - c.length) / 2);
        return ' '.repeat(left) + c + ' '.repeat(w - c.length - left);
      }
      return c.padEnd(w);
    });
    return `| ${parts.join(' | ')} |`;
  };
  const separator = `| ${aligns
    .map((a, i) => {
      const w = pad ? colWidths[i] : 3;
      if (a === 'right') return `${'-'.repeat(Math.max(w - 1, 2))}:`;
      if (a === 'center') return `:${'-'.repeat(Math.max(w - 2, 1))}:`;
      return `${'-'.repeat(w)}`;
    })
    .join(' | ')} |`;
  return [renderRow(escapedHeaders), separator, ...escapedBody.map(renderRow)].join('\n');
}
