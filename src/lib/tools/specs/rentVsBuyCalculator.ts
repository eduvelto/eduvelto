// Eduvelto — Rent vs Buy Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Total cost over the same period: renting = rent × months; buying =
// down payment + EMI × months + maintenance × months, with the EMI
// from the standard formula EMI = P × r × (1+r)^n ÷ ((1+r)^n − 1).
// The cheaper side and the monthly difference are shown. Note: this
// compares cash outgo only — it does not count the home's value as
// an asset you keep after buying.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth21B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return (n === 0 ? 0 : n).toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const rentVsBuyCalculatorSpec: GeneratedToolSpec = {
  slug: 'rent-vs-buy-calculator',
  category: 'finance',
  titleBn: 'ভাড়া বনাম কেনা ক্যালকুলেটর',
  titleEn: 'Rent vs Buy Calculator',
  descriptionBn: 'একই সময়ে ভাড়া থাকা আর বাড়ি কেনার মোট খরচ তুলনা করে কোনটি সস্তা, তা দেখুন।',
  descriptionEn: 'Compare the total cost of renting versus buying a home over the same period and see which is cheaper.',
  crumbBn: 'ভাড়া বনাম কেনা',
  crumbEn: 'Rent vs Buy',
  relatedSlugs: ['mortgage-calculator', 'down-payment-calculator', 'loan-emi-calculator'],
  icon: 'home',
  keywords: [
    'rent vs buy calculator', 'should i rent or buy', 'buying vs renting cost',
    'ভাড়া বনাম কেনা ক্যালকুলেটর', 'বাড়ি কেনা না ভাড়া', 'ভাড়া নাকি কেনা',
  ],
  sourceNote: {
    bn: 'সূত্র: মানক EMI সূত্র; কেনার খরচ = ডাউন পেমেন্ট + EMI + রক্ষণাবেক্ষণ (ডিসেম্বর ২০২৬)।',
    en: 'Formula: the standard EMI formula; buying cost = down payment + EMI + maintenance (December 2026).',
  },
  fields: [
    {
      key: 'rent',
      kind: 'number',
      label: { bn: 'মাসিক ভাড়া (৳)', en: 'Monthly rent (৳)' },
      min: 0,
      step: 1,
      defaultValue: 25000,
    },
    {
      key: 'price',
      kind: 'number',
      label: { bn: 'বাড়ির দাম (৳)', en: 'Home price (৳)' },
      min: 0,
      step: 1,
      defaultValue: 5000000,
    },
    {
      key: 'downPct',
      kind: 'number',
      label: { bn: 'ডাউন পেমেন্ট (%)', en: 'Down payment (%)' },
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 20,
    },
    {
      key: 'rate',
      kind: 'number',
      label: { bn: 'ঋণের বার্ষিক সুদ (%)', en: 'Loan annual rate (%)' },
      min: 0,
      max: 100,
      step: 0.1,
      defaultValue: 12,
    },
    {
      key: 'tenure',
      kind: 'number',
      label: { bn: 'ঋণের মেয়াদ (বছর)', en: 'Loan tenure (years)' },
      min: 1,
      max: 40,
      step: 1,
      defaultValue: 20,
    },
    {
      key: 'maintenance',
      kind: 'number',
      label: { bn: 'মাসিক রক্ষণাবেক্ষণ (৳)', en: 'Monthly maintenance (৳)' },
      min: 0,
      step: 1,
      defaultValue: 3000,
    },
    {
      key: 'years',
      kind: 'number',
      label: { bn: 'তুলনার সময়কাল (বছর)', en: 'Comparison period (years)' },
      min: 1,
      max: 40,
      step: 1,
      defaultValue: 5,
    },
  ],
  example: { inputs: { rent: 25000, price: 5000000, downPct: 20, rate: 12, tenure: 20, maintenance: 3000, years: 5 }, headline: '৳38,710.11' },
  compute: (inputs) => {
    const rent = num(inputs.rent);
    const price = num(inputs.price);
    const downPct = num(inputs.downPct);
    const rate = num(inputs.rate);
    const tenure = num(inputs.tenure);
    const maintenance = num(inputs.maintenance);
    const years = num(inputs.years);
    if (
      !Number.isFinite(rent) || !Number.isFinite(price) || !Number.isFinite(downPct) ||
      !Number.isFinite(rate) || !Number.isFinite(tenure) || !Number.isFinite(maintenance) ||
      !Number.isFinite(years)
    ) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter all the numbers correctly.',
        },
      };
    }
    if (rent < 0 || price <= 0 || maintenance < 0) {
      return {
        ok: false,
        error: {
          bn: 'বাড়ির দাম ০-এর বেশি হতে হবে; ভাড়া ও রক্ষণাবেক্ষণ ০ বা তার বেশি হতে হবে।',
          en: 'The home price must be greater than 0; rent and maintenance must be 0 or more.',
        },
      };
    }
    if (downPct < 0 || downPct > 100) {
      return {
        ok: false,
        error: {
          bn: 'ডাউন পেমেন্ট ০% থেকে ১০০%-এর মধ্যে হতে হবে।',
          en: 'The down payment must be between 0% and 100%.',
        },
      };
    }
    if (rate < 0 || rate > 100) {
      return {
        ok: false,
        error: {
          bn: 'সুদের হার ০% থেকে ১০০%-এর মধ্যে হতে হবে।',
          en: 'The interest rate must be between 0% and 100%.',
        },
      };
    }
    if (!Number.isInteger(tenure) || !Number.isInteger(years) || tenure < 1 || tenure > 40 || years < 1 || years > 40) {
      return {
        ok: false,
        error: {
          bn: 'মেয়াদ ও তুলনার সময়কাল ১ থেকে ৪০ বছরের মধ্যে হতে হবে।',
          en: 'The tenure and comparison period must be between 1 and 40 years.',
        },
      };
    }
    const months = years * 12;
    const downPayment = (price * downPct) / 100;
    const loan = price - downPayment;
    const r = rate / 12 / 100;
    const n = tenure * 12;
    let emi: number;
    if (r === 0) {
      emi = loan / n;
    } else {
      const f = Math.pow(1 + r, n);
      emi = (loan * r * f) / (f - 1);
    }
    const rentCost = rent * months;
    // EMI is only paid while the loan runs — not for the whole
    // comparison period when that is longer than the tenure.
    const emiMonths = Math.min(months, n);
    const buyCost = downPayment + emi * emiMonths + maintenance * months;
    if (!Number.isFinite(emi) || !Number.isFinite(buyCost) || !Number.isFinite(rentCost)) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter all the numbers correctly.',
        },
      };
    }
    // An exact tie is neither side cheaper — say so instead of
    // labelling renting the winner with a ৳0 saving (depth21B).
    const equal = rentCost === buyCost;
    const rentCheaper = rentCost < buyCost;
    const monthlySaving = Math.abs(rentCost - buyCost) / months;
    return {
      ok: true,
      headline: `৳${fmt(monthlySaving)}`,
      headlineLabel: equal
        ? { bn: 'দুটোতেই মাসিক খরচ সমান', en: 'Both cost the same per month' }
        : rentCheaper
          ? { bn: 'ভাড়া থাকলে মাসে বাঁচে', en: 'Monthly saving by renting' }
          : { bn: 'কিনলে মাসে বাঁচে', en: 'Monthly saving by buying' },
      tiles: [
        { label: { bn: 'ভাড়ার মোট খরচ', en: 'Total rent cost' }, value: `৳${fmt(rentCost)}` },
        { label: { bn: 'কেনার মোট খরচ', en: 'Total buying cost' }, value: `৳${fmt(buyCost)}` },
        { label: { bn: 'মাসিক EMI', en: 'Monthly EMI' }, value: `৳${fmt(emi)}` },
        {
          label: { bn: 'সস্তা উপায়', en: 'Cheaper option' },
          value: equal ? 'সমান / Equal' : rentCheaper ? 'ভাড়া / Renting' : 'কেনা / Buying',
        },
      ],
      note: {
        bn: 'এই তুলনায় শুধু নগদ খরচ ধরা হয়েছে — বাড়ির মালিকানার মূল্য ধরা হয়নি। কেনা মানে সম্পদ গড়া, ভাড়া মানে শুধু খরচ; সিদ্ধান্ত নেওয়ার সময় দুটোই ভাবুন।',
        en: 'This compares cash outgo only — it does not count the home’s value as an asset you keep. Buying builds an asset, renting is pure cost; weigh both when you decide.',
      },
      copyText: equal
        ? `Rent vs buy over ${fmt(years)} years: rent ৳${fmt(rentCost)} vs buy ৳${fmt(buyCost)} — both cost the same`
        : `Rent vs buy over ${fmt(years)} years: rent ৳${fmt(rentCost)} vs buy ৳${fmt(buyCost)} — ${rentCheaper ? 'renting' : 'buying'} is cheaper by ৳${fmt(monthlySaving)}/month`,
    };
  },
};
