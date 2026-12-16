// Eduvelto — Paint Needed Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Litres = wall area × coats ÷ coverage per litre. Coverage default 10
// m²/L per coat is the usual manufacturer figure for interior emulsion
// on a smooth prepared wall (e.g. HMG and Nippon data sheets list
// 10 m²/L; Asian Paints 10–12 m²/L per coat). It is editable because
// surface and paint vary. Litres round up; cans are 5 L.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const TOO_LARGE = {
  bn: 'ফলাফলটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট সংখ্যা দিয়ে চেষ্টা করুন।',
  en: 'The result is too large to show exactly — try smaller numbers.',
};


export const paintNeededCalculatorSpec: GeneratedToolSpec = {
  slug: 'paint-needed-calculator',
  category: 'utility',
  titleBn: 'রংয়ের পরিমাণ ক্যালকুলেটর',
  titleEn: 'Paint Needed Calculator',
  descriptionBn: 'দেয়ালের ক্ষেত্রফল, কোটের সংখ্যা ও প্রতি লিটারের কভারেজ থেকে কত লিটার রং লাগবে, হিসাব করুন।',
  descriptionEn: 'Work out how many litres of paint a wall needs from its area, coats and coverage, rounded up with can counts.',
  crumbBn: 'রংয়ের পরিমাণ',
  crumbEn: 'Paint Needed',
  relatedSlugs: ['area-calculator', 'volume-calculator', 'length-converter'],
  icon: 'palette',
  keywords: [
    'paint needed calculator', 'how much paint do i need', 'paint coverage calculator',
    'paint litres per square metre', 'রংয়ের পরিমাণ', 'কত লিটার রং লাগবে',
  ],
  sourceNote: {
    bn: 'কভারেজ: প্রস্তুতকারকের তথ্য অনুযায়ী মসৃণ দেয়ালে প্রতি কোটে প্রায় ১০ বর্গমিটার/লিটার (এইচএমজি, নিপ্পন; ডিসেম্বর ২০২৬) — আপনার রংয়ের তথ্য দেখে বদলে নিন।',
    en: 'Coverage: about 10 m²/L per coat on a smooth wall per manufacturer data sheets (HMG, Nippon; December 2026) — change it to match your paint.',
  },
  fields: [
    {
      key: 'area',
      kind: 'number',
      label: { bn: 'দেয়ালের মোট ক্ষেত্রফল (বর্গমিটার)', en: 'Total wall area (m²)' },
      min: 0,
      step: 0.1,
      defaultValue: 40,
    },
    {
      key: 'coats',
      kind: 'number',
      label: { bn: 'কোটের সংখ্যা', en: 'Number of coats' },
      min: 1,
      step: 1,
      defaultValue: 2,
    },
    {
      key: 'coverage',
      kind: 'number',
      label: { bn: 'প্রতি লিটারে কভারেজ (বর্গমিটার)', en: 'Coverage per litre (m²)' },
      min: 0,
      step: 0.5,
      defaultValue: 10,
      hint: { bn: 'রংয়ের প্যাকেটে লেখা মান বসান।', en: 'Use the figure printed on the paint can.' },
    },
  ],
  example: { inputs: { area: 40, coats: 2, coverage: 10 }, headline: '8 L' },
  compute: (inputs) => {
    const area = Number(inputs.area);
    const coats = Number(inputs.coats);
    const coverage = Number(inputs.coverage);
    if (![area, coats, coverage].every((v) => Number.isFinite(v)) || area <= 0 || coats <= 0 || !Number.isInteger(coats) || coverage <= 0) {
      return {
        ok: false,
        error: {
          bn: 'ক্ষেত্রফল, কোট ও কভারেজ ঠিকভাবে বসান।',
          en: 'Enter the area, coats and coverage correctly.',
        },
      };
    }
    const exact = (area * coats) / coverage;
    if (!Number.isFinite(exact)) return { ok: false, error: TOO_LARGE };
    const litres = Math.ceil(exact);
    const cans = Math.ceil(litres / 5);
    return {
      ok: true,
      headline: `${fmt(litres)} L`,
      headlineLabel: { bn: 'রং লাগবে', en: 'Paint needed' },
      tiles: [
        { label: { bn: 'মোট আয়তন', en: 'Total area to cover' }, value: `${fmt(area * coats)} m²` },
        { label: { bn: 'ঠিক পরিমাণ', en: 'Exact amount' }, value: `${fmt(exact)} L` },
        { label: { bn: '৫ লিটারের ক্যান', en: '5 L cans' }, value: fmt(cans) },
      ],
      note: {
        bn: 'পরিমাণ উপরের দিকে পূর্ণ লিটারে নেওয়া হয়েছে, কারণ আংশিক লিটার কেনা যায় না। খসখসে বা নতুন দেয়ালে কভারেজ কম হয়।',
        en: 'Rounded up to whole litres, since paint is not sold in fractions. Rough or new walls cover less per litre.',
      },
      copyText: `Paint needed: ${fmt(area)} m² × ${fmt(coats)} coats ÷ ${fmt(coverage)} m²/L = ${fmt(litres)} L (${fmt(cans)} × 5 L cans)`,
    };
  },
};
