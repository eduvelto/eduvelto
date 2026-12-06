// Eduvelto — Quote Generator tests (Business batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { buildQuotePdfBytes, calculateQuote, type QuoteInput } from '../../tools/quoteGenerator';

function base(over: Partial<QuoteInput> = {}): QuoteInput {
  return {
    kind: 'quote',
    businessName: 'Mizan Store',
    businessLines: 'Dhaka',
    clientName: 'Rahim',
    clientLines: 'Chittagong',
    itemsText: 'A4 paper | 2 | 500\nInk | 3 | 200',
    discountPercent: 10,
    taxPercent: 5,
    currencyCode: 'BDT',
    docNumber: 'Q-2026-001',
    date: '6 Dec 2026',
    validUntil: '5 Jan 2027',
    terms: 'Half in advance.',
    ...over,
  };
}

describe('calculateQuote', () => {
  it('hand-check: 1600 subtotal, 10% discount, 5% tax = 1512 total', () => {
    const { totals } = calculateQuote(base());
    expect(totals.subtotal).toBe(1600);
    expect(totals.discount).toBe(160);
    expect(totals.tax).toBe(72);
    expect(totals.total).toBe(1512);
  });

  it('estimate kind keeps the same totals', () => {
    const { totals } = calculateQuote(base({ kind: 'estimate' }));
    expect(totals.total).toBe(1512);
  });

  it('reports Bangla characters the PDF font cannot draw', () => {
    const { replacedChars } = calculateQuote(base({ businessName: 'মিজান স্টোর' }));
    expect(replacedChars.length).toBeGreaterThan(0);
  });

  it('throws on a bad item line', () => {
    expect(() => calculateQuote(base({ itemsText: 'A4 paper | 2' }))).toThrow('Line 1');
  });
});

describe('buildQuotePdfBytes', () => {
  it('builds a PDF titled QUOTE with the number and total', async () => {
    const bytes = await buildQuotePdfBytes(base());
    const text = new TextDecoder('latin1').decode(bytes);
    expect(text.startsWith('%PDF-')).toBe(true);
    expect(text).toContain('QUOTE');
    expect(text).toContain('Q-2026-001');
    expect(text).toContain('Valid until');
    expect(text).toContain('1,512.00');
  });

  it('estimate build is titled ESTIMATE', async () => {
    const bytes = await buildQuotePdfBytes(base({ kind: 'estimate', docNumber: 'E-001' }));
    const text = new TextDecoder('latin1').decode(bytes);
    expect(text).toContain('ESTIMATE');
    expect(text).toContain('Estimated total');
  });
});
