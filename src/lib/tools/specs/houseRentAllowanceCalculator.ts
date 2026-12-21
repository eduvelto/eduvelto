// Eduvelto — House Rent Allowance Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// House rent allowance = basic pay × area rate / 100. Under the
// National Pay Scale 2015 the rate depends on the posting area and the
// basic-pay slab — in Dhaka metro areas it runs 50–65% by slab (55%
// for basic pay of ৳16,001–35,500). The area rates used here are the
// commonly reported mid-slab rates; the exact rate comes from the pay
// fixation for the basic pay and posting.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth16A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const HRA_RATES: Record<string, number> = {
  dhaka: 55,
  'other-city': 45,
  district: 40,
  other: 35,
};

export const houseRentAllowanceCalculatorSpec: GeneratedToolSpec = {
  slug: 'house-rent-allowance-calculator',
  category: 'finance',
  titleBn: 'বাড়ি ভাড়া ভাতা ক্যালকুলেটর',
  titleEn: 'House Rent Allowance Calculator',
  descriptionBn: 'মূল বেতন ও কর্মস্থলের এলাকা বসিয়ে বাড়ি ভাড়া ভাতার পরিমাণ বের করুন।',
  descriptionEn: 'Enter basic pay and your posting area to work out the house rent allowance amount.',
  crumbBn: 'বাড়ি ভাড়া ভাতা',
  crumbEn: 'House Rent Allowance',
  relatedSlugs: ['salary-net-pay-calculator', 'rent-vs-buy-calculator', 'income-tax-calculator'],
  icon: 'home',
  keywords: [
    'house rent allowance calculator Bangladesh', 'HRA calculator government', 'house rent allowance rate',
    'বাড়ি ভাড়া ভাতা ক্যালকুলেটর', 'বাড়ি ভাড়া ভাতার হার',
  ],
  sourceNote: {
    bn: 'উৎস: জাতীয় বেতন স্কেল ২০১৫, অর্থ বিভাগ — ঢাকা মহানগর এলাকায় মূল বেতনের স্ল্যাব অনুযায়ী বাড়ি ভাড়া ভাতা ৫০-৬৫% (TBS, ১৯ সেপ্টেম্বর ২০২৬); ২০২৬ সালের নতুন বেতন কাঠামোয় হার বদলেছে, তাই চলতি হার মিলিয়ে নিন।',
    en: 'Source: National Pay Scale 2015, Finance Division — house rent allowance in Dhaka metro areas is 50–65% of basic pay by slab (TBS, 19 September 2026); the 2026 pay structure changed the rates, so confirm the current rate.',
  },
  fields: [
    {
      key: 'basicPay',
      kind: 'number',
      label: { bn: 'মূল বেতন (টাকা)', en: 'Basic pay (taka)' },
      min: 1000,
      max: 1000000,
      step: 1,
      defaultValue: 30000,
    },
    {
      key: 'area',
      kind: 'select',
      label: { bn: 'কর্মস্থলের এলাকা', en: 'Posting area' },
      options: [
        { value: 'dhaka', label: { bn: 'ঢাকা মহানগর এলাকা', en: 'Dhaka metro area' } },
        { value: 'other-city', label: { bn: 'অন্যান্য সিটি কর্পোরেশন এলাকা', en: 'Other city corporation area' } },
        { value: 'district', label: { bn: 'জেলা শহর', en: 'District town' } },
        { value: 'other', label: { bn: 'অন্যান্য এলাকা', en: 'Other areas' } },
      ],
    },
  ],
  example: { inputs: { basicPay: 30000, area: 'dhaka' }, headline: '৳16,500' },
  compute: (inputs) => {
    const basic = num(inputs.basicPay);
    const area = typeof inputs.area === 'string' ? inputs.area : '';
    const rate = Object.prototype.hasOwnProperty.call(HRA_RATES, area) ? HRA_RATES[area] : undefined;
    if (!Number.isFinite(basic) || rate === undefined) {
      return {
        ok: false,
        error: {
          bn: 'মূল বেতন ঠিকভাবে বসান ও কর্মস্থলের এলাকা বাছুন।',
          en: 'Enter the basic pay correctly and pick the posting area.',
        },
      };
    }
    if (basic < 1000 || basic > 1000000) {
      return {
        ok: false,
        error: {
          bn: 'মূল বেতন ১,০০০ থেকে ১০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'Basic pay must be between 1,000 and 1,000,000 taka.',
        },
      };
    }
    const hra = (basic * rate) / 100;
    return {
      ok: true,
      headline: `৳${fmt(hra)}`,
      headlineLabel: { bn: 'বাড়ি ভাড়া ভাতা', en: 'House rent allowance' },
      tiles: [
        { label: { bn: 'বাড়ি ভাড়া ভাতা', en: 'House rent allowance' }, value: `৳${fmt(hra)}` },
        { label: { bn: 'ভাতার হার', en: 'Allowance rate' }, value: `${fmt(rate)}%` },
        { label: { bn: 'মূল বেতন', en: 'Basic pay' }, value: `৳${fmt(basic)}` },
      ],
      note: {
        bn: '২০১৫ সালের বেতন স্কেলে ভাতার হার মূল বেতনের স্ল্যাব ও কর্মস্থলের এলাকা অনুযায়ী বদলায় — এখানে এলাকাভিত্তিক প্রচলিত হার ধরা হয়েছে। সরকারি বাসায় থাকলে এই ভাতা পাওয়া যায় না।',
        en: 'Under the 2015 pay scale the rate varies by basic-pay slab and posting area — the commonly reported area rates are used here. Employees living in government quarters do not receive this allowance.',
      },
      copyText: `House rent allowance: ৳${fmt(basic)} basic pay × ${fmt(rate)}% = ৳${fmt(hra)} per month.`,
    };
  },
};
