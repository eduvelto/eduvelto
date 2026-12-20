// Eduvelto — Packing Slip Generator logic (Business batch,
// 6 Dec 2026, PrintxPDF replication). A packing slip for a parcel:
// return address, ship-to address, order number, ship date and
// method, and each item with its quantity and a tick box. It shows
// NO prices anywhere. Pure functions apart from the dynamic jsPDF
// import in buildPackingSlipPdfBytes() (via the shared
// businessDocs drawer).
import {
  buildBusinessDocPdfBytes,
  sanitizePdfText,
  splitLines,
  type DocPdfColumn,
} from './businessDocs';
import { normalizeBanglaDigits } from './banglaDigits';

export interface PackingItem {
  sku: string;
  description: string;
  quantity: number;
}

export interface PackingSlipInput {
  shopName: string;
  shopLines: string;
  customerName: string;
  customerLines: string;
  itemsText: string;
  orderNumber: string;
  shipDate: string;
  shipMethod: string;
  thankYou: string;
}

export interface PackingSlipResult {
  items: PackingItem[];
  /** Total number of units across all lines. */
  totalUnits: number;
  /** True when at least one line carries a SKU. */
  hasSku: boolean;
  replacedChars: string[];
}

/**
 * Parse packing lines. One per line, either
 * "Description | quantity" or "SKU | Description | quantity".
 * A line with no quantity counts as one. Throws naming the
 * first bad line.
 */
export function parsePackingLines(text: string): PackingItem[] {
  const items: PackingItem[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (line === '') return;
    const parts = line.split('|').map((p) => p.trim());
    let sku = '';
    let description = '';
    let qtyText = '';
    if (parts.length === 1) {
      [description] = parts;
    } else if (parts.length === 2) {
      [description, qtyText] = parts;
    } else if (parts.length === 3) {
      [sku, description, qtyText] = parts;
    } else {
      throw new Error(`Line ${i + 1}: write "Description | quantity" or "SKU | Description | quantity".`);
    }
    if (description === '') {
      throw new Error(`Line ${i + 1}: the description is empty.`);
    }
    // Bangla digits accepted in the quantity ("খাতা | ২" = 2), like
    // the other free-text line parsers (gradeEngine student rows).
    const quantity = qtyText === '' ? 1 : Number(normalizeBanglaDigits(qtyText));
    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw new Error(`Line ${i + 1}: quantity must be a number above 0, got "${qtyText}".`);
    }
    items.push({ sku, description, quantity });
  });
  if (items.length === 0) throw new Error('Add at least one item line.');
  return items;
}

export function calculatePackingSlip(input: PackingSlipInput): PackingSlipResult {
  const items = parsePackingLines(input.itemsText);
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const replaced = new Set<string>();
  [input.shopName, input.shopLines, input.customerName, input.customerLines, input.thankYou, ...items.map((i) => `${i.sku} ${i.description}`)].forEach(
    (text) => sanitizePdfText(text).replaced.forEach((c) => replaced.add(c)),
  );
  return { items, totalUnits, hasSku: items.some((i) => i.sku !== ''), replacedChars: [...replaced] };
}

/** Build the packing slip PDF bytes (no prices on the slip). */
export async function buildPackingSlipPdfBytes(input: PackingSlipInput): Promise<Uint8Array> {
  const { items, totalUnits, hasSku } = calculatePackingSlip(input);
  const fromLines = [input.shopName, ...splitLines(input.shopLines)];
  const toLines = [input.customerName, ...splitLines(input.customerLines)];
  const columns: DocPdfColumn[] = [
    { header: 'Packed', widthFrac: 0.09, align: 'center' },
    ...(hasSku ? [{ header: 'SKU', widthFrac: 0.18 } as DocPdfColumn] : []),
    { header: 'Item', widthFrac: hasSku ? 0.55 : 0.73 },
    { header: 'Qty', widthFrac: 0.18, align: 'right' },
  ];
  const rows = items.map((item) => [
    '[ ]',
    ...(hasSku ? [item.sku] : []),
    item.description,
    String(item.quantity),
  ]);
  const footerLines: string[] = [];
  if (input.thankYou.trim() !== '') footerLines.push(input.thankYou.trim());
  return buildBusinessDocPdfBytes({
    title: 'PACKING SLIP',
    docNumberLabel: 'Order no.',
    docNumber: input.orderNumber.trim() === '' ? '—' : input.orderNumber.trim(),
    dateLines: [
      `Ship date: ${input.shipDate.trim() === '' ? '—' : input.shipDate.trim()}`,
      `Method: ${input.shipMethod.trim() === '' ? '—' : input.shipMethod.trim()}`,
    ],
    fromLabel: 'From',
    fromLines,
    toLabel: 'Ship to',
    toLines,
    columns,
    rows,
    totals: [{ label: 'Total units', value: String(totalUnits), bold: true }],
    footerLines,
  });
}
