// Eduvelto — Electricity Unit Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Units consumed: kWh = watts × hours ÷ 1000. Daily units use the hours
// per day; monthly units multiply the daily figure by 30. Pure physics —
// no tariff rate is used here.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const electricityUnitCalculatorSpec: GeneratedToolSpec = {
  slug: 'electricity-unit-calculator',
  category: 'utility',
  titleBn: 'বিদ্যুৎ ইউনিট ক্যালকুলেটর',
  titleEn: 'Electricity Unit Calculator',
  descriptionBn: 'যেকোনো যন্ত্রের ওয়াট ও দৈনিক ব্যবহার থেকে দিনে ও মাসে কত ইউনিট বিদ্যুৎ খরচ হয় তা বের করুন।',
  descriptionEn: 'Work out how many units of electricity any appliance uses per day and per month from its watts and daily use.',
  crumbBn: 'বিদ্যুৎ ইউনিট',
  crumbEn: 'Electricity Units',
  relatedSlugs: ['electricity-bill-calculator', 'gas-bill-calculator', 'bulb-wattage-converter'],
  icon: 'bolt',
  keywords: [
    'electricity unit calculator', 'kwh calculator watts hours', 'how many units does appliance use',
    'বিদ্যুৎ ইউনিট ক্যালকুলেটর', 'কত ইউনিট বিদ্যুৎ খরচ', 'ওয়াট থেকে ইউনিট',
  ],
  sourceNote: {
    bn: 'সূত্র: ইউনিট (kWh) = ওয়াট × ঘণ্টা ÷ ১০০০ — আপনার দেওয়া সংখ্যা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: units (kWh) = watts × hours ÷ 1000, calculated from your figures (December 2026).',
  },
  fields: [
    {
      key: 'watts',
      kind: 'number',
      label: { bn: 'যন্ত্রের ওয়াট', en: 'Appliance watts' },
      min: 1,
      max: 10000,
      step: 10,
      defaultValue: 100,
    },
    {
      key: 'hoursPerDay',
      kind: 'number',
      label: { bn: 'দিনে কত ঘণ্টা চলে', en: 'Hours used per day' },
      min: 0,
      max: 24,
      step: 0.5,
      defaultValue: 8,
    },
    {
      key: 'quantity',
      kind: 'number',
      label: { bn: 'যন্ত্রের সংখ্যা', en: 'Number of appliances' },
      min: 1,
      max: 100,
      step: 1,
      defaultValue: 1,
    },
  ],
  example: { inputs: { watts: 100, hoursPerDay: 8, quantity: 1 }, headline: '0.8 kWh' },
  compute: (inputs) => {
    const watts = Number(inputs.watts);
    const hours = Number(inputs.hoursPerDay);
    const qty = Number(inputs.quantity);
    if (!Number.isFinite(watts) || !Number.isFinite(hours) || !Number.isFinite(qty)) {
      return {
        ok: false,
        error: {
          bn: 'ওয়াট, ঘণ্টা ও সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter the watts, hours and quantity correctly.',
        },
      };
    }
    if (watts < 1 || watts > 10000) {
      return {
        ok: false,
        error: {
          bn: 'ওয়াট ১ থেকে ১০,০০০-এর মধ্যে হতে হবে।',
          en: 'Watts must be between 1 and 10,000.',
        },
      };
    }
    if (hours < 0 || hours > 24) {
      return {
        ok: false,
        error: {
          bn: 'দৈনিক ব্যবহার ০ থেকে ২৪ ঘণ্টার মধ্যে হতে হবে।',
          en: 'Daily use must be between 0 and 24 hours.',
        },
      };
    }
    if (qty < 1 || qty > 100 || !Number.isInteger(qty)) {
      return {
        ok: false,
        error: {
          bn: 'যন্ত্রের সংখ্যা ১ থেকে ১০০-এর মধ্যে হতে হবে।',
          en: 'The quantity must be between 1 and 100.',
        },
      };
    }
    const daily = (watts * hours * qty) / 1000;
    const monthly = daily * 30;
    return {
      ok: true,
      headline: `${fmt(daily)} kWh`,
      headlineLabel: { bn: 'ইউনিট প্রতিদিন', en: 'Units per day' },
      tiles: [
        { label: { bn: 'ইউনিট প্রতি মাসে', en: 'Units per month' }, value: `${fmt(monthly)} kWh` },
        { label: { bn: 'মোট ওয়াট', en: 'Total watts' }, value: `${fmt(watts * qty)} W` },
        { label: { bn: 'দৈনিক ব্যবহার', en: 'Daily use' }, value: `${fmt(hours)} ঘণ্টা` },
      ],
      note: {
        bn: 'এটি শুধু ইউনিটের হিসাব — টাকার বিল জানতে ইউনিটকে আপনার বিদ্যুৎ বিলের হার দিয়ে গুণ করুন। মাস ৩০ দিন ধরা হয়েছে।',
        en: 'This counts units only — to get the bill in money, multiply the units by your electricity tariff rate. A month is taken as 30 days.',
      },
      copyText: `${fmt(watts)} W × ${fmt(hours)} hours × ${fmt(qty)} = ${fmt(daily)} kWh per day, ${fmt(monthly)} kWh per month.`,
    };
  },
};
