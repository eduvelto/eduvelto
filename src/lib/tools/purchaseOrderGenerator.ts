// Eduvelto — Purchase Order Generator logic (Business batch,
// 6 Dec 2026, PrintxPDF replication). A PDF purchase order with a
// PO number, order and delivery dates, vendor and ship-to
// addresses, the items being ordered, tax, shipping and an order
// total. Pure functions apart from the dynamic jsPDF import in
// buildPurchaseOrderPdfBytes() (via the shared businessDocs drawer).
import {
  buildBusinessDocPdfBytes,
  calculateDocTotals,
  currencyByCode,
  formatMoney,
  parseItemLines,
  sanitizePdfText,
  splitLines,
  type BusinessItem,
  type DocTotals,
} from './businessDocs';

export interface PurchaseOrderInput {
  businessName: string;
  businessLines: string;
  vendorName: string;
  vendorLines: string;
  /** Empty means ship to the buyer's own address. */
  shipToName: string;
  shipToLines: string;
  itemsText: string;
  taxPercent: number;
  shipping: number;
  currencyCode: string;
  docNumber: string;
  orderDate: string;
  deliveryDate: string;
}

export interface PurchaseOrderResult {
  items: BusinessItem[];
  totals: DocTotals;
  replacedChars: string[];
}

/** Parse the items and work out the totals. Throws on bad lines. */
export function calculatePurchaseOrder(input: PurchaseOrderInput): PurchaseOrderResult {
  const items = parseItemLines(input.itemsText);
  const totals = calculateDocTotals(items, {
    taxPercent: input.taxPercent,
    shipping: input.shipping,
  });
  const replaced = new Set<string>();
  [input.businessName, input.businessLines, input.vendorName, input.vendorLines, input.shipToName, input.shipToLines, ...items.map((i) => i.description)].forEach(
    (text) => sanitizePdfText(text).replaced.forEach((c) => replaced.add(c)),
  );
  return { items, totals, replacedChars: [...replaced] };
}

/** Build the purchase order PDF bytes. */
export async function buildPurchaseOrderPdfBytes(input: PurchaseOrderInput): Promise<Uint8Array> {
  const { items, totals } = calculatePurchaseOrder(input);
  const currency = currencyByCode(input.currencyCode);
  const money = (n: number): string => formatMoney(n, currency.pdfSymbol);
  const fromLines = [input.businessName, ...splitLines(input.businessLines)];
  const toLines = [input.vendorName, ...splitLines(input.vendorLines)];
  const shipTo = input.shipToName.trim() === '' && input.shipToLines.trim() === '' ? null : [input.shipToName, ...splitLines(input.shipToLines)].filter((l) => l !== '');
  return buildBusinessDocPdfBytes({
    title: 'PURCHASE ORDER',
    docNumberLabel: 'PO no.',
    docNumber: input.docNumber.trim() === '' ? '—' : input.docNumber.trim(),
    dateLines: [
      `Order date: ${input.orderDate.trim() === '' ? '—' : input.orderDate.trim()}`,
      `Delivery date: ${input.deliveryDate.trim() === '' ? '—' : input.deliveryDate.trim()}`,
    ],
    fromLabel: 'Buyer',
    fromLines,
    toLabel: 'Vendor',
    toLines,
    columns: [
      { header: 'Description', widthFrac: 0.5 },
      { header: 'Qty', widthFrac: 0.1, align: 'right' },
      { header: 'Unit price', widthFrac: 0.2, align: 'right' },
      { header: 'Amount', widthFrac: 0.2, align: 'right' },
    ],
    rows: items.map((item) => [
      item.description,
      String(item.quantity),
      money(item.unitPrice),
      money(item.quantity * item.unitPrice),
    ]),
    totals: [
      { label: 'Subtotal', value: money(totals.subtotal) },
      ...(totals.tax > 0 ? [{ label: 'Tax', value: money(totals.tax) }] : []),
      ...(totals.shipping > 0 ? [{ label: 'Shipping', value: money(totals.shipping) }] : []),
      { label: 'Order total', value: money(totals.total), bold: true },
    ],
    footerLines: shipTo ? [`Ship to: ${shipTo.join(', ')}`] : [],
  });
}
