// Eduvelto — Cholesterol Checker (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Total, LDL and HDL cholesterol classified per the NCEP ATP III tables
// (NHLBI, 2001): total <200 desirable, 200–239 borderline high, ≥240 high;
// LDL <100 optimal, 100–129 near optimal, 130–159 borderline high,
// 160–189 high, ≥190 very high; HDL <40 low, ≥60 high (protective).
// This is general information only, not a diagnosis.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth18B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function totalCat(v: number): { bn: string; en: string } {
  if (v < 200) return { bn: 'কাঙ্ক্ষিত', en: 'Desirable' };
  if (v < 240) return { bn: 'সীমান্ত উচ্চ', en: 'Borderline High' };
  return { bn: 'উচ্চ', en: 'High' };
}

function ldlCat(v: number): { bn: string; en: string } {
  if (v < 100) return { bn: 'উত্তম', en: 'Optimal' };
  if (v < 130) return { bn: 'উত্তমের কাছাকাছি', en: 'Near Optimal' };
  if (v < 160) return { bn: 'সীমান্ত উচ্চ', en: 'Borderline High' };
  if (v < 190) return { bn: 'উচ্চ', en: 'High' };
  return { bn: 'খুব উচ্চ', en: 'Very High' };
}

function hdlCat(v: number): { bn: string; en: string } {
  if (v < 40) return { bn: 'কম', en: 'Low' };
  if (v < 60) return { bn: 'সাধারণ', en: 'Typical' };
  return { bn: 'উচ্চ (সুরক্ষামূলক)', en: 'High (Protective)' };
}

export const cholesterolCheckerSpec: GeneratedToolSpec = {
  slug: 'cholesterol-checker',
  category: 'health',
  titleBn: 'কোলেস্টেরল পরীক্ষক',
  titleEn: 'Cholesterol Checker',
  descriptionBn: 'মোট, এলডিএল ও এইচডিএল কোলেস্টেরলের মান বসিয়ে এনসিইপি এটিপি ৩ সীমার সঙ্গে মিলিয়ে দেখুন।',
  descriptionEn: 'Enter your total, LDL and HDL cholesterol values and see each result against the standard NCEP ATP III ranges.',
  crumbBn: 'কোলেস্টেরল',
  crumbEn: 'Cholesterol',
  relatedSlugs: ['blood-pressure-checker', 'blood-sugar-checker', 'lab-test-result-checker'],
  icon: 'pulse',
  keywords: [
    'cholesterol checker', 'cholesterol level chart', 'LDL HDL normal range',
    'total cholesterol 200 240', 'কোলেস্টেরল পরীক্ষক', 'কোলেস্টেরল মাত্রা',
  ],
  sourceNote: {
    bn: 'সীমা: এনসিইপি এটিপি ৩, এনএইচএলবিআই ২০০১ (ডিসেম্বর ২০২৬)। এটি সাধারণ তথ্য, রোগ নির্ণয় নয়।',
    en: 'Ranges: NCEP ATP III, NHLBI 2001 (December 2026). General information only, not a diagnosis.',
  },
  fields: [
    {
      key: 'total',
      kind: 'number',
      label: { bn: 'মোট কোলেস্টেরল (mg/dL)', en: 'Total cholesterol (mg/dL)' },
      min: 0,
      step: 1,
      defaultValue: 220,
    },
    {
      key: 'ldl',
      kind: 'number',
      label: { bn: 'এলডিএল (mg/dL)', en: 'LDL (mg/dL)' },
      min: 0,
      step: 1,
      defaultValue: 140,
    },
    {
      key: 'hdl',
      kind: 'number',
      label: { bn: 'এইচডিএল (mg/dL)', en: 'HDL (mg/dL)' },
      min: 0,
      step: 1,
      defaultValue: 45,
    },
  ],
  example: { inputs: { total: 220, ldl: 140, hdl: 45 }, headline: 'সীমান্ত উচ্চ' },
  compute: (inputs) => {
    const total = num(inputs.total);
    const ldl = num(inputs.ldl);
    const hdl = num(inputs.hdl);
    if (![total, ldl, hdl].every((v) => Number.isFinite(v) && v > 0 && v <= 2000)) {
      return {
        ok: false,
        error: {
          bn: 'তিনটি মানই ঠিকভাবে বসান।',
          en: 'Enter all three values correctly.',
        },
      };
    }
    // Total cholesterol is made up of LDL + HDL + VLDL, so it cannot sit
    // well below LDL + HDL — that combination previously headlined
    // "Desirable" over a borderline-high LDL (5 mg/dL rounding allowed).
    if (ldl + hdl > total + 5) {
      return {
        ok: false,
        error: {
          bn: 'মানগুলো মিলছে না — মোট কোলেস্টেরল সাধারণত এলডিএল ও এইচডিএলের যোগফলের চেয়ে কম হয় না। রিপোর্টের মান আবার দেখুন।',
          en: 'The values do not add up — total cholesterol is normally at least LDL + HDL. Check the values on your report.',
        },
      };
    }
    const tc = totalCat(total);
    const lc = ldlCat(ldl);
    const hc = hdlCat(hdl);
    return {
      ok: true,
      headline: tc.bn,
      headlineLabel: { bn: 'মোট কোলেস্টেরল', en: 'Total cholesterol' },
      tiles: [
        { label: { bn: 'মোট কোলেস্টেরল', en: 'Total cholesterol' }, value: `${fmt(total)} mg/dL — ${tc.bn}` },
        { label: { bn: 'এলডিএল', en: 'LDL' }, value: `${fmt(ldl)} mg/dL — ${lc.bn}` },
        { label: { bn: 'এইচডিএল', en: 'HDL' }, value: `${fmt(hdl)} mg/dL — ${hc.bn}` },
      ],
      note: {
        bn: 'মোট কোলেস্টেরল: ২০০-এর নিচে কাঙ্ক্ষিত, ২০০–২৩৯ সীমান্ত উচ্চ, ২৪০ বা বেশি উচ্চ। এইচডিএল ৬০ বা বেশি হলে সুরক্ষামূলক ধরা হয়। ফলাফল নিয়ে ডাক্তারের সঙ্গে কথা বলুন।',
        en: 'Total cholesterol: under 200 is desirable, 200–239 borderline high, 240 or more high. HDL of 60 or more counts as protective. Discuss your results with a doctor.',
      },
      copyText: `Cholesterol — total ${fmt(total)} mg/dL (${tc.en}), LDL ${fmt(ldl)} (${lc.en}), HDL ${fmt(hdl)} (${hc.en})`,
    };
  },
};
