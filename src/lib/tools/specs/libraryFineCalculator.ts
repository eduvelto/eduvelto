// Eduvelto — Library Fine Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Pure arithmetic: fine = overdue days × fine per day, capped at the
// maximum if one is set (0 = no cap). The daily rate is the user's own
// library rate — there is no standard rate — so it is user-entered.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth20A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero fines keep enough decimals so they never display
  // as a fake ৳0 (depth20A).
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


export const libraryFineCalculatorSpec: GeneratedToolSpec = {
  slug: 'library-fine-calculator',
  category: 'education',
  titleBn: 'লাইব্রেরি জরিমানা ক্যালকুলেটর',
  titleEn: 'Library Fine Calculator',
  descriptionBn: 'দেরি হওয়া দিনের সংখ্যাকে লাইব্রেরির দৈনিক জরিমানার হার দিয়ে গুণ করে মোট জরিমানা বের করুন।',
  descriptionEn: "Multiply overdue days by your library's daily fine rate, with an optional maximum cap, to find the total fine.",
  crumbBn: 'লাইব্রেরি জরিমানা',
  crumbEn: 'Library Fine',
  relatedSlugs: ['tuition-fee-calculator', 'study-hours-planner', 'exam-marks-needed-calculator'],
  icon: 'gradCap',
  keywords: [
    'library fine calculator', 'overdue book fine', 'library late fee calculator',
    'book return fine per day', 'লাইব্রেরি জরিমানা', 'বই দেরি জরিমানা',
  ],
  sourceNote: {
    bn: 'শুধু গাণিতিক হিসাব — দৈনিক জরিমানার হার আপনার লাইব্রেরির নিজস্ব হার, কোনো সাধারণ মান নয় (ডিসেম্বর ২০২৬)।',
    en: 'Pure arithmetic — the daily fine rate is your own library’s rate, not a standard figure (December 2026).',
  },
  fields: [
    {
      key: 'days',
      kind: 'number',
      label: { bn: 'দেরি হওয়া দিন', en: 'Overdue days' },
      min: 0,
      step: 1,
      defaultValue: 10,
    },
    {
      key: 'rate',
      kind: 'number',
      label: { bn: 'দৈনিক জরিমানা (৳)', en: 'Fine per day (৳)' },
      min: 0,
      step: 0.5,
      defaultValue: 5,
      hint: { bn: 'আপনার লাইব্রেরির হার বসান।', en: 'Enter your library’s rate.' },
    },
    {
      key: 'cap',
      kind: 'number',
      label: { bn: 'সর্বোচ্চ সীমা (৳, সীমা না থাকলে ০)', en: 'Maximum cap (৳, 0 = no cap)' },
      min: 0,
      step: 1,
      defaultValue: 0,
    },
  ],
  example: { inputs: { days: 10, rate: 5, cap: 0 }, headline: '৳50' },
  compute: (inputs) => {
    const days = num(inputs.days);
    const rate = num(inputs.rate);
    const cap = num(inputs.cap);
    if (![days, rate, cap].every((v) => Number.isFinite(v) && v >= 0)) {
      return {
        ok: false,
        error: {
          bn: 'সব মান ঠিকভাবে বসান।',
          en: 'Enter all values correctly.',
        },
      };
    }
    if (!Number.isInteger(days)) {
      return {
        ok: false,
        error: {
          bn: 'দেরি হওয়া দিন পুরো সংখ্যায় বসান।',
          en: 'Enter the overdue days as a whole number.',
        },
      };
    }
    const raw = days * rate;
    if (!Number.isFinite(raw)) return { ok: false, error: TOO_LARGE };
    const capped = cap > 0 && raw > cap;
    const total = capped ? cap : raw;
    return {
      ok: true,
      headline: `৳${fmt(total)}`,
      headlineLabel: { bn: 'মোট জরিমানা', en: 'Total fine' },
      tiles: [
        { label: { bn: 'দেরি হওয়া দিন', en: 'Overdue days' }, value: fmt(days) },
        { label: { bn: 'দৈনিক হার', en: 'Daily rate' }, value: `৳${fmt(rate)}` },
        { label: { bn: 'সর্বোচ্চ সীমা', en: 'Cap' }, value: cap > 0 ? `৳${fmt(cap)}` : '—' },
      ],
      note: {
        bn: capped
          ? `হিসাব ${fmt(raw)} টাকা হলেও সর্বোচ্চ সীমা ৳${fmt(cap)} প্রযোজ্য হয়েছে।`
          : 'জরিমানা = দেরি হওয়া দিন × দৈনিক হার। আপনার লাইব্রেরির নিয়ম আলাদা হলে সেখানকার হার বসান।',
        en: capped
          ? `The raw fine was ৳${fmt(raw)}, but the cap of ৳${fmt(cap)} applies.`
          : 'Fine = overdue days × daily rate. If your library’s rules differ, enter its rate.',
      },
      copyText: capped
        ? `Library fine: ${fmt(days)} days × ৳${fmt(rate)} = ৳${fmt(raw)}, capped at ৳${fmt(cap)}`
        : `Library fine: ${fmt(days)} days × ৳${fmt(rate)} = ৳${fmt(total)}`,
    };
  },
};
