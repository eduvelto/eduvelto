// Eduvelto — Receipt Maker (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// A plain payment receipt: payer, receiver, date, amount and purpose.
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

export const receiptMakerSpec: GeneratedToolSpec = {
  slug: 'receipt-maker',
  category: 'utility',
  titleBn: 'রসিদ মেকার',
  titleEn: 'Receipt Maker',
  descriptionBn: 'নাম, তারিখ ও টাকার অঙ্ক বসিয়ে সুন্দর একটি রসিদ লিখুন ও কপি করুন।',
  descriptionEn: 'Enter the payer, date and amount to write a neat payment receipt you can copy and print.',
  crumbBn: 'রসিদ মেকার',
  crumbEn: 'Receipt Maker',
  relatedSlugs: ['invoice-generator', 'salary-net-pay-calculator', 'bank-emi-dps-fdr-calculator'],
  icon: 'receipt',
  keywords: [
    'receipt maker', 'payment receipt generator', 'money receipt online',
    'রসিদ মেকার', 'টাকার রসিদ', 'পেমেন্ট রসিদ তৈরি',
  ],
  sourceNote: {
    bn: 'সব তথ্য আপনার দেওয়া — কোনো বাইরের তথ্য ব্যবহার হয়নি (ডিসেম্বর ২০২৬)।',
    en: 'All details are yours — no outside data is used (December 2026).',
  },
  fields: [
    {
      key: 'payerName',
      kind: 'text',
      label: { bn: 'যিনি টাকা দিয়েছেন', en: 'Paid by' },
      placeholder: { bn: 'যেমন: আলী হাসান', en: 'e.g. Ali Hasan' },
      defaultText: 'আলী হাসান',
    },
    {
      key: 'receiverName',
      kind: 'text',
      label: { bn: 'যিনি টাকা নিয়েছেন', en: 'Received by' },
      placeholder: { bn: 'যেমন: এডুভেল্টো', en: 'e.g. Eduvelto' },
      defaultText: 'এডুভেল্টো',
    },
    {
      key: 'amount',
      kind: 'number',
      label: { bn: 'টাকার পরিমাণ (টাকা)', en: 'Amount (BDT)' },
      min: 1,
      max: 100000000,
      step: 100,
      defaultValue: 5000,
    },
    {
      key: 'receiptDate',
      kind: 'date',
      label: { bn: 'তারিখ', en: 'Date' },
      defaultText: '2026-12-03',
    },
    {
      key: 'purpose',
      kind: 'text',
      label: { bn: 'কী বাবদ', en: 'Purpose' },
      placeholder: { bn: 'যেমন: টিউশন ফি', en: 'e.g. Tuition fee' },
      defaultText: 'টিউশন ফি',
    },
  ],
  example: {
    inputs: { payerName: 'আলী হাসান', receiverName: 'এডুভেল্টো', amount: 5000, receiptDate: '2026-12-03', purpose: 'টিউশন ফি' },
    headline: '৳5,000',
  },
  compute: (inputs) => {
    const payer = textField(inputs.payerName);
    const receiver = textField(inputs.receiverName);
    const purpose = textField(inputs.purpose);
    const amount = num(inputs.amount);
    if (payer === null || receiver === null || purpose === null) {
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
    if (!Number.isFinite(amount) || amount < 1 || amount > 100000000) {
      return {
        ok: false,
        error: {
          bn: 'টাকার পরিমাণ ১ থেকে ১০,০০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'The amount must be between ৳1 and ৳100,000,000.',
        },
      };
    }
    // A receipt must show the exact amount: more than paisa (2dp)
    // precision previously rounded silently, e.g. ৳100.999 -> ৳101.
    if (Math.abs(amount * 100 - Math.round(amount * 100)) > 0.0001) {
      return {
        ok: false,
        error: {
          bn: 'টাকার অঙ্ক পয়সা পর্যন্ত (দশমিকের পর সর্বোচ্চ ২ ঘর) বসান।',
          en: 'Enter the amount to the paisa (at most 2 decimal places).',
        },
      };
    }
    const copyText = [
      'RECEIPT',
      `Received from: ${payer}`,
      `Amount: ৳${fmt(amount)}`,
      `Date: ${date}`,
      `Purpose: ${purpose}`,
      `Received by: ${receiver}`,
    ].join('\n');
    return {
      ok: true,
      headline: `৳${fmt(amount)}`,
      headlineLabel: { bn: 'রসিদের টাকা', en: 'Receipt amount' },
      tiles: [
        { label: { bn: 'যিনি দিয়েছেন', en: 'Paid by' }, value: payer },
        { label: { bn: 'যিনি নিয়েছেন', en: 'Received by' }, value: receiver },
        { label: { bn: 'তারিখ', en: 'Date' }, value: date },
        { label: { bn: 'কী বাবদ', en: 'Purpose' }, value: purpose },
      ],
      note: {
        bn: 'কপি বোতামে রসিদের পুরো লেখা কপি হয় — চাইলে খাতায় লিখে বা প্রিন্ট করে নিন। বড় অঙ্কের লেনদেনে রসিদে স্বাক্ষর রাখা ভালো।',
        en: 'The copy button copies the full receipt text — write it in a ledger or print it. For large payments, keep a signature on the receipt.',
      },
      copyText,
    };
  },
};
