// Eduvelto — Shared Electricity Bill Splitter (generated tool, 17 Dec 2026).
//
// Splits one total bill (the amount on the bill, entered by the user —
// no tariff is stated here) among people either in proportion to
// their sub-meter units or in equal shares. Shares are rounded to
// the paisa by the largest-remainder method, so the parts always add
// up exactly to the total bill.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth23B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtTrim(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth23B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

/** Split totalPaisa by weights; largest remainder keeps the sum exact. */
function splitPaisa(totalPaisa: number, weights: number[]): number[] {
  const weightSum = weights.reduce((sum, w) => sum + w, 0);
  const raw = weights.map((w) => (totalPaisa * w) / weightSum);
  const shares = raw.map((v) => Math.floor(v));
  let remainder = totalPaisa - shares.reduce((sum, v) => sum + v, 0);
  const order = raw
    .map((v, i) => ({ i, frac: v - Math.floor(v) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (const { i } of order) {
    if (remainder <= 0) break;
    shares[i] += 1;
    remainder -= 1;
  }
  return shares;
}

export const sharedElectricityBillSplitterSpec: GeneratedToolSpec = {
  slug: 'shared-electricity-bill-splitter',
  category: 'utility',
  titleBn: 'যৌথ বিদ্যুৎ বিল ভাগ ক্যালকুলেটর',
  titleEn: 'Shared Electricity Bill Splitter',
  descriptionBn: 'একটি মোট বিদ্যুৎ বিল সাব-মিটারের ইউনিট অনুযায়ী অনুপাতে, অথবা সবার মধ্যে সমান ভাগে ভাগ করে কার কত দিতে হবে বের করুন।',
  descriptionEn: 'Split one total electricity bill by each person’s sub-meter units, or in equal shares, so every part adds up to the bill.',
  crumbBn: 'বিল ভাগ',
  crumbEn: 'Bill Splitter',
  relatedSlugs: ['electricity-bill-calculator', 'electricity-unit-calculator', 'expense-splitter'],
  icon: 'bolt',
  keywords: [
    'shared electricity bill splitter', 'split electricity bill by sub meter',
    'electricity bill share calculator', 'যৌথ বিদ্যুৎ বিল ভাগ',
    'সাব মিটার অনুযায়ী বিল ভাগ', 'বিদ্যুৎ বিল কার কত',
  ],
  sourceNote: {
    bn: 'মোট বিলের অঙ্ক আপনার বিল থেকে বসান — এখানে কোনো বিদ্যুতের দর ধরা হয়নি (ডিসেম্বর ২০২৬)।',
    en: 'Enter the total from your own bill — no electricity tariff is assumed here (December 2026).',
  },
  fields: [
    {
      key: 'totalBill',
      kind: 'number',
      label: { bn: 'মোট বিল (টাকা)', en: 'Total bill (taka)' },
      min: 0,
      max: 10000000,
      step: 1,
      defaultValue: 3000,
    },
    {
      key: 'mode',
      kind: 'select',
      label: { bn: 'ভাগের নিয়ম', en: 'How to split' },
      options: [
        { value: 'units', label: { bn: 'সাব-মিটারের ইউনিট অনুযায়ী', en: 'By sub-meter units' } },
        { value: 'equal', label: { bn: 'সবার সমান ভাগ', en: 'Equal shares' } },
      ],
    },
    {
      key: 'unitsList',
      kind: 'textarea',
      label: { bn: 'প্রত্যেকের ইউনিট (কমা দিয়ে আলাদা করুন)', en: 'Each person’s units (separate with commas)' },
      hint: {
        bn: 'শুধু ইউনিট অনুযায়ী ভাগের জন্য। যেমন: 120, 80, 100 — বাংলা অঙ্কেও লেখা যায়।',
        en: 'Only for the by-units split. For example: 120, 80, 100 — Bangla digits work too.',
      },
      defaultText: '120, 80, 100',
      placeholder: { bn: '120, 80, 100', en: '120, 80, 100' },
    },
    {
      key: 'personCount',
      kind: 'number',
      label: { bn: 'লোকসংখ্যা (সমান ভাগের জন্য)', en: 'Number of people (for equal shares)' },
      min: 1,
      max: 100,
      step: 1,
      defaultValue: 3,
    },
  ],
  // Hand-check: bill 3,000 taka, units 120+80+100 = 300, so each
  // unit carries 10 taka: shares 1,200 / 800 / 1,000, sum 3,000.
  example: {
    inputs: { totalBill: 3000, mode: 'units', unitsList: '120, 80, 100', personCount: 3 },
    headline: '৳3,000.00',
  },
  compute: (inputs) => {
    const totalBill = num(inputs.totalBill);
    const mode = typeof inputs.mode === 'string' ? inputs.mode : inputs.mode == null ? 'units' : '';
    if (!Number.isFinite(totalBill) || totalBill <= 0 || totalBill > 10000000) {
      return {
        ok: false,
        error: {
          bn: 'মোট বিল শূন্যের বেশি হতে হবে।',
          en: 'The total bill must be above zero.',
        },
      };
    }
    // Only the two real modes: anything else (including prototype-chain
    // strings) is rejected, never silently treated as by-units (depth23B).
    if (mode !== 'units' && mode !== 'equal') {
      return {
        ok: false,
        error: {
          bn: 'ভাগের নিয়ম বেছে নিন — ইউনিট অনুযায়ী বা সমান ভাগ।',
          en: 'Choose how to split — by units or in equal shares.',
        },
      };
    }
    // The bill must be a whole number of paisa and at least 1 paisa:
    // a sub-paisa bill used to round to ৳0.00 with every share 0 (depth23B).
    const totalPaisa = Math.round(totalBill * 100);
    if (totalPaisa < 1 || Math.abs(totalBill * 100 - totalPaisa) > 1e-6) {
      return {
        ok: false,
        error: {
          bn: 'মোট বিল কমপক্ষে ১ পয়সা এবং পয়সা পর্যন্ত নির্ভুল অঙ্কে লিখুন।',
          en: 'Enter the total bill to the nearest paisa, at least 1 paisa.',
        },
      };
    }
    let weights: number[];
    let weightLabels: { bn: string; en: string }[];
    if (mode === 'equal') {
      const people = num(inputs.personCount);
      if (!Number.isFinite(people) || !Number.isInteger(people) || people < 1 || people > 100) {
        return {
          ok: false,
          error: {
            bn: 'লোকসংখ্যা ১ থেকে ১০০-এর মধ্যে পূর্ণ সংখ্যা হতে হবে।',
            en: 'The number of people must be a whole number from 1 to 100.',
          },
        };
      }
      weights = Array.from({ length: people }, () => 1);
      weightLabels = weights.map(() => ({ bn: 'সমান ভাগ', en: 'equal share' }));
    } else {
      const rawList = inputs.unitsList;
      const text = typeof rawList === 'string' || typeof rawList === 'number' ? String(rawList) : '';
      const parts = text.split(/[\s,;]+/).filter((p) => p !== '');
      // parseLocalizedNumber accepts Bangla digits and rejects hex or
      // other Number() quirks such as "0x10" (depth23B).
      const units = parts.map((p) => parseLocalizedNumber(p) ?? Number.NaN);
      if (
        parts.length === 0 || parts.length > 100
        || !units.every((u) => Number.isFinite(u) && u >= 0 && u <= 1000000)
      ) {
        return {
          ok: false,
          error: {
            bn: 'প্রত্যেকের ইউনিট কমা দিয়ে আলাদা করে লিখুন — ঋণাত্মক সংখ্যা চলবে না।',
            en: 'Write each person’s units separated by commas — negative numbers are not accepted.',
          },
        };
      }
      if (units.reduce((sum, u) => sum + u, 0) <= 0) {
        return {
          ok: false,
          error: {
            bn: 'মোট ইউনিট শূন্যের বেশি হতে হবে — সবাই শূন্য ইউনিট হলে অনুপাতে ভাগ করা যায় না।',
            en: 'Total units must be above zero — with all-zero units there is nothing to split by.',
          },
        };
      }
      weights = units;
      weightLabels = units.map((u) => ({
        bn: `${fmtTrim(u)} ইউনিট`,
        en: `${fmtTrim(u)} units`,
      }));
    }
    const sharesPaisa = splitPaisa(totalPaisa, weights);
    const shares = sharesPaisa.map((p) => p / 100);
    const totalUnits = mode === 'equal' ? null : weights.reduce((sum, w) => sum + w, 0);
    return {
      ok: true,
      headline: `৳${fmt(totalPaisa / 100)}`,
      headlineLabel: {
        bn: `${weights.length} জনের মধ্যে ভাগ করা মোট বিল`,
        en: `Total bill split among ${weights.length} people`,
      },
      tiles: shares.map((share, i) => ({
        label: {
          bn: `${i + 1} নম্বর ব্যক্তি (${weightLabels[i].bn})`,
          en: `Person ${i + 1} (${weightLabels[i].en})`,
        },
        value: `৳${fmt(share)}`,
      })),
      note: {
        bn: totalUnits !== null
          ? `মোট ${fmtTrim(totalUnits)} ইউনিটে প্রতি ইউনিটে পড়েছে প্রায় ৳${fmtTrim(totalBill / totalUnits)}। পয়সা পর্যন্ত হিসাব মেলাতে বড় ভগ্নাংশ যাদের, তাদের ভাগে এক পয়সা করে যোগ হয়েছে — সব ভাগ যোগ করলে ঠিক মোট বিলই হয়। কারও ইউনিট শূন্য হলে তার ভাগ শূন্য; মিটার ভাড়ার মতো নির্দিষ্ট খরচ আলাদা করে ভাগ করতে চাইলে সমান ভাগের নিয়ম ব্যবহার করুন।`
          : 'পয়সা পর্যন্ত হিসাব মেলাতে বড় ভগ্নাংশ যাদের, তাদের ভাগে এক পয়সা করে যোগ হয়েছে — সব ভাগ যোগ করলে ঠিক মোট বিলই হয়।',
        en: totalUnits !== null
          ? `Across ${fmtTrim(totalUnits)} units that is about ৳${fmtTrim(totalBill / totalUnits)} per unit. Shares are rounded to the paisa by largest remainder, so they add up exactly to the total bill. A person with zero units pays zero; use equal shares if fixed charges such as meter rent should be shared by everyone.`
          : 'Shares are rounded to the paisa by largest remainder, so they add up exactly to the total bill.',
      },
      copyText: [
        `Electricity bill split: total ৳${fmt(totalPaisa / 100)} among ${weights.length} people`,
        ...shares.map((share, i) => `Person ${i + 1} (${weightLabels[i].en}): ৳${fmt(share)}`),
      ].join('\n'),
    };
  },
};
