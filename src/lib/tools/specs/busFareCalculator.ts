// Eduvelto — Bus Fare Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Fare = per-km rate × distance, rounded up to whole taka, with the
// minimum fare applied. BRTA rates from 22 September 2026: Dhaka and
// Chattogram city buses ৳2.70/km, DTCA-area buses and minibuses
// ৳2.60/km, inter-district and long-distance buses ৳2.40/km. Minimum
// fare is ৳10 for buses and ৳8 for minibuses.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth16A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const BUS_RATES: Record<string, { rate: number; minFare: number }> = {
  'dhaka-city': { rate: 2.7, minFare: 10 },
  // Bus and minibus share the per-km rate but not the minimum fare
  // (৳10 vs ৳8), so they are separate options (depth16A).
  'dtca-bus': { rate: 2.6, minFare: 10 },
  'dtca-minibus': { rate: 2.6, minFare: 8 },
  'inter-district': { rate: 2.4, minFare: 10 },
};

export const busFareCalculatorSpec: GeneratedToolSpec = {
  slug: 'bus-fare-calculator',
  category: 'utility',
  titleBn: 'বাস ভাড়া ক্যালকুলেটর',
  titleEn: 'Bus Fare Calculator',
  descriptionBn: 'রুটের ধরন ও দূরত্ব বসিয়ে বাস ভাড়া বের করুন — প্রতি কিলোমিটারের হার ধরা আছে।',
  descriptionEn: 'Pick the route type and enter the distance to work out the bus fare from the per-km rate.',
  crumbBn: 'বাস ভাড়া',
  crumbEn: 'Bus Fare',
  relatedSlugs: ['fuel-cost-calculator', 'vehicle-tax-calculator', 'driving-licence-fee-calculator'],
  icon: 'seatGrid',
  keywords: [
    'bus fare calculator Bangladesh', 'BRTA bus fare per km', 'Dhaka bus fare',
    'বাস ভাড়া ক্যালকুলেটর', 'বাস ভাড়া প্রতি কিলোমিটার',
  ],
  sourceNote: {
    bn: 'উৎস: সড়ক পরিবহন ও মহাসড়ক বিভাগের গেজেট — BRTA ভাড়া: ঢাকা ও চট্টগ্রাম মহানগর বাস ২.৭০ টাকা/কিমি, আন্তঃজেলা বাস ২.৪০ টাকা/কিমি; কার্যকর ২২ সেপ্টেম্বর ২০২৬ (TBS, ২৩ সেপ্টেম্বর ২০২৬)।',
    en: 'Source: Road Transport and Highways Division gazette — BRTA fares: Dhaka & Chattogram city buses ৳2.70/km, inter-district buses ৳2.40/km; effective 22 September 2026 (TBS, 23 September 2026).',
  },
  fields: [
    {
      key: 'routeType',
      kind: 'select',
      label: { bn: 'রুটের ধরন', en: 'Route type' },
      options: [
        { value: 'dhaka-city', label: { bn: 'ঢাকা ও চট্টগ্রাম মহানগর বাস', en: 'Dhaka & Chattogram city bus' } },
        { value: 'dtca-bus', label: { bn: 'ঢাকা পরিবহন সমন্বয় এলাকার বাস', en: 'DTCA-area bus' } },
        { value: 'dtca-minibus', label: { bn: 'ঢাকা পরিবহন সমন্বয় এলাকার মিনিবাস', en: 'DTCA-area minibus' } },
        { value: 'inter-district', label: { bn: 'আন্তঃজেলা ও দূরপাল্লার বাস', en: 'Inter-district & long-distance bus' } },
      ],
    },
    {
      key: 'distanceKm',
      kind: 'number',
      label: { bn: 'দূরত্ব (কিলোমিটার)', en: 'Distance (kilometres)' },
      min: 1,
      max: 1000,
      step: 1,
      defaultValue: 10,
    },
  ],
  example: { inputs: { routeType: 'dhaka-city', distanceKm: 10 }, headline: '৳27' },
  compute: (inputs) => {
    const route = typeof inputs.routeType === 'string' ? inputs.routeType : '';
    const km = num(inputs.distanceKm);
    const entry = Object.prototype.hasOwnProperty.call(BUS_RATES, route) ? BUS_RATES[route] : undefined;
    if (!entry || !Number.isFinite(km)) {
      return {
        ok: false,
        error: {
          bn: 'রুটের ধরন বাছুন ও দূরত্ব ঠিকভাবে বসান।',
          en: 'Pick the route type and enter the distance correctly.',
        },
      };
    }
    if (km < 1 || km > 1000) {
      return {
        ok: false,
        error: {
          bn: 'দূরত্ব ১ থেকে ১,০০০ কিলোমিটারের মধ্যে হতে হবে।',
          en: 'Distance must be between 1 and 1,000 kilometres.',
        },
      };
    }
    const rawFare = entry.rate * km;
    // Epsilon: 2.70 × 20 km is 54.00000000000005 in floats and must
    // not ceil to ৳55 (depth16A).
    const fare = Math.max(Math.ceil(rawFare - 1e-9), entry.minFare);
    return {
      ok: true,
      headline: `৳${fmt(fare)}`,
      headlineLabel: { bn: 'বাস ভাড়া', en: 'Bus fare' },
      tiles: [
        { label: { bn: 'বাস ভাড়া', en: 'Bus fare' }, value: `৳${fmt(fare)}` },
        { label: { bn: 'প্রতি কিলোমিটারের হার', en: 'Rate per km' }, value: `৳${entry.rate.toFixed(2)}/km` },
        { label: { bn: 'দূরত্ব', en: 'Distance' }, value: `${fmt(km)} km` },
      ],
      note: {
        bn: 'ভাড়া বদলাতে পারে — চলতি হার বাসে টাঙানো ভাড়ার তালিকায় দেখে নিন। গ্যাসচালিত বাস ও এসি বাস এই হারের আওতায় পড়ে না; দূরপাল্লায় সেতু ও সড়কের টোল আলাদা যোগ হয়।',
        en: 'Fares can change — check the fare chart displayed in the bus for the current rate. Gas-run and air-conditioned buses are not covered by these rates; bridge and road tolls are added separately on long routes.',
      },
      copyText: `Bus fare: ${fmt(km)} km × ৳${entry.rate.toFixed(2)}/km, rounded up to whole taka with the ৳${fmt(entry.minFare)} minimum fare, = ৳${fmt(fare)}.`,
    };
  },
};
