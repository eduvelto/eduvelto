// Eduvelto — Smoking Cost Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Money spent = cigarettes per day × 365 × years × price per stick.
// Total cigarettes = per day × 365 × years. Life lost = total
// cigarettes × minutes per cigarette (male 17 min, female 22 min),
// per Jackson, Jarvis & West (2025), an update of Shaw et al.
// (BMJ, 2000), whose figure was 11 minutes per cigarette.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const smokingCostCalculatorSpec: GeneratedToolSpec = {
  slug: 'smoking-cost-calculator',
  category: 'health',
  titleBn: 'ধূমপান খরচ ক্যালকুলেটর',
  titleEn: 'Smoking Cost Calculator',
  descriptionBn: 'প্রতিদিন কয়টি সিগারেট আর দাম কত, সেই হিসেবে মোট খরচ ও হারানো সময় হিসাব করুন।',
  descriptionEn: 'Add up what smoking costs in money and time from cigarettes per day, price per stick and years smoked.',
  crumbBn: 'ধূমপান খরচ',
  crumbEn: 'Smoking Cost',
  relatedSlugs: ['water-intake-calculator', 'bmi-calculator', 'heart-rate-zone-calculator'],
  icon: 'heart',
  keywords: [
    'smoking cost calculator', 'how much does smoking cost', 'cigarettes per year cost',
    'ধূমপান খরচ ক্যালকুলেটর', 'সিগারেটের খরচ', 'ধূমপানে কত টাকা যায়',
  ],
  sourceNote: {
    bn: 'তথ্য: প্রতি সিগারেটে গড়ে পুরুষের ১৭ মিনিট ও নারীর ২২ মিনিট আয়ু কমে — Jackson, Jarvis ও West, ২০২৫ (Shaw প্রমুখ, BMJ ২০০০-এর হালনাগাদ) (ডিসেম্বর ২০২৬)।',
    en: 'Figures: each cigarette costs on average 17 minutes of life for men and 22 for women — Jackson, Jarvis & West, 2025 (update of Shaw et al., BMJ 2000) (December 2026).',
  },
  fields: [
    {
      key: 'perDay',
      kind: 'number',
      label: { bn: 'প্রতিদিন সিগারেট', en: 'Cigarettes per day' },
      min: 0,
      step: 1,
      defaultValue: 10,
    },
    {
      key: 'price',
      kind: 'number',
      label: { bn: 'একটির দাম (৳)', en: 'Price per stick (৳)' },
      min: 0,
      step: 0.5,
      defaultValue: 12,
    },
    {
      key: 'years',
      kind: 'number',
      label: { bn: 'কত বছর ধরে', en: 'Years smoked' },
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 5,
    },
    {
      key: 'sex',
      kind: 'select',
      label: { bn: 'লিঙ্গ', en: 'Sex' },
      options: [
        { value: 'male', label: { bn: 'পুরুষ', en: 'Male' } },
        { value: 'female', label: { bn: 'নারী', en: 'Female' } },
      ],
    },
  ],
  example: { inputs: { perDay: 10, price: 12, years: 5, sex: 'male' }, headline: '৳219,000' },
  compute: (inputs) => {
    const perDay = Number(inputs.perDay);
    const price = Number(inputs.price);
    const years = Number(inputs.years);
    const sex = String(inputs.sex);
    if (!Number.isFinite(perDay) || !Number.isFinite(price) || !Number.isFinite(years)) {
      return {
        ok: false,
        error: {
          bn: 'সিগারেটের সংখ্যা, দাম ও বছর ঠিকভাবে বসান।',
          en: 'Enter the cigarettes per day, price and years correctly.',
        },
      };
    }
    if (perDay < 0) {
      return {
        ok: false,
        error: {
          bn: 'প্রতিদিনের সিগারেট ০ বা তার বেশি হতে হবে।',
          en: 'Cigarettes per day must be 0 or more.',
        },
      };
    }
    if (price < 0) {
      return {
        ok: false,
        error: {
          bn: 'একটির দাম ০ বা তার বেশি হতে হবে।',
          en: 'The price per stick must be 0 or more.',
        },
      };
    }
    if (years < 0 || years > 100) {
      return {
        ok: false,
        error: {
          bn: 'বছর ০ থেকে ১০০-এর মধ্যে হতে হবে।',
          en: 'Years must be between 0 and 100.',
        },
      };
    }
    if (sex !== 'male' && sex !== 'female') {
      return {
        ok: false,
        error: {
          bn: 'লিঙ্গের একটি বিকল্প বাছুন।',
          en: 'Choose one of the sex options.',
        },
      };
    }
    const totalCigarettes = perDay * 365 * years;
    const totalSpent = totalCigarettes * price;
    const minutesPerCigarette = sex === 'male' ? 17 : 22;
    const minutesLost = totalCigarettes * minutesPerCigarette;
    const daysLost = minutesLost / 1440;
    if (!Number.isFinite(totalSpent) || !Number.isFinite(totalCigarettes)) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter all the numbers correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: `৳${fmt(totalSpent)}`,
      headlineLabel: { bn: 'মোট খরচ', en: 'Total money spent' },
      tiles: [
        { label: { bn: 'মোট সিগারেট', en: 'Total cigarettes' }, value: fmt(totalCigarettes) },
        { label: { bn: 'হারানো সময়', en: 'Life lost' }, value: `${fmt(daysLost)} দিন` },
        { label: { bn: 'বছরে খরচ', en: 'Cost per year' }, value: `৳${fmt(perDay * 365 * price)}` },
      ],
      note: {
        bn: 'ছাড়ার সিদ্ধান্ত নিলে প্রতিটি সিগারেট কমানোই অগ্রগতি — আর সাহায্য লাগলে চিকিৎসকের সঙ্গে কথা বলুন।',
        en: 'If you decide to quit, every cigarette cut is progress — and a doctor can help if you want support.',
      },
      copyText: `Smoking ${fmt(perDay)}/day at ৳${fmt(price)} each for ${fmt(years)} years: ৳${fmt(totalSpent)} spent, ${fmt(totalCigarettes)} cigarettes, ${fmt(daysLost)} days of life lost`,
    };
  },
};
