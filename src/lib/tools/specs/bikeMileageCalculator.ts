// Eduvelto — Bike Mileage Calculator (generated tool, 16 Dec 2026).
//
// Actual mileage from a fill-up: mileage = distance travelled ÷ fuel
// used. Cost per km and monthly cost use the fuel price the user
// enters — no pump price is stated here, prices change by notice.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const bikeMileageCalculatorSpec: GeneratedToolSpec = {
  slug: 'bike-mileage-calculator',
  category: 'utility',
  titleBn: 'বাইক মাইলেজ ক্যালকুলেটর',
  titleEn: 'Bike Mileage Calculator',
  descriptionBn: 'চলা দূরত্ব ও খরচ হওয়া তেল থেকে বাইকের মাইলেজ, প্রতি কিলোমিটারের খরচ ও মাসিক তেল খরচ বের করুন।',
  descriptionEn: 'Work out your bike mileage, cost per kilometre and monthly fuel cost from distance travelled and fuel used.',
  crumbBn: 'বাইক মাইলেজ',
  crumbEn: 'Bike Mileage',
  relatedSlugs: ['fuel-cost-calculator', 'bus-fare-calculator', 'vehicle-tax-calculator'],
  icon: 'gauge',
  keywords: [
    'bike mileage calculator', 'motorcycle km per litre calculator', 'bike fuel average calculator',
    'বাইক মাইলেজ ক্যালকুলেটর', 'বাইক প্রতি লিটারে কত কিমি', 'মোটরসাইকেল মাইলেজ হিসাব',
  ],
  sourceNote: {
    bn: 'সূত্র: মাইলেজ = চলা দূরত্ব ÷ খরচ হওয়া তেল — দূরত্ব, তেল ও দাম আপনার দেওয়া (ডিসেম্বর ২০২৬)।',
    en: 'Formula: mileage = distance travelled ÷ fuel used — distance, fuel and price are yours to enter (December 2026).',
  },
  fields: [
    {
      key: 'distanceKm',
      kind: 'number',
      label: { bn: 'চলা দূরত্ব (কিলোমিটার)', en: 'Distance travelled (km)' },
      min: 1,
      max: 100000,
      step: 1,
      defaultValue: 180,
    },
    {
      key: 'fuelLitres',
      kind: 'number',
      label: { bn: 'খরচ হওয়া তেল (লিটার)', en: 'Fuel used (litres)' },
      min: 0.1,
      max: 1000,
      step: 0.1,
      defaultValue: 4,
    },
    {
      key: 'fuelPricePerLitre',
      kind: 'number',
      label: { bn: 'তেলের দাম (টাকা/লিটার)', en: 'Fuel price (taka/litre)' },
      hint: { bn: 'পাম্পের চলতি দাম বসান; না জানলে শূন্য রাখুন।', en: 'Enter the current pump price, or leave zero.' },
      min: 0,
      max: 1000,
      step: 1,
      defaultValue: 0,
    },
    {
      key: 'monthlyKm',
      kind: 'number',
      label: { bn: 'মাসে মোট চলা (কিলোমিটার)', en: 'Distance per month (km)' },
      min: 0,
      max: 100000,
      step: 10,
      defaultValue: 900,
    },
  ],
  example: {
    inputs: { distanceKm: 180, fuelLitres: 4, fuelPricePerLitre: 120, monthlyKm: 900 },
    headline: '45 কিমি/লিটার',
  },
  compute: (inputs) => {
    const distance = Number(inputs.distanceKm);
    const litres = Number(inputs.fuelLitres);
    const price = Number(inputs.fuelPricePerLitre);
    const monthlyKm = Number(inputs.monthlyKm);
    if (![distance, litres, price, monthlyKm].every(Number.isFinite)) {
      return {
        ok: false,
        error: {
          bn: 'দূরত্ব, তেলের পরিমাণ, দাম ও মাসিক চলা ঠিকভাবে বসান।',
          en: 'Enter the distance, fuel used, price and monthly distance correctly.',
        },
      };
    }
    if (distance < 1 || distance > 100000 || litres < 0.1 || litres > 1000
      || price < 0 || price > 1000 || monthlyKm < 0 || monthlyKm > 100000) {
      return {
        ok: false,
        error: {
          bn: 'দূরত্ব ১–১,০০,০০০ কিমি, তেল ০.১–১,০০০ লিটার ও দাম ০–১,০০০ টাকার মধ্যে হতে হবে।',
          en: 'Distance must be 1–100,000 km, fuel 0.1–1,000 litres and price 0–1,000 taka.',
        },
      };
    }
    const mileage = distance / litres;
    const costPerKm = price / mileage;
    const tripCost = litres * price;
    const monthlyLitres = monthlyKm / mileage;
    const monthlyCost = monthlyLitres * price;
    return {
      ok: true,
      headline: `${fmt(mileage)} কিমি/লিটার`,
      headlineLabel: { bn: 'আপনার বাইকের মাইলেজ', en: 'Your bike mileage' },
      tiles: [
        { label: { bn: 'প্রতি কিলোমিটারে খরচ', en: 'Cost per kilometre' }, value: `৳${fmt(costPerKm)}` },
        { label: { bn: 'এই দূরত্বে তেল খরচ', en: 'Fuel cost for this distance' }, value: `৳${fmt(tripCost)}` },
        { label: { bn: 'মাসে তেল লাগবে', en: 'Fuel needed per month' }, value: `${fmt(monthlyLitres)} লিটার` },
        { label: { bn: 'মাসিক তেল খরচ', en: 'Monthly fuel cost' }, value: `৳${fmt(monthlyCost)}` },
      ],
      note: {
        bn: 'সবচেয়ে নির্ভরযোগ্য মাপ: ট্যাংক ভরে মিটার নোট করুন, কিছুদিন চালান, তারপর আবার একই পর্যায় পর্যন্ত ভরুন — দ্বিতীয়বারের লিটারই খরচ হওয়া তেল। যানজট, গতি ও বোঝা অনুযায়ী মাইলেজ বদলায়।',
        en: 'Most reliable measure: fill the tank and note the odometer, ride for a while, then refill to the same level — the second fill is the fuel used. Mileage varies with traffic, speed and load.',
      },
      copyText: `Bike mileage: ${fmt(distance)} km on ${fmt(litres)} litres = ${fmt(mileage)} km/litre; cost per km ৳${fmt(costPerKm)}, monthly cost ৳${fmt(monthlyCost)} for ${fmt(monthlyKm)} km.`,
    };
  },
};
