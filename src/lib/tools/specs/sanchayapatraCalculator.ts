// Eduvelto — Sanchayapatra Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Sanchayapatra profit is SIMPLE interest: profit = P × r × t, where r is
// the yearly rate for the scheme and t the term in years. Rates checked
// 3 Dec 2026 (Finance Division notification, reported by The Daily Star /
// Prothom Alo / Dhaka Tribune; checked against orthoneeti.com and
// inqilabbd.com): Jul–Dec 2026, up to ৳7.5 lakh — 5-year Bangladesh
// 11.83%, 3-monthly profit 11.82%, Paribar 11.93%, Pensioner 11.98%.
// Above ৳7.5 lakh the rate is slightly lower (11.80% / 11.77%).
// From Jul 2026, 10% source tax is cut from every profit payment and now
// counts as advance tax; Pensioner certificates are exempt from source
// tax up to ৳5 lakh. Rates are fixed on the day of purchase and reviewed
// every six months — this tool labels them indicative.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth21C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21C).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

type Scheme = { rateLow: number; rateHigh: number; years: number; payBn: string; payEn: string };

const SCHEMES: Record<string, Scheme> = {
  'five-year': { rateLow: 11.83, rateHigh: 11.8, years: 5, payBn: 'মেয়াদ শেষে একবারে', payEn: 'Once at maturity' },
  'three-monthly': { rateLow: 11.82, rateHigh: 11.77, years: 3, payBn: 'প্রতি ৩ মাসে', payEn: 'Every 3 months' },
  paribar: { rateLow: 11.93, rateHigh: 11.8, years: 5, payBn: 'প্রতি মাসে', payEn: 'Every month' },
  pensioner: { rateLow: 11.98, rateHigh: 11.8, years: 5, payBn: 'প্রতি ৩ মাসে', payEn: 'Every 3 months' },
};

export const sanchayapatraCalculatorSpec: GeneratedToolSpec = {
  slug: 'sanchayapatra-calculator',
  category: 'finance',
  titleBn: 'সঞ্চয়পত্র মুনাফা ক্যালকুলেটর',
  titleEn: 'Sanchayapatra Profit Calculator',
  descriptionBn: 'সঞ্চয়পত্রের ধরন ও জমা টাকা বসিয়ে মেয়াদ শেষে কত মুনাফা পাবেন, কর কেটে তা দেখুন।',
  descriptionEn: 'Pick a Sanchayapatra scheme and amount to see your profit at maturity after the source tax.',
  crumbBn: 'সঞ্চয়পত্র মুনাফা',
  crumbEn: 'Sanchayapatra Profit',
  relatedSlugs: ['income-tax-calculator', 'savings-goal-calculator', 'zakat-calculator'],
  icon: 'landmark',
  keywords: [
    'sanchayapatra calculator', 'sanchayapatra profit rate 2026', 'savings certificate bangladesh',
    'সঞ্চয়পত্র ক্যালকুলেটর', 'সঞ্চয়পত্র মুনাফা', 'সঞ্চয়পত্র সুদ হিসাব',
  ],
  sourceNote: {
    bn: 'হার: অভ্যন্তরীণ সম্পদ বিভাগের বিজ্ঞপ্তি (২ জুলাই ২০২৬), জুলাই–ডিসেম্বর ২০২৬ (৫ বছর ১১.৮৩%, ৩ মাস অন্তর ১১.৮২%, পরিবার ১১.৯৩%, পেনশনার ১১.৯৮% — মোট বিনিয়োগ ৭.৫ লাখ পর্যন্ত; তার বেশি হলে পুরো অঙ্কে কম হার)। ধাপ সব স্কিম মিলিয়ে মোট বিনিয়োগের উপর; মুনাফায় ১০% উৎসে কর। হার বদলাতে পারে, কেনার আগে মিলিয়ে নিন।',
    en: 'Rates: Internal Resources Division notice (2 July 2026), Jul–Dec 2026 (5-year 11.83%, 3-monthly 11.82%, Paribar 11.93%, Pensioner 11.98% — total investment up to ৳7.5 lakh; above that the lower rate applies to the whole amount). The tier is on total investment across all schemes; 10% source tax on profit. Rates can change — check before buying.',
  },
  fields: [
    {
      key: 'scheme',
      kind: 'select',
      label: { bn: 'সঞ্চয়পত্রের ধরন', en: 'Sanchayapatra scheme' },
      options: [
        { value: 'five-year', label: { bn: '৫ বছর মেয়াদি বাংলাদেশ (১১.৮৩%)', en: '5-year Bangladesh (11.83%)' } },
        { value: 'three-monthly', label: { bn: '৩ মাস অন্তর মুনাফাভিত্তিক (১১.৮২%)', en: '3-monthly profit (11.82%)' } },
        { value: 'paribar', label: { bn: 'পরিবার (১১.৯৩%)', en: 'Paribar (11.93%)' } },
        { value: 'pensioner', label: { bn: 'পেনশনার (১১.৯৮%)', en: 'Pensioner (11.98%)' } },
      ],
    },
    {
      key: 'amount',
      kind: 'number',
      label: { bn: 'জমার পরিমাণ (টাকা)', en: 'Investment amount (BDT)' },
      min: 10000,
      max: 3000000,
      step: 10000,
      defaultValue: 100000,
    },
  ],
  example: { inputs: { scheme: 'five-year', amount: 100000 }, headline: '৳53,235' },
  compute: (inputs) => {
    // Own-key lookup only: 'constructor'/'__proto__'/'toString' used
    // to pass through the prototype chain and crash compute()
    // (depth21C).
    const schemeKey = typeof inputs.scheme === 'string' ? inputs.scheme : '';
    const amount = num(inputs.amount);
    const scheme = Object.prototype.hasOwnProperty.call(SCHEMES, schemeKey)
      ? SCHEMES[schemeKey]
      : undefined;
    if (!scheme || !Number.isFinite(amount)) {
      return {
        ok: false,
        error: {
          bn: 'সঞ্চয়পত্রের ধরন ও জমার পরিমাণ ঠিকভাবে বসান।',
          en: 'Choose the scheme and enter the investment amount correctly.',
        },
      };
    }
    if (!Number.isInteger(amount)) {
      return {
        ok: false,
        error: {
          bn: 'জমার পরিমাণ পূর্ণ টাকায় বসান।',
          en: 'Enter the investment amount in whole taka.',
        },
      };
    }
    if (amount < 10000) {
      return {
        ok: false,
        error: {
          bn: 'জমার পরিমাণ কমপক্ষে ১০,০০০ টাকা হতে হবে।',
          en: 'The investment amount must be at least ৳10,000.',
        },
      };
    }
    if (amount > 3000000) {
      return {
        ok: false,
        error: {
          bn: 'এক নামে সঞ্চয়পত্রের সীমা ৩০ লাখ টাকা।',
          en: 'The limit for Sanchayapatra in one name is ৳30 lakh.',
        },
      };
    }
    // Higher slab above ৳7.5 lakh gets the slightly lower rate.
    const rate = amount <= 750000 ? scheme.rateLow : scheme.rateHigh;
    // Simple interest — Sanchayapatra profit does not compound.
    const grossProfit = amount * (rate / 100) * scheme.years;
    // Pensioner certificates: no source tax up to ৳5 lakh; otherwise 10%.
    const taxRate = schemeKey === 'pensioner' && amount <= 500000 ? 0 : 10;
    const tax = grossProfit * (taxRate / 100);
    const netProfit = grossProfit - tax;
    const totalReceived = amount + netProfit;
    const periods = schemeKey === 'paribar' ? scheme.years * 12 : schemeKey === 'five-year' ? 0 : scheme.years * 4;
    const periodic = periods > 0 ? netProfit / periods : 0;
    return {
      ok: true,
      headline: `৳${fmt(netProfit)}`,
      headlineLabel: { bn: 'মোট মুনাফা (কর পর)', en: 'Total profit (after tax)' },
      tiles: [
        { label: { bn: 'মোট মুনাফা (কর আগে)', en: 'Gross profit' }, value: `৳${fmt(grossProfit)}` },
        { label: { bn: 'কাটা কর', en: 'Source tax' }, value: `৳${fmt(tax)}` },
        { label: { bn: 'মেয়াদ শেষে মোট প্রাপ্য', en: 'Total received at maturity' }, value: `৳${fmt(totalReceived)}` },
        {
          label: { bn: 'নিয়মিত মুনাফা', en: 'Regular profit' },
          value: periods > 0 ? `৳${fmt(periodic)}` : `${scheme.payBn} / ${scheme.payEn}`,
        },
      ],
      note: {
        bn: `সঞ্চয়পত্রের মুনাফা সরল সুদে হিসাব হয়, চক্রবৃদ্ধি নয়। হার ${fmt(rate)}% — ৭.৫ লাখ টাকার বেশি জমায় হার কিছু কম হয়। মেয়াদের আগে ভাঙালে কম হারে মুনাফা মেলে। ${schemeKey === 'pensioner' ? 'পেনশনার সঞ্চয়পত্রে ৫ লাখ পর্যন্ত উৎসে কর নেই।' : ''}`,
        en: `Sanchayapatra profit is simple interest, not compound. The rate is ${fmt(rate)}% — investments above ৳7.5 lakh earn a slightly lower rate. Cashing in early pays a lower rate.${schemeKey === 'pensioner' ? ' Pensioner certificates pay no source tax up to ৳5 lakh.' : ''}`,
      },
      copyText: `Sanchayapatra (${schemeKey}, ${fmt(rate)}%, ${scheme.years} years): ৳${fmt(amount)} → gross profit ৳${fmt(grossProfit)}, tax ৳${fmt(tax)}, net profit ৳${fmt(netProfit)}, total received ৳${fmt(totalReceived)}.`,
    };
  },
};
