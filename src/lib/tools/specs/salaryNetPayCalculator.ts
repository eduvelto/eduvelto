// Eduvelto — Salary Net Pay Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Monthly gross salary -> annual gross, income tax under the NBR slabs for
// assessment years 2026-27 and 2027-28 (general taxpayer), and monthly net pay. The slab
// table is labelled indicative in the source note — confirm with NBR.
// Slabs come from the ONE shared table in ../incomeTax (same table the
// income-tax calculator uses) so the two tools can never disagree.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth21C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}
import { calculateIncomeTax, DEFAULT_BD_TAX_SLABS_2026_27 } from '../incomeTax';

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21C).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

function yearlyTax(income: number): number {
  return calculateIncomeTax({ annualIncome: income, slabs: DEFAULT_BD_TAX_SLABS_2026_27 }).tax;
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
    bn: 'করবর্ষ ২০২৬-২৭ ও ২০২৭-২৮, সাধারণ করদাতা — NBR বাজেট বক্তৃতা ২০২৫-২৬ (পরিশিষ্ট খ, ২ জুন ২০২৫): প্রথম ৩,৭৫,০০০ টাকা ০%, পরের ৩,০০,০০০ টাকা ১০%, পরের ৪,০০,০০০ টাকা ১৫%, পরের ৫,০০,০০০ টাকা ২০%, পরের ২০,০০,০০০ টাকা ২৫%, বাকি ৩০%। নির্দেশক হার — এনবিআরের সঙ্গে মিলিয়ে নিন।',
    en: 'Assessment years 2026-27 and 2027-28, general taxpayer — NBR Budget Speech 2025-26 (Annex B, 2 June 2025): first ৳375,000 at 0%, next ৳300,000 at 10%, next ৳400,000 at 15%, next ৳500,000 at 20%, next ৳2,000,000 at 25%, remainder at 30%. Indicative rates — confirm with NBR.',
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
  example: { inputs: { monthlyGross: 50000 }, headline: '৳48,125' },
  compute: (inputs) => {
    const monthly = num(inputs.monthlyGross);
    if (!Number.isFinite(monthly) || monthly < 0 || monthly > 1000000000000) {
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
