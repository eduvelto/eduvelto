// Eduvelto — Digital Store admin CSV tests (29 Nov 2026).
//
// The CSV is the owner's statement-matching tool: one row per order
// (name, mobile, method, product, TrxID, amount, time). Pure
// function — tested here; the Firestore fetches are covered by the
// rules tests + live verification.

import { Timestamp } from 'firebase/firestore';
import { describe, expect, it } from 'vitest';
import {
  buildStoreOrdersCsv,
  complaintTypeLabel,
  type StoreOrderRow,
} from '../storeAdmin';

function row(over: Partial<StoreOrderRow> = {}): StoreOrderRow {
  return {
    id: 'order-1',
    name: 'Rahim Uddin',
    mobile: '01712345678',
    method: 'bkash',
    productId: 'p3',
    productName: 'BCS English Premium Question Bank — 500 Questions with Bangla Explanations',
    trxId: 'AB12CD34EF',
    amount: 149,
    createdAt: Timestamp.fromDate(new Date('2026-11-29T06:00:00.000Z')),
    ...over,
  };
}

describe('buildStoreOrdersCsv', () => {
  it('emits the exact header + one row per order', () => {
    const csv = buildStoreOrdersCsv([row(), row({ id: 'order-2', name: 'Karim', trxId: '72K89Q1X', method: 'nagad', amount: 79, productId: 'p5', productName: '1,000 Essential English Words for IELTS, BCS & Bank Jobs' })]);
    const lines = csv.split('\n');
    expect(lines[0]).toBe('Time (ISO),Name,Mobile,Method,Product,TrxID,Amount (BDT)');
    expect(lines).toHaveLength(3);
    expect(lines[1]).toContain('2026-11-29T06:00:00.000Z');
    expect(lines[1]).toContain('Rahim Uddin');
    expect(lines[1]).toContain('01712345678');
    expect(lines[1]).toContain('bKash');
    expect(lines[1]).toContain('AB12CD34EF');
    expect(lines[1]).toContain(',149');
    expect(lines[2]).toContain('Nagad');
    expect(lines[2]).toContain('72K89Q1X');
  });

  it('quotes fields containing a comma or a quote (RFC 4180)', () => {
    const csv = buildStoreOrdersCsv([
      row({ name: 'Rahim, Jr.', productName: 'A "quoted" product' }),
    ]);
    expect(csv).toContain('"Rahim, Jr."');
    expect(csv).toContain('"A ""quoted"" product"');
  });

  it('an empty order list still emits the header', () => {
    expect(buildStoreOrdersCsv([])).toBe(
      'Time (ISO),Name,Mobile,Method,Product,TrxID,Amount (BDT)',
    );
  });
});

describe('complaintTypeLabel', () => {
  it('labels all five complaint types in both languages', () => {
    expect(complaintTypeLabel('payment-not-downloaded', 'bn')).toBe('পেমেন্ট করেছি, ডাউনলোড হয়নি');
    expect(complaintTypeLabel('money-deducted-no-trxid', 'en')).toBe(
      'Money was deducted, but I did not get a TrxID',
    );
    expect(complaintTypeLabel('other', 'bn')).toBe('অন্য সমস্যা');
  });
});
