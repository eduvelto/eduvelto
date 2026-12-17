// Eduvelto — Septic Tank Size Calculator (generated tool, 17 Dec 2026).
//
// Required volume = users × per-capita wastewater (litres/day) ×
// retention days × (1 + sludge allowance %). Every rate here is the
// user's own assumption: the editable defaults are labelled as
// assumptions, never as an official standard, and the note tells the
// user to follow local rules and take an engineer's advice.
// 1 cubic foot = 28.316846592 litres. Suggested plan size assumes a
// length twice the width at the depth the user enters — stated on
// the page as an illustration, not a design.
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

const LITRES_PER_CUBIC_FOOT = 28.316846592;

export const septicTankSizeCalculatorSpec: GeneratedToolSpec = {
  slug: 'septic-tank-size-calculator',
  category: 'utility',
  titleBn: 'সেপটিক ট্যাংক আকার ক্যালকুলেটর',
  titleEn: 'Septic Tank Size Calculator',
  descriptionBn: 'ব্যবহারকারী, মাথাপিছু পানি ও ধারণের দিন থেকে সেপটিক ট্যাংকের প্রয়োজনীয় আয়তন ও মাপের ধারণা বের করুন।',
  descriptionEn: 'Estimate septic tank volume and plan size from users, per-person wastewater and retention days you enter.',
  crumbBn: 'সেপটিক ট্যাংক আকার',
  crumbEn: 'Septic Tank Size',
  relatedSlugs: ['water-tank-calculator', 'brick-calculator', 'concrete-calculator'],
  icon: 'home',
  keywords: [
    'septic tank size calculator', 'septic tank volume litres', 'septic tank length width depth',
    'সেপটিক ট্যাংক ক্যালকুলেটর', 'সেপটিক ট্যাংকের আকার হিসাব', 'সেপটিক ট্যাংক মাপ',
  ],
  sourceNote: {
    bn: 'সূত্র: আয়তন = ব্যবহারকারী × মাথাপিছু বর্জ্য পানি × ধারণের দিন × (১ + কাদার বাড়তি অংশ); সব হার আপনার ধরা অনুমান (ডিসেম্বর ২০২৬)।',
    en: 'Formula: volume = users × per-person wastewater × retention days × (1 + sludge allowance); every rate is your own assumption (December 2026).',
  },
  fields: [
    {
      key: 'users',
      kind: 'number',
      label: { bn: 'ব্যবহারকারীর সংখ্যা', en: 'Number of users' },
      min: 1,
      max: 1000,
      step: 1,
      defaultValue: 10,
    },
    {
      key: 'perCapitaLitres',
      kind: 'number',
      label: { bn: 'মাথাপিছু বর্জ্য পানি (লিটার/দিন)', en: 'Wastewater per person (litres/day)' },
      hint: {
        bn: 'অনুমান মাত্র, কোনো সরকারি মান নয়: নিজের বাড়ির পানি ব্যবহার অনুযায়ী বদলে নিন।',
        en: 'An assumption only, not an official standard: change it to match water use in your home.',
      },
      min: 1,
      max: 1000,
      step: 5,
      defaultValue: 100,
    },
    {
      key: 'retentionDays',
      kind: 'number',
      label: { bn: 'ধারণের সময় (দিন)', en: 'Retention time (days)' },
      hint: {
        bn: 'অনুমান মাত্র: পানি ট্যাংকে কত দিন থাকবে ধরে হিসাব করবেন, তা নিজে ঠিক করুন।',
        en: 'An assumption only: how many days of flow the tank should hold, as you decide.',
      },
      min: 0.5,
      max: 30,
      step: 0.5,
      defaultValue: 2,
    },
    {
      key: 'sludgeAllowancePercent',
      kind: 'number',
      label: { bn: 'কাদার জন্য বাড়তি অংশ (%)', en: 'Extra allowance for sludge (%)' },
      hint: {
        bn: 'অনুমান মাত্র: জমা কাদার জায়গার জন্য কত শতাংশ বাড়তি রাখবেন।',
        en: 'An assumption only: the extra percentage kept for settled sludge.',
      },
      min: 0,
      max: 200,
      step: 5,
      defaultValue: 25,
    },
    {
      key: 'depthFt',
      kind: 'number',
      label: { bn: 'ট্যাংকের গভীরতা (ফুট)', en: 'Tank depth (feet)' },
      hint: {
        bn: 'আপনার জায়গায় কত ফুট গভীর করা যাবে তা বসান; দৈর্ঘ্য-প্রস্থ সেই অনুযায়ী সাজানো হয়।',
        en: 'Enter the depth possible on your site; length and width are worked out from it.',
      },
      min: 1,
      max: 20,
      step: 0.5,
      defaultValue: 5,
    },
  ],
  example: {
    inputs: { users: 10, perCapitaLitres: 100, retentionDays: 2, sludgeAllowancePercent: 25, depthFt: 5 },
    headline: '2,500 লিটার',
  },
  compute: (inputs) => {
    const users = num(inputs.users);
    const perCapita = num(inputs.perCapitaLitres);
    const retentionDays = num(inputs.retentionDays);
    const sludgePercent = num(inputs.sludgeAllowancePercent);
    const depthFt = num(inputs.depthFt);
    if (![users, perCapita, retentionDays, sludgePercent, depthFt].every(Number.isFinite)) {
      return {
        ok: false,
        error: {
          bn: 'ব্যবহারকারী, মাথাপিছু পানি, ধারণের দিন, বাড়তি অংশ ও গভীরতা ঠিকভাবে বসান।',
          en: 'Enter the users, per-person wastewater, retention days, allowance and depth correctly.',
        },
      };
    }
    if (!Number.isInteger(users) || users < 1 || users > 1000
      || perCapita < 1 || perCapita > 1000
      || retentionDays < 0.5 || retentionDays > 30
      || sludgePercent < 0 || sludgePercent > 200
      || depthFt < 1 || depthFt > 20) {
      return {
        ok: false,
        error: {
          bn: 'ব্যবহারকারী ১–১,০০০ জন (পূর্ণ সংখ্যা), মাথাপিছু পানি ১–১,০০০ লিটার, ধারণ ০.৫–৩০ দিন, বাড়তি অংশ ০–২০০% ও গভীরতা ১–২০ ফুট হতে হবে।',
          en: 'Users must be 1–1,000 (a whole number), wastewater 1–1,000 litres, retention 0.5–30 days, allowance 0–200% and depth 1–20 feet.',
        },
      };
    }
    const dailyLitres = users * perCapita;
    const litres = dailyLitres * retentionDays * (1 + sludgePercent / 100);
    const cubicFeet = litres / LITRES_PER_CUBIC_FOOT;
    const planAreaSqFt = cubicFeet / depthFt;
    // Illustration only: length twice the width, so 2 × width² = area.
    // Round the suggested length/width UP to 2 decimals (with an
    // epsilon so an exact value is not pushed up) — rounding down
    // would suggest a tank smaller than the required volume (depth23B).
    const ceil2 = (x: number) => Math.ceil((x - 1e-9) * 100) / 100;
    const widthRaw = Math.sqrt(planAreaSqFt / 2);
    const widthFt = ceil2(widthRaw);
    const lengthFt = ceil2(2 * widthRaw);
    return {
      ok: true,
      headline: `${fmt(litres)} লিটার`,
      headlineLabel: { bn: 'প্রয়োজনীয় আয়তন', en: 'Required tank volume' },
      tiles: [
        { label: { bn: 'ঘনফুটে', en: 'In cubic feet' }, value: `${fmt(cubicFeet)} ft³` },
        { label: { bn: 'ঘনমিটারে', en: 'In cubic metres' }, value: `${fmt(litres / 1000)} m³` },
        {
          label: { bn: 'সাজানো মাপ: দৈর্ঘ্য × প্রস্থ × গভীরতা (ফুট)', en: 'Suggested size: length × width × depth (ft)' },
          value: `${fmt(lengthFt)} × ${fmt(widthFt)} × ${fmt(depthFt)} ft`,
        },
        { label: { bn: 'প্রতিদিনের বর্জ্য পানি', en: 'Daily wastewater' }, value: `${fmt(dailyLitres)} লিটার` },
      ],
      note: {
        bn: 'এটি শুধু আয়তনের ধারণা, নির্মাণের নকশা নয়। সাজানো মাপে দৈর্ঘ্য প্রস্থের দ্বিগুণ ধরা হয়েছে এবং মাপ দুটি ওপরের দিকে পূর্ণ করা হয়েছে, যাতে আয়তন প্রয়োজনের কম না হয়। মাটির ধরন, ভূগর্ভস্থ পানির স্তর, কুয়া বা পানির উৎস থেকে দূরত্ব ও স্থানীয় নিয়ম অনুযায়ী আসল মাপ বদলাতে পারে — ট্যাংক বানানোর আগে স্থানীয় নিয়ম জেনে একজন প্রকৌশলীর পরামর্শ নিন।',
        en: 'This is a volume estimate only, not a construction design. The suggested size assumes a length twice the width, with length and width rounded up so the volume is never short. Soil type, groundwater level, distance from wells or water sources and local rules can all change the real size — check local rules and take an engineer’s advice before building.',
      },
      copyText: `Septic tank size: ${fmt(users)} users × ${fmt(perCapita)} litres/day × ${fmt(retentionDays)} days + ${fmt(sludgePercent)}% sludge allowance = ${fmt(litres)} litres (${fmt(cubicFeet)} ft³); suggested ${fmt(lengthFt)} × ${fmt(widthFt)} × ${fmt(depthFt)} ft. Estimate only — check local rules and an engineer.`,
    };
  },
};
