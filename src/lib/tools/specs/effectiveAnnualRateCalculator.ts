// Eduvelto — Effective Annual Rate Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Effective annual rate: EAR = (1 + nominal/n)^n − 1,
// with n = compounding periods per year.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const effectiveAnnualRateCalculatorSpec: GeneratedToolSpec = {
  slug: 'effective-annual-rate-calculator',
  category: 'finance',
  titleBn: 'কার্যকর বার্ষিক হার ক্যালকুলেটর',
  titleEn: 'Effective Annual Rate Calculator',
  descriptionBn: 'নামমাত্র সুদের হার ও চক্রবৃদ্ধির ধরন থেকে আসল কার্যকর বার্ষিক হার বের করুন।',
  descriptionEn: 'Turn a nominal interest rate and its compounding frequency into the true effective annual rate.',
  crumbBn: 'কার্যকর হার',
  crumbEn: 'Effective Rate',
  relatedSlugs: ['apr-calculator', 'compound-interest-calculator', 'cagr-calculator'],
  icon: 'chartCheck',
  keywords: [
    'effective annual rate calculator', 'ear formula nominal rate compounding', 'nominal to effective rate',
    'কার্যকর বার্ষিক হার ক্যালকুলেটর', 'আসল সুদের হার', 'নামমাত্র হার থেকে কার্যকর হার',
  ],
  sourceNote: {
    bn: 'সূত্র: কার্যকর হার = (১ + নামমাত্র হার ÷ চক্রবৃদ্ধি)^চক্রবৃদ্ধি − ১ — আপনার দেওয়া হার দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: effective rate = (1 + nominal rate ÷ periods)^periods − 1, calculated from the rate you enter (December 2026).',
  },
  fields: [
    {
      key: 'nominalRate',
      kind: 'number',
      label: { bn: 'নামমাত্র বার্ষিক হার (%)', en: 'Nominal annual rate (%)' },
      min: 0,
      max: 50,
      step: 0.1,
      defaultValue: 12,
    },
    {
      key: 'compounding',
      kind: 'select',
      label: { bn: 'চক্রবৃদ্ধি কতবার', en: 'Compounding frequency' },
      options: [
        { value: '1', label: { bn: 'বার্ষিক (১ বার)', en: 'Yearly (once)' } },
        { value: '2', label: { bn: 'অর্ধবার্ষিক (২ বার)', en: 'Half-yearly (2 times)' } },
        { value: '4', label: { bn: 'ত্রৈমাসিক (৪ বার)', en: 'Quarterly (4 times)' } },
        { value: '12', label: { bn: 'মাসিক (১২ বার)', en: 'Monthly (12 times)' } },
        { value: '365', label: { bn: 'দৈনিক (৩৬৫ বার)', en: 'Daily (365 times)' } },
      ],
    },
  ],
  example: { inputs: { nominalRate: 12, compounding: '12' }, headline: '12.68%' },
  compute: (inputs) => {
    const nominal = Number(inputs.nominalRate);
    const n = Number(inputs.compounding);
    if (!Number.isFinite(nominal) || nominal < 0 || nominal > 50 || ![1, 2, 4, 12, 365].includes(n)) {
      return {
        ok: false,
        error: {
          bn: 'নামমাত্র হার ০–৫০ এর মধ্যে বসান আর চক্রবৃদ্ধির ধরন বাছুন।',
          en: 'Enter a nominal rate between 0 and 50 and pick a compounding frequency.',
        },
      };
    }
    const r = nominal / 100;
    const ear = (Math.pow(1 + r / n, n) - 1) * 100;
    const monthlyEq = (Math.pow(1 + r / n, n / 12) - 1) * 100;
    const freqLabel: Record<number, { bn: string; en: string }> = {
      1: { bn: 'বার্ষিক (১ বার)', en: 'Yearly (once)' },
      2: { bn: 'অর্ধবার্ষিক (২ বার)', en: 'Half-yearly (2 times)' },
      4: { bn: 'ত্রৈমাসিক (৪ বার)', en: 'Quarterly (4 times)' },
      12: { bn: 'মাসিক (১২ বার)', en: 'Monthly (12 times)' },
      365: { bn: 'দৈনিক (৩৬৫ বার)', en: 'Daily (365 times)' },
    };
    return {
      ok: true,
      headline: `${fmt(ear)}%`,
      headlineLabel: { bn: 'কার্যকর বার্ষিক হার', en: 'Effective annual rate' },
      tiles: [
        { label: { bn: 'নামমাত্র হার', en: 'Nominal rate' }, value: `${fmt(nominal)}%` },
        { label: { bn: 'চক্রবৃদ্ধির ধরন', en: 'Compounding frequency' }, value: freqLabel[n].en },
        { label: { bn: 'মাসিক সমতুল্য হার', en: 'Monthly-equivalent rate' }, value: `${fmt(monthlyEq)}%` },
      ],
      note: {
        bn: 'কার্যকর হার সবসময় নামমাত্র হারের সমান বা বেশি হয়; বছরে একবার চক্রবৃদ্ধি হলেই দুটি সমান হয়। চক্রবৃদ্ধি যত ঘন ঘন, কার্যকর হার তত বেশি।',
        en: 'The effective rate is always equal to or higher than the nominal rate; the two are equal only with yearly compounding. The more often interest compounds, the higher the effective rate.',
      },
      copyText: `Nominal ${fmt(nominal)}% compounded ${fmt(n)} times a year = ${fmt(ear)}% effective annual rate.`,
    };
  },
};
