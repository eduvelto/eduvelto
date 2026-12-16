// Eduvelto — Emergency Fund Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Fund needed = monthly essential expenses × months of cover.
// The usual guidance is 3–6 months of essential expenses saved,
// so the cover choices are 3, 6 and 9 months (default 6).
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const emergencyFundCalculatorSpec: GeneratedToolSpec = {
  slug: 'emergency-fund-calculator',
  category: 'finance',
  titleBn: 'জরুরি তহবিল ক্যালকুলেটর',
  titleEn: 'Emergency Fund Calculator',
  descriptionBn: 'মাসিক জরুরি খরচ ও কয় মাসের সুরক্ষা চান, সেই অনুযায়ী কত টাকা জমাতে হবে হিসাব করুন।',
  descriptionEn: 'Work out how much emergency savings you need from your monthly essential expenses and months of cover.',
  crumbBn: 'জরুরি তহবিল',
  crumbEn: 'Emergency Fund',
  relatedSlugs: ['budget-planner', 'savings-goal-calculator', 'retirement-savings-planner'],
  icon: 'vault',
  keywords: [
    'emergency fund calculator', 'how much emergency savings', 'months of expenses',
    'জরুরি তহবিল ক্যালকুলেটর', 'জরুরি সঞ্চয়', 'কত টাকা জমাবো',
  ],
  sourceNote: {
    bn: 'নির্দেশনা: সাধারণত ৩–৬ মাসের জরুরি খরচ জমিয়ে রাখার পরামর্শ দেওয়া হয় (ডিসেম্বর ২০২৬)।',
    en: 'Guidance: the usual advice is to keep 3–6 months of essential expenses saved (December 2026).',
  },
  fields: [
    {
      key: 'expenses',
      kind: 'number',
      label: { bn: 'মাসিক জরুরি খরচ (৳)', en: 'Monthly essential expenses (৳)' },
      min: 0,
      step: 1,
      defaultValue: 40000,
    },
    {
      key: 'months',
      kind: 'select',
      label: { bn: 'কয় মাসের সুরক্ষা', en: 'Months of cover' },
      options: [
        { value: '3', label: { bn: '৩ মাস', en: '3 months' } },
        { value: '6', label: { bn: '৬ মাস', en: '6 months' } },
        { value: '9', label: { bn: '৯ মাস', en: '9 months' } },
      ],
    },
  ],
  example: { inputs: { expenses: 40000, months: '6' }, headline: '৳240,000' },
  compute: (inputs) => {
    const expenses = Number(inputs.expenses);
    const months = Number(inputs.months);
    if (!Number.isFinite(expenses) || !Number.isFinite(months)) {
      return {
        ok: false,
        error: {
          bn: 'খরচের অঙ্ক ও মাসের সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter the expense amount and the number of months correctly.',
        },
      };
    }
    if (expenses <= 0 || expenses > 1e12) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক খরচ ০-এর বেশি হতে হবে।',
          en: 'Monthly expenses must be greater than 0.',
        },
      };
    }
    if (months !== 3 && months !== 6 && months !== 9) {
      return {
        ok: false,
        error: {
          bn: 'সুরক্ষার সময় ৩, ৬ বা ৯ মাসের মধ্যে একটা বাছুন।',
          en: 'Choose 3, 6 or 9 months of cover.',
        },
      };
    }
    const fund = expenses * months;
    return {
      ok: true,
      headline: `৳${fmt(fund)}`,
      headlineLabel: { bn: 'জরুরি তহবিলের লক্ষ্য', en: 'Emergency fund target' },
      tiles: [
        { label: { bn: 'মাসিক খরচ', en: 'Monthly expenses' }, value: `৳${fmt(expenses)}` },
        { label: { bn: 'সুরক্ষার সময়', en: 'Months of cover' }, value: `${fmt(months)} মাস` },
        { label: { bn: '১২ মাসে জমাতে মাসে', en: 'Monthly saving over 12 months' }, value: `৳${fmt(fund / 12)}` },
      ],
      note: {
        bn: 'সাধারণ পরামর্শ ৩–৬ মাসের খরচ জমানো; চাকরি অনিশ্চিত হলে বা একজনের আয়ে সংসার চললে বেশি মাসের সুরক্ষা ভালো।',
        en: 'The usual advice is 3–6 months of expenses; more cover is wise when income is uncertain or one earner supports the household.',
      },
      copyText: `Emergency fund target: ৳${fmt(fund)} (${fmt(months)} months × ৳${fmt(expenses)}/month)`,
    };
  },
};
