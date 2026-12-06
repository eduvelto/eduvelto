// Eduvelto — Packing Slip Generator tests (Business batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  buildPackingSlipPdfBytes,
  calculatePackingSlip,
  parsePackingLines,
  type PackingSlipInput,
} from '../../tools/packingSlipGenerator';

describe('parsePackingLines', () => {
  it('parses Description | quantity, with no quantity counting as one', () => {
    expect(parsePackingLines('A4 paper | 2\nPen')).toEqual([
      { sku: '', description: 'A4 paper', quantity: 2 },
      { sku: '', description: 'Pen', quantity: 1 },
    ]);
  });

  it('parses SKU | Description | quantity', () => {
    expect(parsePackingLines('SKU-1042 | A4 paper | 3')).toEqual([
      { sku: 'SKU-1042', description: 'A4 paper', quantity: 3 },
    ]);
  });

  it('names the bad line on four parts or a bad quantity', () => {
    expect(() => parsePackingLines('a | b | c | d')).toThrow('Line 1');
    expect(() => parsePackingLines('Pen | 0')).toThrow('Line 1');
    expect(() => parsePackingLines('Pen | many')).toThrow('Line 1');
  });

  it('throws on empty input', () => {
    expect(() => parsePackingLines('  ')).toThrow('at least one item');
  });
});

function base(over: Partial<PackingSlipInput> = {}): PackingSlipInput {
  return {
    shopName: 'Mizan Store',
    shopLines: 'Dhaka',
    customerName: 'Rahim',
    customerLines: 'Chittagong',
    itemsText: 'SKU-1042 | A4 paper | 2\nPen | 3',
    orderNumber: 'ORD-1001',
    shipDate: '6 Dec 2026',
    shipMethod: 'Courier',
    thankYou: 'Thank you for shopping with us.',
    ...over,
  };
}

describe('calculatePackingSlip', () => {
  it('adds up total units and spots the SKU column', () => {
    const result = calculatePackingSlip(base());
    expect(result.totalUnits).toBe(5);
    expect(result.hasSku).toBe(true);
  });

  it('hasSku is false without any SKU', () => {
    const result = calculatePackingSlip(base({ itemsText: 'A4 paper | 2' }));
    expect(result.hasSku).toBe(false);
    expect(result.totalUnits).toBe(2);
  });
});

describe('buildPackingSlipPdfBytes', () => {
  it('builds a PDF titled PACKING SLIP with no prices on it', async () => {
    const bytes = await buildPackingSlipPdfBytes(base());
    const text = new TextDecoder('latin1').decode(bytes);
    expect(text.startsWith('%PDF-')).toBe(true);
    expect(text).toContain('PACKING SLIP');
    expect(text).toContain('ORD-1001');
    expect(text).toContain('SKU-1042');
    expect(text).toContain('Thank you for shopping');
    expect(text).not.toContain('500.00');
    expect(text).not.toContain('Tk.');
  });
});
