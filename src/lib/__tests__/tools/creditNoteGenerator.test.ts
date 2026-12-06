// Eduvelto — Credit Note Generator tests (Business batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { buildCreditNotePdfBytes, calculateCreditNote, type CreditNoteInput } from '../../tools/creditNoteGenerator';

function base(over: Partial<CreditNoteInput> = {}): CreditNoteInput {
  return {
    businessName: 'Mizan Store',
    businessLines: 'Dhaka',
    customerName: 'Rahim',
    customerLines: 'Chittagong',
    itemsText: 'A4 paper | 2 | 500',
    taxPercent: 5,
    currencyCode: 'BDT',
    docNumber: 'CN-2026-001',
    date: '6 Dec 2026',
    originalInvoiceNumber: 'INV-2026-100',
    reason: 'Returned — damaged in delivery.',
    ...over,
  };
}

describe('calculateCreditNote', () => {
  it('hand-check: 1000 subtotal + 5% tax = -1050 total credit', () => {
    const { totals } = calculateCreditNote(base());
    expect(totals.subtotal).toBe(-1000);
    expect(totals.tax).toBe(-50);
    expect(totals.total).toBe(-1050);
  });

  it('partial credit lists only the credited items', () => {
    const { totals } = calculateCreditNote(base({ itemsText: 'A4 paper | 1 | 500', taxPercent: 0 }));
    expect(totals.total).toBe(-500);
  });

  it('throws on a bad item line', () => {
    expect(() => calculateCreditNote(base({ itemsText: 'Paper | 2' }))).toThrow('Line 1');
  });
});

describe('buildCreditNotePdfBytes', () => {
  it('builds a PDF titled CREDIT NOTE naming the original invoice', async () => {
    const bytes = await buildCreditNotePdfBytes(base());
    const text = new TextDecoder('latin1').decode(bytes);
    expect(text.startsWith('%PDF-')).toBe(true);
    expect(text).toContain('CREDIT NOTE');
    expect(text).toContain('CN-2026-001');
    expect(text).toContain('INV-2026-100');
    expect(text).toContain('-Tk. 1,050.00');
    expect(text).toContain('Reason:');
  });
});
