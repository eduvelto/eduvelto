// Eduvelto — CSV to PDF logic (Data batch, 6 Dec 2026, PrintxPDF
// replication). Pure logic apart from the already-installed jsPDF
// package (dynamic import, same pattern as textPdf.ts): a CSV table
// becomes a PDF that is easier to send, print or archive. Pages are
// A4; a wide table is shrunk to fit the page width. Text is drawn
// as real text, so it stays selectable and searchable. Cell values
// only — fill colours, fonts, charts and pictures are not carried
// over; for a styled export use a spreadsheet app's own PDF export.
//
// BANGLA (17 Dec 2026, runtime-audit fix): jsPDF's built-in fonts
// have no Bangla glyphs and jsPDF cannot shape Indic scripts even
// with an embedded font (the repo's Bangla fonts are woff2 webfont
// subsets, not embeddable TTFs, and shaping would still break
// conjuncts). So — the same approach as textPdf.ts / markdownToPdf.ts
// — any cell or title containing non-Latin-1 text (Bangla, Arabic,
// emoji, …) is drawn on an offscreen canvas, where the browser
// shapes it correctly with the site's Bangla webfonts, and embedded
// as a PNG image. It looks right but is not selectable/searchable;
// the UI says so before download and offers CSV-to-Excel instead.
// Latin-only tables never touch the canvas.

import { parseCsv, type CsvTable } from './csvData';
import { ensureBanglaFont, hasNonLatin1, renderLineImage } from './textPdf';

/** True when any header/cell (or the title) has non-Latin-1 text
 *  such as Bangla — those cells are canvas-drawn images in the PDF,
 *  not selectable text. Pure; the UI uses it for its warning. */
export function csvTableHasNonLatin1(table: CsvTable, title?: string): boolean {
  if (title && hasNonLatin1(title)) return true;
  return (
    table.headers.some((h) => hasNonLatin1(h)) ||
    table.rows.some((row) => row.some((cell) => hasNonLatin1(cell)))
  );
}

/** Same check on raw CSV text (title included), for the UI warning
 *  before the PDF is built. Pure. */
export function csvTextHasNonLatin1(text: string, title?: string): boolean {
  return hasNonLatin1(text) || (title ? hasNonLatin1(title) : false);
}

export interface CsvToPdfOptions {
  orientation?: 'portrait' | 'landscape';
  fontSize?: number;
  title?: string;
}

function truncate(text: string, maxChars: number): string {
  // Slice by code point so emoji / surrogate pairs are never split.
  const chars = Array.from(text);
  return chars.length > maxChars ? `${chars.slice(0, Math.max(maxChars - 1, 0)).join('')}…` : text;
}

/** Build the PDF bytes for a parsed CSV table. */
export async function csvTableToPdfBytes(table: CsvTable, opts: CsvToPdfOptions = {}): Promise<Uint8Array> {
  const orientation = opts.orientation ?? 'portrait';
  if (orientation !== 'portrait' && orientation !== 'landscape') {
    throw new Error('orientation must be "portrait" or "landscape"');
  }
  const fontSize = opts.fontSize ?? 10;
  if (!Number.isFinite(fontSize) || fontSize < 6 || fontSize > 24) {
    throw new Error('fontSize must be a number between 6 and 24');
  }
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation, unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 36;
  const usableWidth = pageWidth - margin * 2;
  const width = Math.max(table.headers.length, ...table.rows.map((r) => r.length), 0);
  if (width === 0) throw new Error('No data found.');
  // Rows may be wider than the header row — pad the header so every
  // column has a label instead of crashing on a missing cell.
  const headers = Array.from({ length: width }, (_, i) => table.headers[i] ?? `Column ${i + 1}`);
  const allRows = table.rows.map((r) => Array.from({ length: width }, (_, i) => r[i] ?? ''));
  // Column widths share the page by longest cell, capped so no column
  // takes more than a third of the width.
  const colWeights = headers.map((_, i) => {
    const longest = Math.max(headers[i].length, ...allRows.map((r) => r[i].length), 3);
    return Math.min(longest, 40);
  });
  const weightSum = colWeights.reduce((a, b) => a + b, 0);
  const colWidths = colWeights.map((w) => (w / weightSum) * usableWidth);
  const hasImageText = csvTableHasNonLatin1(table, opts.title);
  if (hasImageText) await ensureBanglaFont();
  // Canvas-drawn lines are 1.5x the font size tall — give rows room.
  const rowHeight = hasImageText ? fontSize * 1.5 + 6 : fontSize + 8;
  const headerHeight = hasImageText ? fontSize * 1.5 + 8 : fontSize + 10;

  // Draw one cell: Latin-1 as real (selectable) text; anything else
  // as a canvas image scaled to fit the column, so Bangla renders
  // shaped correctly instead of garbling.
  const drawCell = (
    text: string,
    x: number,
    baselineY: number,
    colWidth: number,
    color: string,
  ): void => {
    const maxChars = Math.max(Math.floor(colWidth / (fontSize * 0.6)), 3);
    const shown = truncate(text, maxChars);
    if (!hasNonLatin1(shown)) {
      doc.text(shown, x + 4, baselineY);
      return;
    }
    const img = renderLineImage(shown, fontSize, color);
    const scale = Math.min(1, (colWidth - 8) / img.widthPt, (rowHeight - 4) / img.heightPt);
    const w = img.widthPt * scale;
    const h = img.heightPt * scale;
    doc.addImage(img.dataUrl, 'PNG', x + 4, baselineY - h + fontSize * 0.35, w, h);
  };
  let y = margin;
  if (opts.title) {
    doc.setFontSize(14);
    doc.setTextColor(10, 61, 44);
    if (hasNonLatin1(opts.title)) {
      const img = renderLineImage(opts.title, 14, '#0a3d2c');
      const scale = Math.min(1, usableWidth / img.widthPt);
      doc.addImage(img.dataUrl, 'PNG', margin, y, img.widthPt * scale, img.heightPt * scale);
      y += img.heightPt * scale + 8;
    } else {
      doc.text(opts.title, margin, y + 10);
      y += 26;
    }
  }
  const drawHeader = (): void => {
    doc.setFillColor(10, 61, 44);
    doc.rect(margin, y, usableWidth, headerHeight, 'F');
    doc.setFontSize(fontSize);
    doc.setTextColor(255, 255, 255);
    let x = margin;
    headers.forEach((h, i) => {
      drawCell(h, x, y + headerHeight - 6, colWidths[i], '#ffffff');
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
      drawCell(cell.replace(/\s+/g, ' '), x, y + rowHeight - 6, colWidths[i], '#1e1e1e');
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
