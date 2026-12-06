// Eduvelto — Timesheet Invoice tests (Business batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  buildTimesheetInvoicePdfBytes,
  calculateTimesheetInvoice,
  formatEntryDate,
  parseHours,
  parseTimeEntries,
  type TimesheetInvoiceInput,
} from '../../tools/timesheetInvoice';

describe('parseHours', () => {
  it('reads decimals, h:mm and 7h30 as the same hours', () => {
    expect(parseHours('7.5')).toBe(7.5);
    expect(parseHours('7:30')).toBe(7.5);
    expect(parseHours('7h30')).toBe(7.5);
    expect(parseHours('7h')).toBe(7);
    expect(parseHours('0.25')).toBe(0.25);
  });

  it('rejects bad hours and minutes of 60 or more', () => {
    expect(() => parseHours('seven')).toThrow('7.5, 7:30 or 7h30');
    expect(() => parseHours('7:60')).toThrow('below 60');
    expect(() => parseHours('7h75')).toThrow('below 60');
  });
});

describe('formatEntryDate', () => {
  it('prints ISO dates as 1 Dec 2026 and leaves other text as typed', () => {
    expect(formatEntryDate('2026-12-01')).toBe('1 Dec 2026');
    expect(formatEntryDate('Week 48')).toBe('Week 48');
    expect(formatEntryDate('2026-02-30')).toBe('2026-02-30');
  });
});

describe('parseTimeEntries', () => {
  it('parses date | hours | description lines', () => {
    expect(parseTimeEntries('2026-12-01 | 7.5 | Site visit\n2026-12-02 | 7:30 | Report')).toEqual([
      { date: '2026-12-01', hours: 7.5, description: 'Site visit' },
      { date: '2026-12-02', hours: 7.5, description: 'Report' },
    ]);
  });

  it('names the bad line', () => {
    expect(() => parseTimeEntries('2026-12-01 | 7.5')).toThrow('Line 1');
    expect(() => parseTimeEntries('2026-12-01 | seven | Site visit')).toThrow('Line 1');
  });
});

function base(over: Partial<TimesheetInvoiceInput> = {}): TimesheetInvoiceInput {
  return {
    businessName: 'Mizan Freelance',
    businessLines: 'Dhaka',
    clientName: 'Client Ltd',
    clientLines: 'Dhaka',
    entriesText: '2026-12-01 | 7.5 | Site visit\n2026-12-02 | 2.5 | Report writing',
    hourlyRate: 1000,
    taxPercent: 5,
    currencyCode: 'BDT',
    docNumber: 'INV-2026-050',
    date: '6 Dec 2026',
    dueDate: '20 Dec 2026',
    ...over,
  };
}

describe('calculateTimesheetInvoice', () => {
  it('hand-check: 10 hours x 1000 = 10000, +5% tax = 10500', () => {
    const result = calculateTimesheetInvoice(base());
    expect(result.totalHours).toBe(10);
    expect(result.subtotal).toBe(10000);
    expect(result.tax).toBe(500);
    expect(result.total).toBe(10500);
  });

  it('rounds each line to the cent, not the hours', () => {
    const result = calculateTimesheetInvoice(
      base({ entriesText: '2026-12-01 | 1.333 | Work', hourlyRate: 100, taxPercent: 0 }),
    );
    expect(result.totalHours).toBeCloseTo(1.333, 3);
    expect(result.subtotal).toBe(133.3);
  });

  it('one rate applies to every line', () => {
    const result = calculateTimesheetInvoice(base({ hourlyRate: 500 }));
    expect(result.subtotal).toBe(5000);
  });
});

describe('buildTimesheetInvoicePdfBytes', () => {
  it('builds an INVOICE PDF with total hours and total due', async () => {
    const bytes = await buildTimesheetInvoicePdfBytes(base());
    const text = new TextDecoder('latin1').decode(bytes);
    expect(text.startsWith('%PDF-')).toBe(true);
    expect(text).toContain('INVOICE');
    expect(text).toContain('INV-2026-050');
    expect(text).toContain('1 Dec 2026');
    expect(text).toContain('Tk. 10,500.00');
  });
});
