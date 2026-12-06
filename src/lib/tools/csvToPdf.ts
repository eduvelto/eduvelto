// Eduvelto — CSV to PDF logic (Data batch, 6 Dec 2026, PrintxPDF
// replication). Pure logic apart from the already-installed jsPDF
// package (dynamic import, same pattern as textPdf.ts): a CSV table
// becomes a PDF that is easier to send, print or archive. Pages are
// A4; a wide table is shrunk to fit the page width. Text is drawn
// as real text, so it stays selectable and searchable. Cell values
// only — fill colours, fonts, charts and pictures are not carried
// over; for a styled export use a spreadsheet app's own PDF export.

import { parseCsv, type CsvTable } from './csvData';

export interface CsvToPdfOptions {
  orientation?: 'portrait' | 'landscape';
  fontSize?: number;
  title?: string;
}

function truncate(text: string, maxChars: number): string {
  return text.length > maxChars ? `${text.slice(0, Math.max(maxChars - 1, 0))}…` : text;
}

/** Build the PDF bytes for a parsed CSV table. */
export async function csvTableToPdfBytes(table: CsvTable, opts: CsvToPdfOptions = {}): Promise<Uint8Array> {
  const { jsPDF } = await import('jspdf');
  const orientation = opts.orientation ?? 'portrait';
  const fontSize = opts.fontSize ?? 10;
  const doc = new jsPDF({ orientation, unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 36;
  const usableWidth = pageWidth - margin * 2;
  const width = Math.max(table.headers.length, ...table.rows.map((r) => r.length), 0);
  if (width === 0) throw new Error('No data found.');
  const headers = table.headers.length > 0 ? table.headers : Array.from({ length: width }, (_, i) => `Column ${i + 1}`);
  const allRows = table.rows.map((r) => Array.from({ length: width }, (_, i) => r[i] ?? ''));
  // Column widths share the page by longest cell, capped so no column
  // takes more than a third of the width.
  const colWeights = headers.map((_, i) => {
    const longest = Math.max(headers[i].length, ...allRows.map((r) => r[i].length), 3);
    return Math.min(longest, 40);
  });
  const weightSum = colWeights.reduce((a, b) => a + b, 0);
  const colWidths = colWeights.map((w) => (w / weightSum) * usableWidth);
  const rowHeight = fontSize + 8;
  const headerHeight = fontSize + 10;
  let y = margin;
  if (opts.title) {
    doc.setFontSize(14);
    doc.setTextColor(10, 61, 44);
    doc.text(opts.title, margin, y + 10);
    y += 26;
  }
  const drawHeader = (): void => {
    doc.setFillColor(10, 61, 44);
    doc.rect(margin, y, usableWidth, headerHeight, 'F');
    doc.setFontSize(fontSize);
    doc.setTextColor(255, 255, 255);
    let x = margin;
    headers.forEach((h, i) => {
      const maxChars = Math.max(Math.floor(colWidths[i] / (fontSize * 0.6)), 3);
      doc.text(truncate(h, maxChars), x + 4, y + headerHeight - 6);
      x += colWidths[i];
    });
    y += headerHeight;
  };
  const drawRow = (row: string[], shade: boolean): void => {
    if (shade) {
      doc.setFillColor(244, 241, 233);
      doc.rect(margin, y, usableWidth, rowHeight, 'F');
    }
    doc.setFontSize(fontSize);
    doc.setTextColor(30, 30, 30);
    let x = margin;
    row.forEach((cell, i) => {
      const maxChars = Math.max(Math.floor(colWidths[i] / (fontSize * 0.6)), 3);
      doc.text(truncate(cell.replace(/\s+/g, ' '), maxChars), x + 4, y + rowHeight - 6);
      x += colWidths[i];
    });
    // Grid lines.
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    let gx = margin;
    for (let i = 0; i <= width; i += 1) {
      doc.line(gx, y, gx, y + rowHeight);
      gx += colWidths[i] ?? 0;
    }
    doc.line(margin, y + rowHeight, margin + usableWidth, y + rowHeight);
    y += rowHeight;
  };
  drawHeader();
  allRows.forEach((row, ri) => {
    if (y + rowHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
      drawHeader();
    }
    drawRow(row, ri % 2 === 1);
  });
  const out = doc.output('arraybuffer');
  return new Uint8Array(out);
}

/** Parse CSV text and build the PDF bytes for it. */
export async function csvTextToPdfBytes(text: string, opts: CsvToPdfOptions = {}): Promise<Uint8Array> {
  if (text.trim() === '') throw new Error('Empty input — paste some CSV first.');
  const table = parseCsv(text, { hasHeader: true });
  return csvTableToPdfBytes(table, opts);
}
