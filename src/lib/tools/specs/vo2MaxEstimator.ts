// Eduvelto — VO2 Max Estimator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Uth et al. (2004) heart-rate ratio method: VO2max = 15.3 x (HRmax/HRrest),
// with HRmax estimated by the Tanaka formula 208 - 0.7 x age. Estimate only,
// not a lab measurement; the method was developed in well-trained men and
// an age-predicted HRmax adds error.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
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
    bn: 'উথ ও অন্যান্য (২০০৪) হার্ট রেট রেশিও পদ্ধতি; সর্বোচ্চ হৃদস্পন্দন তানাকা সূত্র (২০৮ − ০.৭ × বয়স) দিয়ে অনুমান। শুধু অনুমান, ল্যাব পরিমাপ নয়।',
    en: 'Uth et al. (2004) heart-rate ratio method; maximum heart rate estimated by the Tanaka formula (208 − 0.7 × age). Estimate only, not a lab measurement.',
  },
  fields: [
    {
      key: 'age',
      kind: 'number',
      label: { bn: 'বয়স (বছর)', en: 'Age (years)' },
      min: 10,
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
    const age = Number(inputs.age);
    const rest = Number(inputs.restingHr);
    if (!Number.isFinite(age) || !Number.isFinite(rest) || age < 10 || age > 90 || rest < 30 || rest > 120) {
      return {
        ok: false,
        error: {
          bn: 'বয়স ও বিশ্রামের হৃদস্পন্দন ঠিকভাবে বসান।',
          en: 'Enter your age and resting heart rate correctly.',
        },
      };
    }
    const hrMax = 208 - 0.7 * age;
    const ratio = hrMax / rest;
    const vo2 = 15.3 * ratio;
    const band = vo2 < 35
      ? { bn: 'গড়ের নিচে', en: 'Below average' }
      : vo2 < 45
        ? { bn: 'গড়', en: 'Average' }
        : vo2 < 55
          ? { bn: 'ভালো', en: 'Good' }
          : { bn: 'চমৎকার', en: 'Excellent' };
    return {
      ok: true,
      headline: fmt(vo2),
      headlineLabel: { bn: 'ভিওটু ম্যাক্স (মিলি/কেজি/মিনিট)', en: 'VO2 max (ml/kg/min)' },
      tiles: [
        { label: { bn: 'আনুমানিক সর্বোচ্চ হৃদস্পন্দন', en: 'Estimated max heart rate' }, value: `${fmt(hrMax)} bpm` },
        { label: { bn: 'হৃদস্পন্দনের অনুপাত', en: 'Heart-rate ratio' }, value: fmt(ratio) },
        { label: { bn: 'ফিটনেস ধারণা', en: 'Fitness band' }, value: band.bn },
      ],
      note: {
        bn: `মান যত বেশি, ফিটনেস তত ভালো ধরা হয় — তবে এই শ্রেণি শুধু সাধারণ ধারণা। বয়স দিয়ে সর্বোচ্চ হৃদস্পন্দন অনুমান করায় কিছুটা ভুল থাকতে পারে।`,
        en: `Higher is fitter, but this band is a general guide only. Estimating max heart rate from age adds some error.`,
      },
      copyText: `VO2 max estimate: 15.3 x (${fmt(hrMax)} / ${fmt(rest)}) = ${fmt(vo2)} ml/kg/min`,
    };
  },
};
