// Eduvelto — Loan Prepayment Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Extra monthly payments shorten a loan: the standard EMI formula
// EMI = P × r × (1+r)^n ÷ ((1+r)^n − 1) gives the base instalment,
// then a month-by-month amortisation simulation runs twice — once
// with the EMI alone, once with EMI + extra — and the difference in
// months and total interest is the saving. Deterministic and pure.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const TOO_LARGE = {
  bn: 'ফলাফলটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট সংখ্যা দিয়ে চেষ্টা করুন।',
  en: 'The result is too large to show exactly — try smaller numbers.',
};


function emiFor(principal: number, monthlyRate: number, months: number): number {
  if (monthlyRate === 0) return principal / months;
  const f = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * f) / (f - 1);
}

/** Simulate a loan: returns [months to repay, total interest paid]. */
function simulate(principal: number, monthlyRate: number, monthlyPay: number): [number, number] {
  let balance = principal;
  let totalInterest = 0;
  let months = 0;
  while (balance > 0 && months < 1200) {
    const interest = balance * monthlyRate;
    totalInterest += interest;
    const pay = Math.min(monthlyPay, balance + interest);
    balance = balance + interest - pay;
    if (balance < 0.01) balance = 0;
    months += 1;
  }
  return [months, totalInterest];
}

export const loanPrepaymentCalculatorSpec: GeneratedToolSpec = {
  slug: 'loan-prepayment-calculator',
  category: 'finance',
  titleBn: 'ঋণ আগাম পরিশোধ ক্যালকুলেটর',
  titleEn: 'Loan Prepayment Calculator',
  descriptionBn: 'অতিরিক্ত মাসিক কিস্তি দিলে ঋণ কত মাস আগে শোধ হবে আর কত সুদ বাঁচবে, হিসাব করুন।',
  descriptionEn: 'See how many months sooner your loan ends and how much interest you save by paying extra each month.',
  crumbBn: 'আগাম পরিশোধ',
  crumbEn: 'Prepayment',
  relatedSlugs: ['loan-emi-calculator', 'loan-balance-calculator', 'loan-eligibility-calculator'],
  icon: 'calendarCoin',
  keywords: [
    'loan prepayment calculator', 'extra emi payment', 'loan payoff early',
    'ঋণ আগাম পরিশোধ ক্যালকুলেটর', 'অতিরিক্ত কিস্তি', 'ঋণ তাড়াতাড়ি শোধ',
  ],
  sourceNote: {
    bn: 'সূত্র: মানক EMI সূত্র ও মাসিক কিস্তির ধারাবাহিক হিসাব (amortisation) (ডিসেম্বর ২০২৬)।',
    en: 'Formula: the standard EMI formula with a month-by-month amortisation simulation (December 2026).',
  },
  fields: [
    {
      key: 'amount',
      kind: 'number',
      label: { bn: 'ঋণের পরিমাণ (৳)', en: 'Loan amount (৳)' },
      min: 0,
      step: 1,
      defaultValue: 1000000,
    },
    {
      key: 'rate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 0,
      max: 100,
      step: 0.1,
      defaultValue: 12,
    },
    {
      key: 'tenure',
      kind: 'number',
      label: { bn: 'মেয়াদ (মাস)', en: 'Tenure (months)' },
      min: 1,
      max: 600,
      step: 1,
      defaultValue: 60,
    },
    {
      key: 'extra',
      kind: 'number',
      label: { bn: 'অতিরিক্ত মাসিক কিস্তি (৳)', en: 'Extra monthly payment (৳)' },
      min: 0,
      step: 1,
      defaultValue: 5000,
    },
  ],
  example: { inputs: { amount: 1000000, rate: 12, tenure: 60, extra: 5000 }, headline: '14 মাস' },
  compute: (inputs) => {
    const amount = Number(inputs.amount);
    const rate = Number(inputs.rate);
    const tenure = Number(inputs.tenure);
    const extra = Number(inputs.extra);
    if (!Number.isFinite(amount) || !Number.isFinite(rate) || !Number.isFinite(tenure) || !Number.isFinite(extra)) {
      return {
        ok: false,
        error: {
          bn: 'চারটি সংখ্যাই ঠিকভাবে বসান।',
          en: 'Enter all four numbers correctly.',
        },
      };
    }
    if (amount <= 0) {
      return {
        ok: false,
        error: {
          bn: 'ঋণের পরিমাণ ০-এর বেশি হতে হবে।',
          en: 'The loan amount must be greater than 0.',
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
    if (tenure < 1 || tenure > 600 || !Number.isInteger(tenure)) {
      return {
        ok: false,
        error: {
          bn: 'মেয়াদ ১ থেকে ৬০০ মাসের মধ্যে হতে হবে।',
          en: 'The tenure must be between 1 and 600 months.',
        },
      };
    }
    if (extra < 0) {
      return {
        ok: false,
        error: {
          bn: 'অতিরিক্ত কিস্তি ০ বা তার বেশি হতে হবে।',
          en: 'The extra payment must be 0 or more.',
        },
      };
    }
    const r = rate / 12 / 100;
    const emi = emiFor(amount, r, tenure);
    if (!Number.isFinite(emi)) return { ok: false, error: TOO_LARGE };
    const [baseMonths, baseInterest] = simulate(amount, r, emi);
    const [newMonths, newInterest] = simulate(amount, r, emi + extra);
    const monthsSaved = baseMonths - newMonths;
    const interestSaved = baseInterest - newInterest;
    return {
      ok: true,
      headline: `${fmt(monthsSaved)} মাস`,
      headlineLabel: { bn: 'বাঁচানো সময়', en: 'Time saved' },
      tiles: [
        { label: { bn: 'বাঁচানো সুদ', en: 'Interest saved' }, value: `৳${fmt(interestSaved)}` },
        { label: { bn: 'নতুন মেয়াদ', en: 'New tenure' }, value: `${fmt(newMonths)} মাস` },
        { label: { bn: 'মাসিক EMI', en: 'Monthly EMI' }, value: `৳${fmt(emi)}` },
      ],
      note: {
        bn: 'অতিরিক্ত টাকা সরাসরি আসলে যায়, তাই সুদ কমে ও মেয়াদ ছোট হয়। কিছু ঋণে আগাম পরিশোধের ফি থাকতে পারে — ঋণদাতার কাছে জেনে নিন।',
        en: 'Extra money goes straight to the principal, so interest falls and the tenure shrinks. Some loans charge a prepayment fee — check with your lender.',
      },
      copyText: `Loan ৳${fmt(amount)} at ${fmt(rate)}% for ${fmt(tenure)} months, extra ৳${fmt(extra)}/month: saves ${fmt(monthsSaved)} months and ৳${fmt(interestSaved)} interest (new tenure ${fmt(newMonths)} months)`,
    };
  },
};
