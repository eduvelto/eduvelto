// Eduvelto — Timesheet Invoice logic (Business batch, 6 Dec 2026,
// PrintxPDF replication). A list of time entries becomes a PDF
// invoice: each entry is priced as its hours times one hourly rate,
// rounded to the cent, tax is added on top, and the total hours
// appear in the totals block. Pure functions apart from the dynamic
// jsPDF import in buildTimesheetInvoicePdfBytes() (via the shared
// businessDocs drawer).
import {
  buildBusinessDocPdfBytes,
  currencyByCode,
  formatMoney,
  formatShortDate,
  roundMoney,
  sanitizePdfText,
  splitLines,
} from './businessDocs';
import { normalizeBanglaDigits } from './banglaDigits';

export interface TimeEntry {
  /** Printed exactly as typed, except an ISO date is printed as "1 Dec 2026". */
  date: string;
  hours: number;
  description: string;
}

export interface TimesheetInvoiceInput {
  businessName: string;
  businessLines: string;
  clientName: string;
  clientLines: string;
  entriesText: string;
  hourlyRate: number;
  taxPercent: number;
  currencyCode: string;
  docNumber: string;
  date: string;
  dueDate: string;
}

export interface TimesheetInvoiceResult {
  entries: TimeEntry[];
  totalHours: number;
  subtotal: number;
  tax: number;
  total: number;
  replacedChars: string[];
}

/**
 * Hours as decimals (7.5), as hours and minutes (7:30) or as
 * 7h30 — all three mean seven and a half hours. Throws on a bad value.
 */
export function parseHours(text: string): number {
  const value = normalizeBanglaDigits(text.trim());
  const decimal = /^(\d+(?:\.\d+)?)$/.exec(value);
  if (decimal) return Number(decimal[1]);
  const colon = /^(\d+):(\d{1,2})$/.exec(value);
  if (colon) {
    const minutes = Number(colon[2]);
    if (minutes >= 60) throw new Error(`minutes must be below 60 in "${value}".`);
    return Number(colon[1]) + minutes / 60;
  }
  const hForm = /^(\d+)h(\d{1,2})?$/.exec(value.toLowerCase());
  if (hForm) {
    const minutes = hForm[2] === undefined ? 0 : Number(hForm[2]);
    if (minutes >= 60) throw new Error(`minutes must be below 60 in "${value}".`);
    return Number(hForm[1]) + minutes / 60;
  }
  throw new Error(`hours must look like 7.5, 7:30 or 7h30, got "${value}".`);
}

/** ISO dates print as "1 Dec 2026"; anything else prints as typed. */
export function formatEntryDate(text: string): string {
  return formatShortDate(text);
}

/**
 * Parse "date | hours | description" lines, one per line.
 * Blank lines are skipped. Throws naming the first bad line.
 */
export function parseTimeEntries(text: string): TimeEntry[] {
  const entries: TimeEntry[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (line === '') return;
    // Description may itself contain "|" — only the first two split.
    const firstPipe = line.indexOf('|');
    const secondPipe = firstPipe === -1 ? -1 : line.indexOf('|', firstPipe + 1);
    const parts =
      secondPipe === -1
        ? []
        : [
            line.slice(0, firstPipe).trim(),
            line.slice(firstPipe + 1, secondPipe).trim(),
            line.slice(secondPipe + 1).trim(),
          ];
    if (parts.length !== 3 || parts[0] === '' || parts[2] === '') {
      throw new Error(`Line ${i + 1}: write "date | hours | description".`);
    }
    let hours: number;
    try {
      hours = parseHours(parts[1]);
    } catch {
      throw new Error(`Line ${i + 1}: hours must look like 7.5, 7:30 or 7h30, got "${parts[1]}".`);
    }
    if (hours <= 0) throw new Error(`Line ${i + 1}: hours must be above 0.`);
    entries.push({ date: parts[0], hours, description: parts[2] });
  });
  if (entries.length === 0) throw new Error('Add at least one time entry.');
  return entries;
}

export function calculateTimesheetInvoice(input: TimesheetInvoiceInput): TimesheetInvoiceResult {
  if (!Number.isFinite(input.hourlyRate) || input.hourlyRate < 0) {
    throw new Error(`hourlyRate must be a finite number >= 0, got ${input.hourlyRate}`);
  }
  if (!Number.isFinite(input.taxPercent) || input.taxPercent < 0 || input.taxPercent > 100) {
    throw new Error(`taxPercent must be between 0 and 100, got ${input.taxPercent}`);
  }
  const entries = parseTimeEntries(input.entriesText);
  const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);
  const lineAmounts = entries.map((e) => roundMoney(e.hours * input.hourlyRate));
  const subtotal = roundMoney(lineAmounts.reduce((a, b) => a + b, 0));
  const tax = roundMoney((subtotal * input.taxPercent) / 100);
  const total = roundMoney(subtotal + tax);
  if (![totalHours, subtotal, tax, total].every(Number.isFinite)) {
    throw new Error('result is too large to show exactly');
  }
  const replaced = new Set<string>();
  [input.businessName, input.businessLines, input.clientName, input.clientLines, ...entries.map((e) => e.description)].forEach(
    (text) => sanitizePdfText(text).replaced.forEach((c) => replaced.add(c)),
  );
  return { entries, totalHours, subtotal, tax, total, replacedChars: [...replaced] };
}

/** Build the timesheet invoice PDF bytes. */
export async function buildTimesheetInvoicePdfBytes(input: TimesheetInvoiceInput): Promise<Uint8Array> {
  const { entries, totalHours, subtotal, tax, total } = calculateTimesheetInvoice(input);
  const currency = currencyByCode(input.currencyCode);
  const money = (n: number): string => formatMoney(n, currency.pdfSymbol);
  const fromLines = [input.businessName, ...splitLines(input.businessLines)];
  const toLines = [input.clientName, ...splitLines(input.clientLines)];
  return buildBusinessDocPdfBytes({
    title: 'INVOICE',
    docNumberLabel: 'Invoice no.',
    docNumber: input.docNumber.trim() === '' ? '—' : input.docNumber.trim(),
    dateLines: [
      `Date: ${input.date.trim() === '' ? '—' : input.date.trim()}`,
      `Due: ${input.dueDate.trim() === '' ? '—' : input.dueDate.trim()}`,
    ],
    fromLabel: 'From',
    fromLines,
    toLabel: 'To',
    toLines,
    columns: [
      { header: 'Date', widthFrac: 0.2 },
      { header: 'Description', widthFrac: 0.42 },
      { header: 'Hours', widthFrac: 0.13, align: 'right' },
      { header: 'Amount', widthFrac: 0.25, align: 'right' },
    ],
    rows: entries.map((e) => [
      formatEntryDate(e.date),
      e.description,
      String(Math.round(e.hours * 100) / 100),
      money(roundMoney(e.hours * input.hourlyRate)),
    ]),
    totals: [
      { label: 'Total hours', value: String(Math.round(totalHours * 100) / 100) },
      { label: 'Subtotal', value: money(subtotal) },
      ...(tax > 0 ? [{ label: 'Tax', value: money(tax) }] : []),
      { label: 'Total due', value: money(total), bold: true },
    ],
    footerLines: [
      `Hourly rate: ${money(input.hourlyRate)}. Total hours: ${Math.round(totalHours * 100) / 100}.`,
    ],
  });
}
