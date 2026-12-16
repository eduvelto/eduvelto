// Eduvelto — Home Loan EMI Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Reducing-balance EMI: EMI = P × r × (1+r)^n ÷ ((1+r)^n − 1),
// r = annual rate ÷ 12 ÷ 100, n = tenure in months. Standard EMI
// formula used by banks for home loans.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const homeLoanEmiCalculatorSpec: GeneratedToolSpec = {
  slug: 'home-loan-emi-calculator',
  category: 'finance',
  titleBn: 'হোম লোন ইএমআই ক্যালকুলেটর',
  titleEn: 'Home Loan EMI Calculator',
  descriptionBn: 'বাড়ির ঋণের পরিমাণ, সুদের হার ও মেয়াদ থেকে মাসিক ইএমআই ও মোট সুদ বের করুন।',
  descriptionEn: 'Work out the monthly EMI and total interest on a home loan from the amount, rate and tenure.',
  crumbBn: 'হোম লোন ইএমআই',
  crumbEn: 'Home Loan EMI',
  relatedSlugs: ['loan-emi-calculator', 'loan-emi-comparison-calculator', 'rent-vs-buy-calculator'],
  icon: 'home',
  keywords: [
    'home loan emi calculator', 'mortgage emi calculator', 'housing loan monthly payment',
    'হোম লোন ইএমআই ক্যালকুলেটর', 'বাড়ির ঋণ কিস্তি', 'হাউজিং লোন হিসাব',
  ],
  sourceNote: {
    bn: 'সূত্র: EMI = P·r·(1+r)^n ÷ ((1+r)^n − 1) — হ্রাসমান জের পদ্ধতি; পরিমাণ, হার ও মেয়াদ আপনার দেওয়া (ডিসেম্বর ২০২৬)।',
    en: 'Formula: EMI = P·r·(1+r)^n ÷ ((1+r)^n − 1) — reducing-balance method; the amount, rate and tenure are yours (December 2026).',
  },
  fields: [
    {
      key: 'loanAmount',
      kind: 'number',
      label: { bn: 'ঋণের পরিমাণ (টাকা)', en: 'Loan amount (BDT)' },
      min: 100000,
      max: 50000000,
      step: 10000,
      defaultValue: 3000000,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 0,
      max: 20,
      step: 0.1,
      defaultValue: 9.5,
    },
    {
      key: 'tenureYears',
      kind: 'number',
      label: { bn: 'মেয়াদ (বছর)', en: 'Tenure (years)' },
      min: 1,
      max: 25,
      step: 1,
      defaultValue: 20,
    },
  ],
  example: { inputs: { loanAmount: 3000000, annualRate: 9.5, tenureYears: 20 }, headline: '৳27,963.94' },
  compute: (inputs) => {
    const loan = Number(inputs.loanAmount);
    const rate = Number(inputs.annualRate);
    const years = Number(inputs.tenureYears);
    if (!Number.isFinite(loan) || !Number.isFinite(rate) || !Number.isFinite(years)) {
      return {
        ok: false,
        error: {
          bn: 'ঋণের পরিমাণ, সুদের হার ও মেয়াদ ঠিকভাবে বসান।',
          en: 'Enter the loan amount, interest rate and tenure correctly.',
        },
      };
    }
    if (loan <= 0 || loan > 50000000) {
      return {
        ok: false,
        error: {
          bn: 'ঋণের পরিমাণ ০ টাকার বেশি ও সর্বোচ্চ ৫ কোটি টাকা হতে হবে।',
          en: 'The loan amount must be more than ৳0 and at most ৳50,000,000.',
        },
      };
    }
    if (rate < 0 || rate > 20) {
      return {
        ok: false,
        error: {
          bn: 'সুদের হার ০% থেকে ২০%-এর মধ্যে হতে হবে।',
          en: 'The interest rate must be between 0% and 20%.',
        },
      };
    }
    if (years < 1 || years > 25) {
      return {
        ok: false,
        error: {
          bn: 'মেয়াদ ১ থেকে ২৫ বছরের মধ্যে হতে হবে।',
          en: 'The tenure must be between 1 and 25 years.',
        },
      };
    }
    const months = years * 12;
    const r = rate / 12 / 100;
    const emi = r === 0 ? loan / months : (loan * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
    const totalPaid = emi * months;
    const totalInterest = totalPaid - loan;
    return {
      ok: true,
      headline: `৳${fmt(emi)}`,
      headlineLabel: { bn: 'মাসিক ইএমআই', en: 'Monthly EMI' },
      tiles: [
        { label: { bn: 'মোট সুদ', en: 'Total interest' }, value: `৳${fmt(totalInterest)}` },
        { label: { bn: 'মোট পরিশোধ', en: 'Total repayment' }, value: `৳${fmt(totalPaid)}` },
        { label: { bn: 'কিস্তির সংখ্যা', en: 'Instalments' }, value: `${fmt(months)}` },
      ],
      note: {
        bn: 'মেয়াদ যত লম্বা, মাসিক কিস্তি তত কম — কিন্তু মোট সুদ তত বেশি। কিস্তির শুরুর দিকে সুদের অংশ বেশি থাকে, আসলের অংশ কম।',
        en: 'A longer tenure means a smaller EMI but much more total interest. Early instalments are mostly interest; the principal share grows over time.',
      },
      copyText: `Home loan EMI: ৳${fmt(emi)}/month — ৳${fmt(loan)} at ${fmt(rate)}% for ${fmt(years)} years (total interest ৳${fmt(totalInterest)}, total repayment ৳${fmt(totalPaid)}).`,
    };
  },
};
