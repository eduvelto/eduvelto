// Eduvelto — Salary Net Pay Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Monthly gross salary -> annual gross, income tax under the NBR slabs for
// assessment year 2025-26 (general taxpayer), and monthly net pay. The slab
// table is labelled indicative in the source note — confirm with NBR.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

// Assessment year 2025-26, general taxpayer (Finance Ordinance 2025):
// [slab width, rate] — first 350,000 tax-free, then 5% / 10% / 15% /
// 20% / 25%, remainder 30%.
const SLABS: Array<[number, number]> = [
  [350000, 0],
  [100000, 0.05],
  [400000, 0.1],
  [500000, 0.15],
  [500000, 0.2],
  [2000000, 0.25],
];

function yearlyTax(income: number): number {
  let tax = 0;
  let rest = income;
  for (const [width, rate] of SLABS) {
    const take = Math.min(rest, width);
    tax += take * rate;
    rest -= take;
    if (rest <= 0) return tax;
  }
  return tax + rest * 0.3;
}

export const salaryNetPayCalculatorSpec: GeneratedToolSpec = {
  slug: 'salary-net-pay-calculator',
  category: 'finance',
  titleBn: 'বেতন নেট পে ক্যালকুলেটর',
  titleEn: 'Salary Net Pay Calculator',
  descriptionBn: 'মাসিক মোট বেতন থেকে বার্ষিক আয়, আয়কর ও মাসিক নেট বেতন হিসাব করুন।',
  descriptionEn: 'Work out annual gross pay, income tax and monthly take-home pay from your monthly gross salary.',
  crumbBn: 'নেট বেতন',
  crumbEn: 'Net Pay',
  relatedSlugs: ['income-tax-calculator', 'salary-to-hourly-converter', 'overtime-pay-calculator'],
  icon: 'calculator',
  keywords: [
    'salary net pay calculator bangladesh', 'net salary calculator', 'take home pay calculator',
    'income tax salary bangladesh', 'নেট বেতন ক্যালকুলেটর', 'মাসিক বেতন হিসাব',
  ],
  sourceNote: {
    bn: 'কর বছর ২০২৫-২৬ (অ্যাসেসমেন্ট বছর), সাধারণ করদাতা — অর্থ অধ্যাদেশ ২০২৫: প্রথম ৩,৫০,০০০ টাকা ০%, পরের ১,০০,০০০ টাকা ৫%, পরের ৪,০০,০০০ টাকা ১০%, পরের ৫,০০,০০০ টাকা ১৫%, পরের ৫,০০,০০০ টাকা ২০%, পরের ২০,০০,০০০ টাকা ২৫%, বাকি ৩০%। নির্দেশক হার — এনবিআরের সঙ্গে মিলিয়ে নিন।',
    en: 'Tax year 2025-26 (assessment year), general taxpayer — Finance Ordinance 2025: first ৳350,000 at 0%, next ৳100,000 at 5%, next ৳400,000 at 10%, next ৳500,000 at 15%, next ৳500,000 at 20%, next ৳2,000,000 at 25%, remainder at 30%. Indicative rates — confirm with NBR.',
  },
  fields: [
    {
      key: 'monthlyGross',
      kind: 'number',
      label: { bn: 'মাসিক মোট বেতন (৳)', en: 'Monthly gross salary (৳)' },
      min: 0,
      step: 1,
      defaultValue: 50000,
    },
  ],
  example: { inputs: { monthlyGross: 50000 }, headline: '৳48,333.33' },
  compute: (inputs) => {
    const monthly = Number(inputs.monthlyGross);
    if (!Number.isFinite(monthly) || monthly < 0) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক মোট বেতন ঠিকভাবে বসান।',
          en: 'Enter your monthly gross salary correctly.',
        },
      };
    }
    const annual = monthly * 12;
    const tax = yearlyTax(annual);
    const monthlyNet = monthly - tax / 12;
    return {
      ok: true,
      headline: `৳${fmt(monthlyNet)}`,
      headlineLabel: { bn: 'মাসিক নেট বেতন', en: 'Monthly net pay' },
      tiles: [
        { label: { bn: 'বার্ষিক মোট আয়', en: 'Annual gross' }, value: `৳${fmt(annual)}` },
        { label: { bn: 'বার্ষিক আয়কর', en: 'Yearly tax' }, value: `৳${fmt(tax)}` },
        { label: { bn: 'মাসিক নেট বেতন', en: 'Monthly net' }, value: `৳${fmt(monthlyNet)}` },
      ],
      note: {
        bn: `সাধারণ করদাতার সীমা ধরা হয়েছে; নারী ও ৬৫ বছর বা তার বেশি বয়সীদের করমুক্ত সীমা বেশি। মাসিক কর ৳${fmt(tax / 12)}।`,
        en: `General taxpayer limits are used; women and taxpayers aged 65+ have a higher tax-free limit. Monthly tax is ৳${fmt(tax / 12)}.`,
      },
      copyText: `Monthly gross ৳${fmt(monthly)}: annual ৳${fmt(annual)}, yearly tax ৳${fmt(tax)}, monthly net ৳${fmt(monthlyNet)}`,
    };
  },
};
