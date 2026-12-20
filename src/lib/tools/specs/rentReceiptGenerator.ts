// Eduvelto — Rent Receipt Generator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// A house-rent receipt: tenant, landlord, rent month, amount and date.
// All figures are user-entered, so no external source applies.
import type { GeneratedToolSpec } from './types';

import { normalizeBanglaDigits, parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth21A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

/**
 * Single-line receipt text (depth21A): whitespace/newlines collapse to
 * one space so a pasted newline cannot forge extra receipt lines in
 * the copied text; a non-string value is invalid (null), blank is '—'.
 */
function textField(value: unknown): string | null {
  if (value === undefined || value === null) return '—';
  if (typeof value !== 'string') return null;
  return value.replace(/\s+/g, ' ').trim() || '—';
}

/** Calendar check that also accepts years 0000–0099 (Date.UTC maps them to the 1900s). */
function isValidDate(date: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return false;
  const d = new Date(0);
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCFullYear(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getUTCFullYear() === Number(m[1])
    && d.getUTCMonth() === Number(m[2]) - 1
    && d.getUTCDate() === Number(m[3]);
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const rentReceiptGeneratorSpec: GeneratedToolSpec = {
  slug: 'rent-receipt-generator',
  category: 'utility',
  titleBn: 'বাড়ি ভাড়ার রসিদ জেনারেটর',
  titleEn: 'Rent Receipt Generator',
  descriptionBn: 'ভাড়াটিয়া, বাড়িওয়ালা, মাস ও ভাড়া বসিয়ে বাড়ি ভাড়ার রসিদ তৈরি করুন।',
  descriptionEn: 'Enter the tenant, landlord, month and rent to generate a house-rent receipt you can copy.',
  crumbBn: 'ভাড়ার রসিদ',
  crumbEn: 'Rent Receipt',
  relatedSlugs: ['invoice-generator', 'rent-vs-buy-calculator', 'salary-net-pay-calculator'],
  icon: 'penSign',
  keywords: [
    'rent receipt generator', 'house rent receipt', 'monthly rent receipt maker',
    'বাড়ি ভাড়ার রসিদ', 'ভাড়ার রসিদ তৈরি', 'মাসিক ভাড়ার রসিদ',
  ],
  sourceNote: {
    bn: 'সব তথ্য আপনার দেওয়া — কোনো বাইরের তথ্য ব্যবহার হয়নি (ডিসেম্বর ২০২৬)।',
    en: 'All details are yours — no outside data is used (December 2026).',
  },
  fields: [
    {
      key: 'tenantName',
      kind: 'text',
      label: { bn: 'ভাড়াটিয়ার নাম', en: 'Tenant name' },
      placeholder: { bn: 'যেমন: রহিম উদ্দিন', en: 'e.g. Rahim Uddin' },
      defaultText: 'রহিম উদ্দিন',
    },
    {
      key: 'landlordName',
      kind: 'text',
      label: { bn: 'বাড়িওয়ালার নাম', en: 'Landlord name' },
      placeholder: { bn: 'যেমন: করিম মিয়া', en: 'e.g. Karim Mia' },
      defaultText: 'করিম মিয়া',
    },
    {
      key: 'rentMonth',
      kind: 'text',
      label: { bn: 'কোন মাসের ভাড়া', en: 'Rent month' },
      placeholder: { bn: 'যেমন: ডিসেম্বর ২০২৬', en: 'e.g. December 2026' },
      defaultText: 'ডিসেম্বর ২০২৬',
    },
    {
      key: 'amount',
      kind: 'number',
      label: { bn: 'মাসিক ভাড়া (টাকা)', en: 'Monthly rent (BDT)' },
      min: 1,
      max: 10000000,
      step: 100,
      defaultValue: 12000,
    },
    {
      key: 'receiptDate',
      kind: 'date',
      label: { bn: 'তারিখ', en: 'Date' },
      defaultText: '2026-12-03',
    },
  ],
  example: {
    inputs: { tenantName: 'রহিম উদ্দিন', landlordName: 'করিম মিয়া', rentMonth: 'ডিসেম্বর ২০২৬', amount: 12000, receiptDate: '2026-12-03' },
    headline: '৳12,000',
  },
  compute: (inputs) => {
    const tenant = textField(inputs.tenantName);
    const landlord = textField(inputs.landlordName);
    const month = textField(inputs.rentMonth);
    const amount = num(inputs.amount);
    if (tenant === null || landlord === null || month === null) {
      return {
        ok: false,
        error: {
          bn: 'রসিদের তথ্য ঠিকভাবে বসান।',
          en: 'Enter the receipt details correctly.',
        },
      };
    }
    const rawDate = inputs.receiptDate;
    const date = typeof rawDate === 'string'
      ? normalizeBanglaDigits(rawDate.trim()) || '—'
      : rawDate === undefined || rawDate === null ? '—' : '';
    if (date !== '—' && !isValidDate(date)) {
      return {
        ok: false,
        error: {
          bn: 'তারিখ ঠিকভাবে বসান।',
          en: 'Enter a valid date.',
        },
      };
    }
    if (!Number.isFinite(amount) || amount < 1 || amount > 10000000) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক ভাড়া ১ থেকে ১,০০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'The monthly rent must be between ৳1 and ৳10,000,000.',
        },
      };
    }
    // A receipt must show the exact amount: more than paisa (2dp)
    // precision previously rounded silently, e.g. ৳12,000.555 -> ৳12,000.56.
    if (Math.abs(amount * 100 - Math.round(amount * 100)) > 0.0001) {
      return {
        ok: false,
        error: {
          bn: 'ভাড়ার অঙ্ক পয়সা পর্যন্ত (দশমিকের পর সর্বোচ্চ ২ ঘর) বসান।',
          en: 'Enter the rent to the paisa (at most 2 decimal places).',
        },
      };
    }
    const copyText = [
      'HOUSE RENT RECEIPT',
      `Received from: ${tenant}`,
      `Amount: ৳${fmt(amount)}`,
      `Rent for the month of: ${month}`,
      `Date: ${date}`,
      `Received by: ${landlord}`,
    ].join('\n');
    return {
      ok: true,
      headline: `৳${fmt(amount)}`,
      headlineLabel: { bn: 'মাসিক ভাড়া', en: 'Monthly rent' },
      tiles: [
        { label: { bn: 'ভাড়াটিয়া', en: 'Tenant' }, value: tenant },
        { label: { bn: 'বাড়িওয়ালা', en: 'Landlord' }, value: landlord },
        { label: { bn: 'কোন মাসের ভাড়া', en: 'Rent month' }, value: month },
        { label: { bn: 'তারিখ', en: 'Date' }, value: date },
      ],
      note: {
        bn: 'প্রতি মাসের ভাড়ার রসিদ আলাদা করে রাখুন — ভাড়া নিয়ে বিরোধ হলে এটাই প্রমাণ। বাড়িওয়ালার স্বাক্ষর থাকলে রসিদ আরও জোরালো হয়।',
        en: 'Keep a separate receipt for every month’s rent — it is your proof if a dispute arises. A landlord’s signature makes it stronger.',
      },
      copyText,
    };
  },
};
