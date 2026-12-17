// Eduvelto — Loan Prepayment Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Extra monthly payments shorten a loan: the standard EMI formula
// gives the base instalment, then the exact payoff time for a fixed
// monthly payment is solved twice — once with the EMI alone, once
// with EMI + extra — and the difference in months and total
// interest is the saving. Deterministic and pure.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth20A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth20A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

const TOO_LARGE = {
  bn: 'ফলাফলটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট সংখ্যা দিয়ে চেষ্টা করুন।',
  en: 'The result is too large to show exactly — try smaller numbers.',
};


function emiFor(principal: number, monthlyRate: number, months: number): number {
  if (monthlyRate === 0) return principal / months;
  // Stable form P·r / (1 − (1+r)^−n): the textbook (1+r)^n form
  // overflowed to Infinity for a huge principal (depth20A).
  return (principal * monthlyRate) / -Math.expm1(-months * Math.log1p(monthlyRate));
}

/**
 * Exact payoff for a fixed monthly payment: returns
 * [months to repay, total interest paid].
 *
 * Depth20A: this replaces a month-by-month simulation whose
 * "balance < 0.01 ⇒ done" snap ended tiny loans after 1 month, and
 * which never finished a high-rate/long-tenure loan (EMI ≈ interest
 * in floating point, so it hit the 1200-month cap and reported a
 * 100-year base tenure). Solving
 *   x = −ln(1 − P·r/pay) / ln(1+r)
 * gives the exact payoff time; the final (smaller) payment comes
 * from the balance one month before the end.
 */
function payoff(
  principal: number,
  monthlyRate: number,
  monthlyPay: number,
  fallbackMonths: number,
): [number, number] {
  if (monthlyRate === 0) {
    return [Math.max(1, Math.ceil(principal / monthlyPay - 1e-9)), 0];
  }
  const ratio = (principal * monthlyRate) / monthlyPay;
  if (!(ratio < 1)) {
    // The payment is the EMI (or a negligible extra on top) at a
    // rate/tenure where EMI and the first month's interest are the
    // same double — the loan still ends at its tenure by
    // construction, so use that instead of "never pays off".
    return [fallbackMonths, fallbackMonths * monthlyPay - principal];
  }
  const exactMonths = -Math.log1p(-ratio) / Math.log1p(monthlyRate);
  const months = Math.max(1, Math.ceil(exactMonths - 1e-9));
  // Balance after months−1 payments = present value of the remaining
  // fractional term (exactMonths − (months−1), in (0, 1]).
  const remaining = exactMonths - (months - 1);
  const balanceBeforeLast =
    (monthlyPay * -Math.expm1(-remaining * Math.log1p(monthlyRate))) / monthlyRate;
  const finalPayment = balanceBeforeLast * (1 + monthlyRate);
  const totalInterest = (months - 1) * monthlyPay + finalPayment - principal;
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
    bn: 'সূত্র: মানক EMI সূত্র ও নির্দিষ্ট মাসিক কিস্তিতে ঋণ শোধের সময়ের হিসাব (amortisation) (ডিসেম্বর ২০২৬)।',
    en: 'Formula: the standard EMI formula with the exact payoff time for a fixed monthly payment (amortisation) (December 2026).',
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
    const amount = num(inputs.amount);
    const rate = num(inputs.rate);
    const tenure = num(inputs.tenure);
    const extra = num(inputs.extra);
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
    if (!Number.isFinite(emi) || !Number.isFinite(emi + extra)) return { ok: false, error: TOO_LARGE };
    const [baseMonths, baseInterest] = payoff(amount, r, emi, tenure);
    const [newMonths, newInterest] = payoff(amount, r, emi + extra, tenure);
    const monthsSaved = baseMonths - newMonths;
    const interestSaved = baseInterest - newInterest;
    if (![baseMonths, newMonths, monthsSaved, interestSaved].every(Number.isFinite)) {
      return { ok: false, error: TOO_LARGE };
    }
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
