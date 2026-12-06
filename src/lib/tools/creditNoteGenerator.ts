// Eduvelto — Credit Note Generator logic (Business batch,
// 6 Dec 2026, PrintxPDF replication). A PDF credit note that names
// the original invoice, lists the credited items, and shows every
// amount as a negative value with a total credit. Used for refunds,
// returns and billing mistakes. Type normal positive prices — the
// document shows them as credits automatically. Pure functions
// apart from the dynamic jsPDF import in
// buildCreditNotePdfBytes() (via the shared businessDocs drawer).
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

export interface CreditNoteInput {
  businessName: string;
  businessLines: string;
  customerName: string;
  customerLines: string;
  itemsText: string;
  taxPercent: number;
  currencyCode: string;
  docNumber: string;
  date: string;
  originalInvoiceNumber: string;
  reason: string;
}

export interface CreditNoteResult {
  items: BusinessItem[];
  /** All amounts are negative here: the credit reduces the invoice. */
  totals: DocTotals;
  replacedChars: string[];
}

/** Parse the credited items and work out the negative totals. */
export function calculateCreditNote(input: CreditNoteInput): CreditNoteResult {
  const items = parseItemLines(input.itemsText);
  const positive = calculateDocTotals(items, { taxPercent: input.taxPercent });
  const totals: DocTotals = {
    subtotal: -positive.subtotal,
    discount: 0,
    tax: -positive.tax,
    shipping: 0,
    total: -positive.total,
  };
  const replaced = new Set<string>();
  [input.businessName, input.businessLines, input.customerName, input.customerLines, input.reason, ...items.map((i) => i.description)].forEach(
    (text) => sanitizePdfText(text).replaced.forEach((c) => replaced.add(c)),
  );
  return { items, totals, replacedChars: [...replaced] };
}

/** Build the credit note PDF bytes. */
export async function buildCreditNotePdfBytes(input: CreditNoteInput): Promise<Uint8Array> {
  const { items, totals } = calculateCreditNote(input);
  const currency = currencyByCode(input.currencyCode);
  const money = (n: number): string => formatMoney(n, currency.pdfSymbol);
  const fromLines = [input.businessName, ...splitLines(input.businessLines)];
  const toLines = [input.customerName, ...splitLines(input.customerLines)];
  const invoiceNo = input.originalInvoiceNumber.trim() === '' ? '—' : input.originalInvoiceNumber.trim();
  const footerLines: string[] = [
    `This credit note reduces invoice ${invoiceNo} by ${money(totals.total)}.`,
  ];
  if (input.reason.trim() !== '') footerLines.push(`Reason: ${input.reason.trim()}`);
  return buildBusinessDocPdfBytes({
    title: 'CREDIT NOTE',
    docNumberLabel: 'Credit note no.',
    docNumber: input.docNumber.trim() === '' ? '—' : input.docNumber.trim(),
    dateLines: [
      `Date: ${input.date.trim() === '' ? '—' : input.date.trim()}`,
      `Original invoice: ${invoiceNo}`,
    ],
    fromLabel: 'From',
    fromLines,
    toLabel: 'To',
    toLines,
    introLine: `Credit against invoice ${invoiceNo}.`,
    columns: [
      { header: 'Description', widthFrac: 0.5 },
      { header: 'Qty', widthFrac: 0.1, align: 'right' },
      { header: 'Unit price', widthFrac: 0.2, align: 'right' },
      { header: 'Credit', widthFrac: 0.2, align: 'right' },
    ],
    rows: items.map((item) => [
      item.description,
      String(item.quantity),
      money(-item.unitPrice),
      money(-(item.quantity * item.unitPrice)),
    ]),
    totals: [
      { label: 'Subtotal', value: money(totals.subtotal) },
      ...(totals.tax !== 0 ? [{ label: 'Tax', value: money(totals.tax) }] : []),
      { label: 'Total credit', value: money(totals.total), bold: true },
    ],
    footerLines,
  });
}
