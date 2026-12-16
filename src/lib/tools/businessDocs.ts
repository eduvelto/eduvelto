// Eduvelto — shared business-document engine (Business + Calc batch,
// 6 Dec 2026, PrintxPDF replication).
//
// The five document tools (quote, purchase order, packing slip,
// credit note, timesheet invoice) share one shape: a business, a
// customer/vendor, a list of lines, and totals drawn into an A4 PDF
// with jsPDF (already installed, dynamic import, same pattern as
// csvToPdf.ts). This file holds the shared parsing, money maths,
// PDF-safe text and the generic A4 drawer; each tool lib adds its
// own fields, totals and labels on top.
//
// The PDF uses jsPDF's standard Helvetica (WinAnsi). It draws
// English and Western European languages plus $, €, £ and ¥. The
// taka sign ৳ and the rupee sign ₹ are written as letters
// ("Tk." / "Rs."), and anything the font cannot draw is replaced
// with "?" and listed in the note under the download — the same
// limit the counterpart pages state. Pure functions apart from the
// dynamic jsPDF import in buildBusinessDocPdfBytes().

import { normalizeBanglaDigits } from './banglaDigits';

export interface BusinessItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface DocTotals {
  subtotal: number;
  /** Discount amount (positive number, subtracted). */
  discount: number;
  /** Tax amount (positive number, added). */
  tax: number;
  /** Extra flat amount added (e.g. shipping). */
  shipping: number;
  total: number;
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function lineTotal(item: BusinessItem): number {
  return roundMoney(item.quantity * item.unitPrice);
}

/**
 * Totals for a priced document. Discount is a percent of the
 * subtotal; tax is a percent of the subtotal after discount;
 * shipping is a flat amount added last.
 *
 * Hand-check: items 2 x 500 + 3 x 200 = 1600 subtotal; discount
 * 10% = 160; tax 5% of 1440 = 72; shipping 50; total = 1562.
 */
export function calculateDocTotals(
  items: BusinessItem[],
  opts: { discountPercent?: number; taxPercent?: number; shipping?: number } = {},
): DocTotals {
  const discountPercent = opts.discountPercent ?? 0;
  const taxPercent = opts.taxPercent ?? 0;
  const shipping = opts.shipping ?? 0;
  if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) {
    throw new Error(`discountPercent must be between 0 and 100, got ${discountPercent}`);
  }
  if (!Number.isFinite(taxPercent) || taxPercent < 0 || taxPercent > 100) {
    throw new Error(`taxPercent must be between 0 and 100, got ${taxPercent}`);
  }
  if (!Number.isFinite(shipping) || shipping < 0) {
    throw new Error(`shipping must be a finite number >= 0, got ${shipping}`);
  }
  for (const item of items) {
    if (!Number.isFinite(item.quantity) || item.quantity < 0 || !Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
      throw new Error('item quantity and unit price must be numbers of 0 or more');
    }
  }
  const subtotal = roundMoney(items.reduce((sum, item) => sum + lineTotal(item), 0));
  const discount = roundMoney((subtotal * discountPercent) / 100);
  const afterDiscount = roundMoney(subtotal - discount);
  const tax = roundMoney((afterDiscount * taxPercent) / 100);
  const total = roundMoney(afterDiscount + tax + shipping);
  return { subtotal, discount, tax, shipping: roundMoney(shipping), total };
}

/**
 * Parse "Description | quantity | unit price" lines, one per line.
 * Blank lines are skipped. Throws naming the first bad line.
 */
export function parseItemLines(text: string): BusinessItem[] {
  const items: BusinessItem[] = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (line === '') return;
    const parts = line.split('|').map((p) => p.trim());
    if (parts.length !== 3 || parts[0] === '') {
      throw new Error(`Line ${i + 1}: write "Description | quantity | unit price".`);
    }
    const quantity = Number(normalizeBanglaDigits(parts[1]));
    const unitPrice = Number(normalizeBanglaDigits(parts[2]));
    if (!Number.isFinite(quantity) || quantity < 0) {
      throw new Error(`Line ${i + 1}: quantity must be a number >= 0, got "${parts[1]}".`);
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new Error(`Line ${i + 1}: unit price must be a number >= 0, got "${parts[2]}".`);
    }
    items.push({ description: parts[0], quantity, unitPrice });
  });
  if (items.length === 0) throw new Error('Add at least one item line.');
  return items;
}

/** Currency choices shown on the document tools. */
export interface CurrencyOption {
  code: string;
  /** Symbol shown on screen (may be ৳). */
  symbol: string;
  /** Symbol written into the PDF (WinAnsi-safe). */
  pdfSymbol: string;
}

export const CURRENCIES: readonly CurrencyOption[] = [
  { code: 'BDT', symbol: '৳', pdfSymbol: 'Tk.' },
  { code: 'USD', symbol: '$', pdfSymbol: '$' },
  { code: 'EUR', symbol: '€', pdfSymbol: '€' },
  { code: 'GBP', symbol: '£', pdfSymbol: '£' },
];

export function currencyByCode(code: string): CurrencyOption {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

/** "Tk. 1,250.00" / "$1,250.00" — negative amounts as "-Tk. 100.00". */
export function formatMoney(amount: number, symbol: string): string {
  const abs = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const spaced = symbol === 'Tk.' || symbol === 'Rs.' ? `${symbol} ${abs}` : `${symbol}${abs}`;
  return amount < 0 ? `-${spaced}` : spaced;
}

/** Characters jsPDF's standard fonts can draw (WinAnsi plus €). */
const PDF_SAFE_EXTRA = new Set([0x20ac, 0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2026, 0x2122]);

/**
 * Make text safe for the PDF fonts: ৳ → "Tk. ", ₹ → "Rs. ",
 * anything else outside WinAnsi → "?", and collect the distinct
 * characters that were replaced so the UI can list them.
 */
export function sanitizePdfText(text: string): { text: string; replaced: string[] } {
  const replaced: string[] = [];
  let out = '';
  for (const ch of text) {
    if (ch === '৳') {
      out += 'Tk. ';
      if (!replaced.includes('৳')) replaced.push('৳');
    } else if (ch === '₹') {
      out += 'Rs. ';
      if (!replaced.includes('₹')) replaced.push('₹');
    } else {
      const cp = ch.codePointAt(0) ?? 0;
      if (cp <= 0xff || PDF_SAFE_EXTRA.has(cp)) {
        out += ch;
      } else {
        out += '?';
        if (!replaced.includes(ch)) replaced.push(ch);
      }
    }
  }
  return { text: out.replace(/ +/g, ' ').trim(), replaced };
}

/** Split a block of text into non-empty lines. */
export function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l !== '');
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** ISO dates print as "1 Dec 2026"; anything else prints as typed. */
export function formatShortDate(text: string): string {
  const trimmed = text.trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!m) return trimmed;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return trimmed;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return trimmed;
  return `${d} ${MONTHS_SHORT[mo - 1]} ${m[1]}`;
}

/** Today's date as an ISO string, e.g. "2026-12-06" (local date). */
export function todayIso(): string {
  const now = new Date();
  const p = (n: number): string => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

/** An ISO date shifted by a number of days, as an ISO string. */
export function isoPlusDays(iso: string, days: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days));
  const p = (n: number): string => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth() + 1)}-${p(dt.getUTCDate())}`;
}

export interface DocPdfColumn {
  header: string;
  /** Share of the usable page width (fractions should sum to 1). */
  widthFrac: number;
  align?: 'left' | 'right' | 'center';
}

export interface DocPdfInput {
  title: string;
  docNumberLabel: string;
  docNumber: string;
  /** e.g. ["Date: 6 Dec 2026", "Valid until: 5 Jan 2027"]. */
  dateLines: string[];
  fromLabel: string;
  fromLines: string[];
  toLabel: string;
  toLines: string[];
  /** One sentence under the addresses (e.g. the credit-note line). */
  introLine?: string;
  columns: DocPdfColumn[];
  /** Already-formatted cell strings, one row per item. */
  rows: string[][];
  totals: { label: string; value: string; bold?: boolean }[];
  /** Terms, reason, thank-you, valid-until repeat — printed last. */
  footerLines: string[];
}

/** Draw a priced / unpriced business document as A4 PDF bytes. */
export async function buildBusinessDocPdfBytes(input: DocPdfInput): Promise<Uint8Array> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const usableWidth = pageWidth - margin * 2;
  const widths = input.columns.map((c) => c.widthFrac * usableWidth);
  const colX: number[] = [];
  let acc = margin;
  widths.forEach((w) => {
    colX.push(acc);
    acc += w;
  });
  const safe = (s: string): string => sanitizePdfText(s).text;
  let y = margin;

  const ensureSpace = (needed: number): void => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // Title + document number / dates (right).
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(10, 61, 44);
  doc.text(safe(input.title), margin, y + 16);
  doc.setFontSize(10);
  doc.setTextColor(30, 30, 30);
  const rightLines = [`${input.docNumberLabel}: ${input.docNumber}`, ...input.dateLines];
  rightLines.forEach((line, i) => {
    doc.text(safe(line), pageWidth - margin, y + 4 + i * 13, { align: 'right' });
  });
  y += 16 + Math.max(rightLines.length * 13, 20) + 12;
  doc.setDrawColor(217, 164, 65);
  doc.setLineWidth(2);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;

  // From / To blocks, side by side.
  const drawBlock = (x: number, w: number, label: string, lines: string[]): number => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(10, 61, 44);
    doc.text(safe(label), x, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 30, 30);
    let ly = y + 14;
    lines.forEach((line) => {
      const wrapped = doc.splitTextToSize(safe(line), w);
      wrapped.forEach((wl: string) => {
        doc.text(wl, x, ly);
        ly += 13;
      });
    });
    return ly;
  };
  const half = usableWidth / 2 - 10;
  const fromBottom = drawBlock(margin, half, input.fromLabel, input.fromLines);
  const toBottom = drawBlock(margin + half + 20, half, input.toLabel, input.toLines);
  y = Math.max(fromBottom, toBottom) + 8;

  if (input.introLine) {
    const wrapped = doc.splitTextToSize(safe(input.introLine), usableWidth);
    ensureSpace(wrapped.length * 13 + 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 30, 30);
    wrapped.forEach((wl: string) => {
      doc.text(wl, margin, y);
      y += 13;
    });
    y += 8;
  }

  // Items table.
  const headerHeight = 20;
  const drawTableHeader = (): void => {
    doc.setFillColor(10, 61, 44);
    doc.rect(margin, y, usableWidth, headerHeight, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    input.columns.forEach((col, i) => {
      const align = col.align ?? 'left';
      const tx = align === 'right' ? colX[i] + widths[i] - 6 : align === 'center' ? colX[i] + widths[i] / 2 : colX[i] + 6;
      doc.text(safe(col.header), tx, y + 13, { align: align === 'left' ? 'left' : align });
    });
    y += headerHeight;
  };
  ensureSpace(headerHeight + 20);
  drawTableHeader();
  input.rows.forEach((row, ri) => {
    const wrappedCells = row.map((cell, i) => doc.splitTextToSize(safe(cell), widths[i] - 12) as string[]);
    const lines = Math.max(...wrappedCells.map((c) => c.length), 1);
    const rowHeight = lines * 13 + 8;
    ensureSpace(rowHeight);
    if (ri % 2 === 1) {
      doc.setFillColor(244, 241, 233);
      doc.rect(margin, y, usableWidth, rowHeight, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 30, 30);
    row.forEach((_cell, i) => {
      const align = input.columns[i].align ?? 'left';
      const tx = align === 'right' ? colX[i] + widths[i] - 6 : align === 'center' ? colX[i] + widths[i] / 2 : colX[i] + 6;
      wrappedCells[i].forEach((wl: string, li: number) => {
        doc.text(wl, tx, y + 13 + li * 13, { align: align === 'left' ? 'left' : align });
      });
    });
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    let gx = margin;
    for (let i = 0; i <= input.columns.length; i += 1) {
      doc.line(gx, y, gx, y + rowHeight);
      gx += widths[i] ?? 0;
    }
    doc.line(margin, y + rowHeight, margin + usableWidth, y + rowHeight);
    y += rowHeight;
  });

  // Totals block, right-aligned.
  y += 12;
  doc.setFontSize(10);
  input.totals.forEach((t) => {
    ensureSpace(16);
    doc.setFont('helvetica', t.bold ? 'bold' : 'normal');
    doc.setTextColor(30, 30, 30);
    if (t.bold) {
      doc.setDrawColor(10, 61, 44);
      doc.setLineWidth(1);
      // Rule above the bold total row. jsPDF text y is the BASELINE and 10pt glyphs reach ~7pt above it, so the old y - 4 struck through the total's own text (verified on the timesheet-invoice 300-DPI print render). y - 10 sits in the gap between the previous row's descenders (y - 14) and this row's cap-top (y - 7).
      doc.line(pageWidth - margin - 200, y - 10, pageWidth - margin, y - 10);
    }
    doc.text(safe(t.label), pageWidth - margin - 120, y, { align: 'right' });
    doc.text(safe(t.value), pageWidth - margin, y, { align: 'right' });
    y += 16;
  });

  // Footer lines (terms / reason / thank-you / valid-until repeat).
  input.footerLines.forEach((line) => {
    const wrapped = doc.splitTextToSize(safe(line), usableWidth);
    ensureSpace(wrapped.length * 13 + 4);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 30, 30);
    wrapped.forEach((wl: string) => {
      doc.text(wl, margin, y);
      y += 13;
    });
  });

  const out = doc.output('arraybuffer');
  return new Uint8Array(out);
}
