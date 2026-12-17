// Eduvelto — VO2 Max Estimator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Uth et al. (2004) heart-rate ratio method: VO2max = 15.3 x (HRmax/HRrest),
// with HRmax estimated by the Tanaka formula 208 - 0.7 x age. Estimate only,
// not a lab measurement; the method was developed in well-trained men and
// an age-predicted HRmax adds error.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth22C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth22C).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const vo2MaxEstimatorSpec: GeneratedToolSpec = {
  slug: 'vo2-max-estimator',
  category: 'health',
  titleBn: 'ভিওটু ম্যাক্স অনুমানকারী',
  titleEn: 'VO2 Max Estimator',
  descriptionBn: 'বয়স ও বিশ্রামের হৃদস্পন্দন থেকে ভিওটু ম্যাক্স অনুমান করুন।',
  descriptionEn: 'Estimate your VO2 max from your age and resting heart rate.',
  crumbBn: 'ভিওটু ম্যাক্স',
  crumbEn: 'VO2 Max',
  relatedSlugs: ['heart-rate-zone-calculator', 'pace-speed-calculator', 'calorie-tdee-calculator'],
  icon: 'pulse',
  keywords: [
    'vo2 max estimator', 'vo2 max calculator', 'uth formula vo2 max', 'heart rate ratio vo2',
    'ভিওটু ম্যাক্স ক্যালকুলেটর', 'ফিটনেস অনুমান', 'হৃদস্পন্দন হিসাব',
  ],
  sourceNote: {
    bn: 'উথ ও অন্যান্য (২০০৪) হার্ট রেট রেশিও পদ্ধতি; সর্বোচ্চ হৃদস্পন্দন তানাকা সূত্র (২০৮ − ০.৭ × বয়স) দিয়ে অনুমান। শুধু অনুমান, ল্যাব পরিমাপ নয়। প্রাপ্তবয়স্কদের (১৮–৯০) জন্য।',
    en: 'Uth et al. (2004) heart-rate ratio method; maximum heart rate estimated by the Tanaka formula (208 − 0.7 × age). Estimate only, not a lab measurement. For adults (18–90).',
  },
  fields: [
    {
      key: 'age',
      kind: 'number',
      label: { bn: 'বয়স (বছর)', en: 'Age (years)' },
      min: 18,
      max: 90,
      step: 1,
      defaultValue: 25,
    },
    {
      key: 'restingHr',
      kind: 'number',
      label: { bn: 'বিশ্রামের হৃদস্পন্দন (প্রতি মিনিটে)', en: 'Resting heart rate (bpm)' },
      min: 30,
      max: 120,
      step: 1,
      defaultValue: 60,
    },
  ],
  example: { inputs: { age: 25, restingHr: 60 }, headline: '48.58' },
  compute: (inputs) => {
    const age = num(inputs.age);
    const rest = num(inputs.restingHr);
    // Whole years / whole bpm, adults only: the Uth method and the
    // fitness bands are adult measures, so a child's age must not be
    // read against them (depth22C).
    if (
      !Number.isFinite(age) || !Number.isFinite(rest)
      || !Number.isInteger(age) || !Number.isInteger(rest)
      || age < 18 || age > 90 || rest < 30 || rest > 120
    ) {
      return {
        ok: false,
        error: {
          bn: 'বয়স (১৮–৯০ পুরো বছর) ও বিশ্রামের হৃদস্পন্দন (৩০–১২০, পুরো সংখ্যা) ঠিকভাবে বসান।',
          en: 'Enter your age (18–90 whole years) and resting heart rate (30–120, whole number) correctly.',
        },
      };
    }
    const hrMax = 208 - 0.7 * age;
    const ratio = hrMax / rest;
    const vo2 = 15.3 * ratio;
    // Beyond the highest values ever recorded in elite athletes the
    // inputs, not the fitness, are the story — ask for a re-measure
    // instead of labelling it "Excellent" (depth22C).
    if (!Number.isFinite(vo2) || vo2 > 95) {
      return {
        ok: false,
        error: {
          bn: 'এই মান অস্বাভাবিকভাবে বেশি — বিশ্রামের হৃদস্পন্দন আবার মেপে বসান (সকালে ঘুম ভাঙার পর)।',
          en: 'That value is implausibly high — re-measure your resting heart rate (on waking) and enter it again.',
        },
      };
    }
    // Epsilon so a value mathematically on a band edge is not read
    // into the lower band by floating-point error (depth22C).
    const band = vo2 < 35 - 1e-9
      ? { bn: 'গড়ের নিচে', en: 'Below average' }
      : vo2 < 45 - 1e-9
        ? { bn: 'গড়', en: 'Average' }
        : vo2 < 55 - 1e-9
          ? { bn: 'ভালো', en: 'Good' }
          : { bn: 'চমৎকার', en: 'Excellent' };
    return {
      ok: true,
      headline: fmt(vo2),
      headlineLabel: { bn: 'ভিওটু ম্যাক্স (মিলি/কেজি/মিনিট)', en: 'VO2 max (ml/kg/min)' },
      tiles: [
        { label: { bn: 'আনুমানিক সর্বোচ্চ হৃদস্পন্দন', en: 'Estimated max heart rate' }, value: `${fmt(hrMax)} bpm` },
        { label: { bn: 'হৃদস্পন্দনের অনুপাত', en: 'Heart-rate ratio' }, value: fmt(ratio) },
        { label: { bn: 'ফিটনেস ধারণা', en: 'Fitness band' }, value: `${band.bn} / ${band.en}` },
      ],
      note: {
        bn: `মান যত বেশি, ফিটনেস তত ভালো ধরা হয় — তবে এই শ্রেণি বয়স ও লিঙ্গ অনুযায়ী বদলায় না, তাই শুধু সাধারণ ধারণা — চিকিৎসা পরামর্শ নয়। বয়স দিয়ে সর্বোচ্চ হৃদস্পন্দন অনুমান করায় কিছুটা ভুল থাকতে পারে।`,
        en: `Higher is fitter, but this band is not adjusted for age or sex, so it is a general guide only — not medical advice. Estimating max heart rate from age adds some error.`,
      },
      copyText: `VO2 max estimate: 15.3 x (${fmt(hrMax)} / ${fmt(rest)}) = ${fmt(vo2)} ml/kg/min`,
    };
  },
};
