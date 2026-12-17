// Eduvelto — Wedding Guest Food Calculator (generated tool, 17 Dec 2026).
//
// Per-guest quantities are EDITABLE ESTIMATE defaults, not standards:
// every amount can be changed to match the menu, the caterer's advice
// or family practice, and an item set to 0 is left out. The tool only
// multiplies guests × per-guest amount, plus an optional wastage
// buffer. No price is stated or estimated anywhere.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth23B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number, digits = 2): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth23B).
  const a = Math.abs(n);
  const d =
    n !== 0 && a < 10 ** -digits
      ? Math.min(15, Math.max(digits, Math.ceil(-Math.log10(a)) + 2))
      : digits;
  return n.toLocaleString('en-US', { maximumFractionDigits: d });
}

export const weddingGuestFoodCalculatorSpec: GeneratedToolSpec = {
  slug: 'wedding-guest-food-calculator',
  category: 'utility',
  titleBn: 'বিয়ের অতিথির খাবারের হিসাব',
  titleEn: 'Wedding Guest Food Calculator',
  descriptionBn: 'অতিথির সংখ্যা ও জনপ্রতি খাবারের আনুমানিক পরিমাণ বসিয়ে চাল, মাংস, আলু, পেঁয়াজ ও তেলের মোট হিসাব করুন।',
  descriptionEn: 'Enter guest count and editable per-guest estimates to get total rice, meat, potato, onion and oil for a wedding feast.',
  crumbBn: 'বিয়ের খাবারের হিসাব',
  crumbEn: 'Wedding Guest Food',
  relatedSlugs: ['wedding-budget-planner', 'mess-meal-rate-calculator', 'bazar-budget-calculator'],
  icon: 'cake',
  keywords: [
    'wedding guest food calculator', 'how much rice for 200 guests', 'catering quantity calculator',
    'বিয়ের খাবারের হিসাব', '২০০ অতিথির জন্য কত চাল', 'অনুষ্ঠানের রান্নার হিসাব',
  ],
  sourceNote: {
    bn: 'জনপ্রতি পরিমাণগুলো শুধু সম্পাদনযোগ্য অনুমান, কোনো নির্দিষ্ট মান নয় — মেনু ও বাবুর্চি বা ক্যাটারারের পরামর্শ অনুযায়ী বদলে নিন (ডিসেম্বর ২০২৬)।',
    en: 'Per-guest amounts are editable estimates only, not fixed standards — adjust them to your menu and your cook or caterer’s advice (December 2026).',
  },
  fields: [
    {
      key: 'guests',
      kind: 'number',
      label: { bn: 'অতিথির সংখ্যা', en: 'Number of guests' },
      min: 1,
      max: 100000,
      step: 1,
      defaultValue: 200,
    },
    {
      key: 'riceGrams',
      kind: 'number',
      label: { bn: 'জনপ্রতি কাঁচা চাল (গ্রাম, আনুমানিক)', en: 'Raw rice per guest (grams, estimate)' },
      hint: {
        bn: 'আনুমানিক মান — পোলাও/বিরিয়ানি নাকি সাদা ভাত, তার ওপর বদলে নিন। না লাগলে ০ বসান।',
        en: 'An estimate — adjust for polao/biriyani or plain rice. Enter 0 to leave it out.',
      },
      min: 0,
      max: 5000,
      step: 10,
      defaultValue: 120,
    },
    {
      key: 'meatGrams',
      kind: 'number',
      label: { bn: 'জনপ্রতি মাংস (গ্রাম, আনুমানিক)', en: 'Meat per guest (grams, estimate)' },
      hint: {
        bn: 'আনুমানিক মান — হাড়সহ নাকি হাড় ছাড়া, তার ওপর বদলে নিন। না লাগলে ০ বসান।',
        en: 'An estimate — adjust for bone-in or boneless meat. Enter 0 to leave it out.',
      },
      min: 0,
      max: 5000,
      step: 10,
      defaultValue: 150,
    },
    {
      key: 'potatoGrams',
      kind: 'number',
      label: { bn: 'জনপ্রতি আলু (গ্রাম, আনুমানিক)', en: 'Potato per guest (grams, estimate)' },
      min: 0,
      max: 5000,
      step: 10,
      defaultValue: 80,
    },
    {
      key: 'onionGrams',
      kind: 'number',
      label: { bn: 'জনপ্রতি পেঁয়াজ (গ্রাম, আনুমানিক)', en: 'Onion per guest (grams, estimate)' },
      min: 0,
      max: 5000,
      step: 5,
      defaultValue: 40,
    },
    {
      key: 'oilMl',
      kind: 'number',
      label: { bn: 'জনপ্রতি তেল (মিলিলিটার, আনুমানিক)', en: 'Cooking oil per guest (ml, estimate)' },
      min: 0,
      max: 5000,
      step: 5,
      defaultValue: 30,
    },
    {
      key: 'wastagePercent',
      kind: 'number',
      label: { bn: 'অতিরিক্ত বাফার (%)', en: 'Extra buffer (%)' },
      hint: {
        bn: 'অতিথি বেড়ে যাওয়া বা অপচয়ের জন্য বাড়তি ধরা। না চাইলে ০ বসান।',
        en: 'Extra allowance for more guests or wastage. Enter 0 for none.',
      },
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 10,
    },
  ],
  example: {
    inputs: {
      guests: 200, riceGrams: 120, meatGrams: 150, potatoGrams: 80,
      onionGrams: 40, oilMl: 30, wastagePercent: 10,
    },
    headline: '26.4 kg',
  },
  compute: (inputs) => {
    const guests = num(inputs.guests);
    const rice = num(inputs.riceGrams);
    const meat = num(inputs.meatGrams);
    const potato = num(inputs.potatoGrams);
    const onion = num(inputs.onionGrams);
    const oil = num(inputs.oilMl);
    const wastage = num(inputs.wastagePercent);
    const amounts = [rice, meat, potato, onion, oil];
    if (!Number.isFinite(guests) || !Number.isInteger(guests) || guests < 1 || guests > 100000) {
      return {
        ok: false,
        error: {
          bn: 'অতিথির সংখ্যা ১ থেকে ১,০০,০০০-এর মধ্যে পূর্ণসংখ্যায় বসান।',
          en: 'Number of guests must be a whole number from 1 to 100,000.',
        },
      };
    }
    if (amounts.some((a) => !Number.isFinite(a) || a < 0 || a > 5000)
      || !Number.isFinite(wastage) || wastage < 0 || wastage > 100) {
      return {
        ok: false,
        error: {
          bn: 'জনপ্রতি পরিমাণ ০ বা তার বেশি এবং বাফার ০–১০০%-এর মধ্যে বসান।',
          en: 'Per-guest amounts must be 0 or more and the buffer between 0 and 100%.',
        },
      };
    }
    if (amounts.every((a) => a === 0)) {
      return {
        ok: false,
        error: {
          bn: 'অন্তত একটি আইটেমের জনপ্রতি পরিমাণ বসান।',
          en: 'Enter a per-guest amount for at least one item.',
        },
      };
    }
    const factor = (guests * (1 + wastage / 100)) / 1000;
    const riceKg = rice * factor;
    const meatKg = meat * factor;
    const potatoKg = potato * factor;
    const onionKg = onion * factor;
    const oilLitres = oil * factor;
    // Headline is the first item actually included: with rice set to
    // 0 (left out) it used to headline a misleading "0 kg" (depth23B).
    const headlineItems = [
      { value: riceKg, unit: 'kg', label: { bn: 'মোট কাঁচা চাল (বাফারসহ)', en: 'Total raw rice (with buffer)' } },
      { value: meatKg, unit: 'kg', label: { bn: 'মোট মাংস (বাফারসহ)', en: 'Total meat (with buffer)' } },
      { value: potatoKg, unit: 'kg', label: { bn: 'মোট আলু (বাফারসহ)', en: 'Total potato (with buffer)' } },
      { value: onionKg, unit: 'kg', label: { bn: 'মোট পেঁয়াজ (বাফারসহ)', en: 'Total onion (with buffer)' } },
      { value: oilLitres, unit: 'litre', label: { bn: 'মোট তেল (বাফারসহ)', en: 'Total cooking oil (with buffer)' } },
    ];
    const head = headlineItems.find((item) => item.value > 0) ?? headlineItems[0];
    return {
      ok: true,
      headline: `${fmt(head.value)} ${head.unit}`,
      headlineLabel: head.label,
      tiles: [
        { label: { bn: 'মোট মাংস', en: 'Total meat' }, value: `${fmt(meatKg)} kg` },
        { label: { bn: 'মোট আলু', en: 'Total potato' }, value: `${fmt(potatoKg)} kg` },
        { label: { bn: 'মোট পেঁয়াজ', en: 'Total onion' }, value: `${fmt(onionKg)} kg` },
        { label: { bn: 'মোট তেল', en: 'Total cooking oil' }, value: `${fmt(oilLitres)} litre` },
        { label: { bn: 'অতিথি ও বাফার', en: 'Guests and buffer' }, value: `${fmt(guests)} + ${fmt(wastage)}%` },
      ],
      note: {
        bn: 'জনপ্রতি পরিমাণগুলো আনুমানিক — মেনু, পরিবেশনের ধরন ও অতিথিদের খাওয়ার অভ্যাস অনুযায়ী বাবুর্চি বা ক্যাটারারের সঙ্গে মিলিয়ে বদলে নিন। শিশু অতিথি বেশি হলে জনপ্রতি পরিমাণ কমিয়ে ধরতে পারেন। মসলা, লবণ ও অন্যান্য উপকরণ এই হিসাবে নেই।',
        en: 'Per-guest amounts are estimates — adjust them with your cook or caterer for the menu, serving style and how your guests eat. With many child guests you may lower the per-guest amounts. Spices, salt and other ingredients are not included.',
      },
      copyText: `Wedding food for ${fmt(guests)} guests (+${fmt(wastage)}% buffer): rice ${fmt(riceKg)} kg, meat ${fmt(meatKg)} kg, potato ${fmt(potatoKg)} kg, onion ${fmt(onionKg)} kg, oil ${fmt(oilLitres)} litre. Per-guest amounts are estimates.`,
    };
  },
};
