// Eduvelto — Quote Generator logic (Business batch, 6 Dec 2026,
// PrintxPDF replication). A list of items and prices becomes a PDF
// quote or estimate with a quote number, a valid-until date,
// discount, tax, a clear total and terms. The document is the same
// for a quote and an estimate; only the title and total label
// change. Pure functions apart from the dynamic jsPDF import in
// buildQuotePdfBytes() (via the shared businessDocs drawer).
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

export type QuoteKind = 'quote' | 'estimate';

export interface QuoteInput {
  kind: QuoteKind;
  businessName: string;
  businessLines: string;
  clientName: string;
  clientLines: string;
  itemsText: string;
  discountPercent: number;
  taxPercent: number;
  currencyCode: string;
  docNumber: string;
  date: string;
  validUntil: string;
  terms: string;
}

export interface QuoteResult {
  items: BusinessItem[];
  totals: DocTotals;
  /** Characters the PDF font could not draw (listed in the UI note). */
  replacedChars: string[];
}

/** Parse the items and work out the totals. Throws on bad lines. */
export function calculateQuote(input: QuoteInput): QuoteResult {
  const items = parseItemLines(input.itemsText);
  const totals = calculateDocTotals(items, {
    discountPercent: input.discountPercent,
    taxPercent: input.taxPercent,
  });
  const replaced = new Set<string>();
  [input.businessName, input.businessLines, input.clientName, input.clientLines, input.terms, ...items.map((i) => i.description)].forEach(
    (text) => sanitizePdfText(text).replaced.forEach((c) => replaced.add(c)),
  );
  return { items, totals, replacedChars: [...replaced] };
}

/** Build the quote / estimate PDF bytes. */
export async function buildQuotePdfBytes(input: QuoteInput): Promise<Uint8Array> {
  const { items, totals } = calculateQuote(input);
  const currency = currencyByCode(input.currencyCode);
  const isEstimate = input.kind === 'estimate';
  const title = isEstimate ? 'ESTIMATE' : 'QUOTE';
  const totalLabel = isEstimate ? 'Estimated total' : 'Total';
  const money = (n: number): string => formatMoney(n, currency.pdfSymbol);
  const fromLines = [input.businessName, ...splitLines(input.businessLines)];
  const toLines = [input.clientName, ...splitLines(input.clientLines)];
  const footerLines: string[] = [];
  if (input.validUntil.trim() !== '') {
    footerLines.push(`Valid until: ${input.validUntil.trim()}`);
  }
  if (input.terms.trim() !== '') {
    footerLines.push(`Terms: ${input.terms.trim()}`);
  }
  return buildBusinessDocPdfBytes({
    title,
    docNumberLabel: isEstimate ? 'Estimate no.' : 'Quote no.',
    docNumber: input.docNumber.trim() === '' ? '—' : input.docNumber.trim(),
    dateLines: [
      `Date: ${input.date.trim() === '' ? '—' : input.date.trim()}`,
      `Valid until: ${input.validUntil.trim() === '' ? '—' : input.validUntil.trim()}`,
    ],
    fromLabel: 'From',
    fromLines,
    toLabel: 'To',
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
      ...(totals.discount > 0 ? [{ label: 'Discount', value: `-${money(totals.discount)}` }] : []),
      ...(totals.tax > 0 ? [{ label: 'Tax', value: money(totals.tax) }] : []),
      { label: totalLabel, value: money(totals.total), bold: true },
    ],
    footerLines,
  });
}
