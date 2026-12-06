// Eduvelto — Purchase Order Generator tests (Business batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { buildPurchaseOrderPdfBytes, calculatePurchaseOrder, type PurchaseOrderInput } from '../../tools/purchaseOrderGenerator';

function base(over: Partial<PurchaseOrderInput> = {}): PurchaseOrderInput {
  return {
    businessName: 'Mizan Store',
    businessLines: 'Dhaka',
    vendorName: 'Paper Supplier Ltd',
    vendorLines: 'Dhaka',
    shipToName: '',
    shipToLines: '',
    itemsText: 'A4 paper | 10 | 500',
    taxPercent: 5,
    shipping: 50,
    currencyCode: 'BDT',
    docNumber: 'PO-2026-001',
    orderDate: '6 Dec 2026',
    deliveryDate: '13 Dec 2026',
    ...over,
  };
}

describe('calculatePurchaseOrder', () => {
  it('hand-check: 5000 subtotal + 5% tax + 50 shipping = 5300', () => {
    const { totals } = calculatePurchaseOrder(base());
    expect(totals.subtotal).toBe(5000);
    expect(totals.tax).toBe(250);
    expect(totals.shipping).toBe(50);
    expect(totals.total).toBe(5300);
  });

  it('no shipping and no tax means total equals subtotal', () => {
    const { totals } = calculatePurchaseOrder(base({ taxPercent: 0, shipping: 0 }));
    expect(totals.total).toBe(5000);
  });

  it('throws on a bad item line', () => {
    expect(() => calculatePurchaseOrder(base({ itemsText: 'Paper | x | 5' }))).toThrow('Line 1');
  });
});

describe('buildPurchaseOrderPdfBytes', () => {
  it('builds a PDF titled PURCHASE ORDER with the PO number', async () => {
    const bytes = await buildPurchaseOrderPdfBytes(base());
    const text = new TextDecoder('latin1').decode(bytes);
    expect(text.startsWith('%PDF-')).toBe(true);
    expect(text).toContain('PURCHASE ORDER');
    expect(text).toContain('PO-2026-001');
    expect(text).toContain('5,300.00');
  });

  it('prints the ship-to address when one is given', async () => {
    const bytes = await buildPurchaseOrderPdfBytes(
      base({ shipToName: 'Warehouse', shipToLines: 'Chittagong' }),
    );
    const text = new TextDecoder('latin1').decode(bytes);
    expect(text).toContain('Warehouse');
    expect(text).toContain('Chittagong');
  });
});
