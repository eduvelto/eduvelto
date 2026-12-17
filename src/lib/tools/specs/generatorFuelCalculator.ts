// Eduvelto — Generator Fuel Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Fuel = load (kW) × hours × specific consumption (L/kWh). Typical diesel
// gensets use 0.20–0.30 L/kWh (Cummins / EPA AP-42 data via CalcEngineer);
// the 0.30 default is the conservative end, so the estimate budgets
// enough fuel. Actual use varies by engine, size and load — the
// manufacturer's datasheet governs. Cost = fuel × price per litre.
import { parseLocalizedNumber } from '../banglaDigits';
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  // Tiny positive results must not round to a fake 0.
  if (n !== 0 && Math.abs(n) < 0.005) return n.toPrecision(2);
  const digits = n !== 0 && Math.abs(n) < 0.1 ? 4 : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

// Blank/missing/boolean inputs must never become 0 (a false health
// label or a fake ৳0 cost); Bangla-digit strings parse like the UI.
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

export const generatorFuelCalculatorSpec: GeneratedToolSpec = {
  slug: 'generator-fuel-calculator',
  category: 'utility',
  titleBn: 'জেনারেটর জ্বালানি ক্যালকুলেটর',
  titleEn: 'Generator Fuel Calculator',
  descriptionBn: 'লোড, চলার সময় ও জ্বালানি খরচের হার বসিয়ে মোট জ্বালানি ও খরচের হিসাব বের করুন।',
  descriptionEn: 'Enter the load, running hours and fuel rate to work out total fuel used and its cost.',
  crumbBn: 'জেনারেটর জ্বালানি',
  crumbEn: 'Generator Fuel',
  relatedSlugs: ['battery-life-calculator', 'ups-backup-calculator', 'fuel-cost-calculator'],
  icon: 'bolt',
  keywords: [
    'generator fuel calculator', 'diesel generator fuel consumption', 'genset fuel litres',
    'জেনারেটর জ্বালানি ক্যালকুলেটর', 'জেনারেটর তেল খরচ', 'জেনারেটর ডিজেল হিসাব',
  ],
  sourceNote: {
    bn: 'সাধারণ ডিজেল জেনসেটের খরচ ০.২০–০.৩০ L/kWh; ডিফল্ট ০.৩০ সতর্ক অনুমান — আসল খরচ মডেলভেদে বদলায় (ডিসেম্বর ২০২৬)।',
    en: 'Typical diesel gensets use 0.20–0.30 L/kWh; the 0.30 default is a cautious estimate — actual use varies by model (December 2026).',
  },
  fields: [
    {
      key: 'load',
      kind: 'number',
      label: { bn: 'লোড (কিলোওয়াট)', en: 'Load (kW)' },
      min: 0.1,
      max: 10000,
      step: 0.5,
      defaultValue: 5,
    },
    {
      key: 'hours',
      kind: 'number',
      label: { bn: 'চলবে (ঘণ্টা)', en: 'Running time (hours)' },
      min: 0.1,
      max: 720,
      step: 0.5,
      defaultValue: 8,
    },
    {
      key: 'rate',
      kind: 'number',
      label: { bn: 'জ্বালানি খরচ (লিটার/kWh)', en: 'Fuel consumption (litres/kWh)' },
      min: 0.05,
      max: 1,
      step: 0.05,
      defaultValue: 0.3,
    },
    {
      key: 'price',
      kind: 'number',
      label: { bn: 'জ্বালানির দাম (৳/লিটার)', en: 'Fuel price (৳/litre)' },
      min: 0,
      max: 1000,
      step: 1,
      defaultValue: 100,
    },
  ],
  example: { inputs: { load: 5, hours: 8, rate: 0.3, price: 100 }, headline: '12 L' },
  compute: (inputs) => {
    const load = num(inputs.load);
    const hours = num(inputs.hours);
    const rate = num(inputs.rate);
    const price = num(inputs.price);
    if (!Number.isFinite(load) || !Number.isFinite(hours) || !Number.isFinite(rate) || !Number.isFinite(price)) {
      return {
        ok: false,
        error: {
          bn: 'লোড, সময়, খরচের হার ও দাম ঠিকভাবে বসান।',
          en: 'Enter the load, hours, fuel rate and price correctly.',
        },
      };
    }
    if (load < 0.1 || load > 10000) {
      return {
        ok: false,
        error: {
          bn: 'লোড ০.১ থেকে ১০,০০০ কিলোওয়াটের মধ্যে হতে হবে।',
          en: 'Load must be between 0.1 and 10,000 kW.',
        },
      };
    }
    if (hours < 0.1 || hours > 720) {
      return {
        ok: false,
        error: {
          bn: 'চলার সময় ০.১ থেকে ৭২০ ঘণ্টার মধ্যে হতে হবে।',
          en: 'Running time must be between 0.1 and 720 hours.',
        },
      };
    }
    if (rate < 0.05 || rate > 1) {
      return {
        ok: false,
        error: {
          bn: 'জ্বালানি খরচের হার ০.০৫ থেকে ১ লিটার/kWh-এর মধ্যে হতে হবে।',
          en: 'Fuel consumption must be between 0.05 and 1 litre/kWh.',
        },
      };
    }
    if (price < 0 || price > 1000) {
      return {
        ok: false,
        error: {
          bn: 'জ্বালানির দাম ০ থেকে ১,০০০ টাকার মধ্যে হতে হবে।',
          en: 'Fuel price must be between ৳0 and ৳1,000 per litre.',
        },
      };
    }
    const energy = load * hours;
    const fuel = energy * rate;
    const cost = fuel * price;
    return {
      ok: true,
      headline: `${fmt(fuel)} L`,
      headlineLabel: { bn: 'মোট জ্বালানি লাগবে', en: 'Total fuel needed' },
      tiles: [
        { label: { bn: 'মোট বিদ্যুৎ', en: 'Total energy' }, value: `${fmt(energy)} kWh` },
        { label: { bn: 'মোট খরচ', en: 'Total cost' }, value: `৳${fmt(cost)}` },
        { label: { bn: 'ঘণ্টায় খরচ', en: 'Fuel per hour' }, value: `${fmt(load * rate)} L/h` },
      ],
      note: {
        bn: 'এটি একটি অনুমান। হালকা লোডে প্রতি kWh-এ খরচ বেড়ে যায়, তাই জেনারেটর ৫০–৮০% লোডে চালানো সাশ্রয়ী।',
        en: 'This is an estimate. Fuel per kWh rises at light load, so running a generator at 50–80% load is more economical.',
      },
      copyText: `Generator: ${fmt(load)} kW × ${fmt(hours)} h at ${fmt(rate)} L/kWh → ${fmt(fuel)} L, ৳${fmt(cost)}`,
    };
  },
};
