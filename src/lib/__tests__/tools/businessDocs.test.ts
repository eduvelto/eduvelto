// Eduvelto — shared business-document engine tests (Business batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  buildBusinessDocPdfBytes,
  calculateDocTotals,
  currencyByCode,
  formatMoney,
  parseItemLines,
  sanitizePdfText,
} from '../../tools/businessDocs';

describe('calculateDocTotals', () => {
  it('hand-check: 2x500 + 3x200, 10% discount, 5% tax, 50 shipping = 1562', () => {
    const totals = calculateDocTotals(
      [
        { description: 'A', quantity: 2, unitPrice: 500 },
        { description: 'B', quantity: 3, unitPrice: 200 },
      ],
      { discountPercent: 10, taxPercent: 5, shipping: 50 },
    );
    expect(totals.subtotal).toBe(1600);
    expect(totals.discount).toBe(160);
    expect(totals.tax).toBe(72);
    expect(totals.shipping).toBe(50);
    expect(totals.total).toBe(1562);
  });

  it('no options means subtotal equals total', () => {
    const totals = calculateDocTotals([{ description: 'A', quantity: 1, unitPrice: 99.99 }]);
    expect(totals.subtotal).toBe(99.99);
    expect(totals.discount).toBe(0);
    expect(totals.tax).toBe(0);
    expect(totals.total).toBe(99.99);
  });

  it('rounds line totals to the cent', () => {
    const totals = calculateDocTotals([{ description: 'A', quantity: 3, unitPrice: 0.333 }]);
    expect(totals.subtotal).toBe(1);
  });

  it('rejects discount above 100 and negative shipping', () => {
    expect(() => calculateDocTotals([], { discountPercent: 101 })).toThrow('discountPercent');
    expect(() => calculateDocTotals([], { shipping: -1 })).toThrow('shipping');
  });
});

describe('parseItemLines', () => {
  it('parses Description | qty | price lines and skips blanks', () => {
    const items = parseItemLines('A4 paper | 2 | 500\n\nInk | 3 | 200');
    expect(items).toEqual([
      { description: 'A4 paper', quantity: 2, unitPrice: 500 },
      { description: 'Ink', quantity: 3, unitPrice: 200 },
    ]);
  });

  it('names the bad line on a wrong shape or bad number', () => {
    expect(() => parseItemLines('A4 paper | 2')).toThrow('Line 1');
    expect(() => parseItemLines('A4 paper | two | 500')).toThrow('Line 1');
    expect(() => parseItemLines('ok | 1 | 10\nbad | -1 | 5')).toThrow('Line 2');
  });

  it('throws on empty input', () => {
    expect(() => parseItemLines('  \n ')).toThrow('at least one item');
  });
});

describe('formatMoney', () => {
  it('formats with thousands separators and two decimals', () => {
    expect(formatMoney(1250, '$')).toBe('$1,250.00');
    expect(formatMoney(1250, 'Tk.')).toBe('Tk. 1,250.00');
    expect(formatMoney(-100, 'Tk.')).toBe('-Tk. 100.00');
  });
});

describe('currencyByCode', () => {
  it('knows BDT as Tk. in the PDF and falls back to BDT', () => {
    expect(currencyByCode('BDT').pdfSymbol).toBe('Tk.');
    expect(currencyByCode('USD').symbol).toBe('$');
    expect(currencyByCode('XXX').code).toBe('BDT');
  });
});

describe('sanitizePdfText', () => {
  it('writes ৳ and ₹ as letters and replaces Bangla with ?', () => {
    const { text, replaced } = sanitizePdfText('দাম ৳৫০০, ₹১০০');
    expect(text).toContain('Tk.');
    expect(text).toContain('Rs.');
    expect(text).not.toContain('৳');
    expect(text).toContain('?');
    expect(replaced).toContain('৳');
    expect(replaced).toContain('₹');
  });

  it('keeps $, €, £, ¥ and plain English untouched', () => {
    const { text, replaced } = sanitizePdfText('Price $10, €20, £30, ¥40');
    expect(text).toBe('Price $10, €20, £30, ¥40');
    expect(replaced).toEqual([]);
  });
});

describe('buildBusinessDocPdfBytes', () => {
  it('builds a real A4 PDF with the title and a totals block', async () => {
    const bytes = await buildBusinessDocPdfBytes({
      title: 'QUOTE',
      docNumberLabel: 'Quote no.',
      docNumber: 'Q-001',
      dateLines: ['Date: 6 Dec 2026'],
      fromLabel: 'From',
      fromLines: ['Shop'],
      toLabel: 'To',
      toLines: ['Client'],
      columns: [
        { header: 'Description', widthFrac: 0.6 },
        { header: 'Amount', widthFrac: 0.4, align: 'right' },
      ],
      rows: [['A4 paper', 'Tk. 1,000.00']],
      totals: [{ label: 'Total', value: 'Tk. 1,000.00', bold: true }],
      footerLines: ['Valid until: 5 Jan 2027'],
    });
    const text = new TextDecoder('latin1').decode(bytes);
    expect(text.startsWith('%PDF-')).toBe(true);
    expect(text).toContain('QUOTE');
    expect(text).toContain('Q-001');
    expect(text).toContain('A4 paper');
    expect(text).toContain('Valid until');
  });

  it('paginates a long table instead of overflowing', async () => {
    const rows = Array.from({ length: 80 }, (_, i) => [`Item ${i + 1}`, 'Tk. 10.00']);
    const bytes = await buildBusinessDocPdfBytes({
      title: 'QUOTE',
      docNumberLabel: 'Quote no.',
      docNumber: 'Q-002',
      dateLines: [],
      fromLabel: 'From',
      fromLines: ['Shop'],
      toLabel: 'To',
      toLines: ['Client'],
      columns: [
        { header: 'Description', widthFrac: 0.6 },
        { header: 'Amount', widthFrac: 0.4, align: 'right' },
      ],
      rows,
      totals: [{ label: 'Total', value: 'Tk. 800.00', bold: true }],
      footerLines: [],
    });
    const text = new TextDecoder('latin1').decode(bytes);
    expect((text.match(/\/Type\s*\/Page[^s]/g) ?? []).length).toBeGreaterThan(1);
    expect(text).toContain('Item 80');
  });
});
