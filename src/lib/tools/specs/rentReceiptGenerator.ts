// Eduvelto — Rent Receipt Generator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// A house-rent receipt: tenant, landlord, rent month, amount and date.
// All figures are user-entered, so no external source applies.
import type { GeneratedToolSpec } from './types';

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
    const tenant = String(inputs.tenantName ?? '').trim() || '—';
    const landlord = String(inputs.landlordName ?? '').trim() || '—';
    const month = String(inputs.rentMonth ?? '').trim() || '—';
    const amount = Number(inputs.amount);
    const date = String(inputs.receiptDate ?? '').trim() || '—';
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    const dateValid = dateMatch !== null && (() => {
      const d = new Date(Date.UTC(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3])));
      return d.getUTCFullYear() === Number(dateMatch[1])
        && d.getUTCMonth() === Number(dateMatch[2]) - 1
        && d.getUTCDate() === Number(dateMatch[3]);
    })();
    if (date !== '—' && !dateValid) {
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
