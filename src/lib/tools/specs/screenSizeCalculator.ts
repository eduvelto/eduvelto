// Eduvelto — Screen Size Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// From the diagonal d and aspect ratio a:b (Pythagoras):
// width = d × a / √(a² + b²), height = d × b / √(a² + b²).
// 1 inch = 2.54 cm.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const RATIOS: Record<string, { a: number; b: number }> = {
  '16:9': { a: 16, b: 9 },
  '16:10': { a: 16, b: 10 },
  '4:3': { a: 4, b: 3 },
  '21:9': { a: 21, b: 9 },
};

export const screenSizeCalculatorSpec: GeneratedToolSpec = {
  slug: 'screen-size-calculator',
  category: 'utility',
  titleBn: 'স্ক্রিন সাইজ ক্যালকুলেটর',
  titleEn: 'Screen Size Calculator',
  descriptionBn: 'স্ক্রিনের কর্ণের মাপ ও অনুপাত বসিয়ে প্রস্থ ও উচ্চতা ইঞ্চি ও সেন্টিমিটারে বের করুন।',
  descriptionEn: 'Enter a screen’s diagonal size and aspect ratio to find its width and height in inches and centimetres.',
  crumbBn: 'স্ক্রিন সাইজ',
  crumbEn: 'Screen Size',
  relatedSlugs: ['screen-resolution-checker', 'aspect-ratio-calculator', 'dpi-ppi-calculator'],
  icon: 'resize',
  keywords: [
    'screen size calculator', 'screen dimensions from diagonal', 'tv screen width height',
    'স্ক্রিন সাইজ ক্যালকুলেটর', 'স্ক্রিনের প্রস্থ উচ্চতা',
  ],
  sourceNote: {
    bn: 'সূত্র: পিথাগোরাস — প্রস্থ = কর্ণ × a ÷ √(a² + b²), উচ্চতা = কর্ণ × b ÷ √(a² + b²); ১ ইঞ্চি = ২.৫৪ সেমি (ডিসেম্বর ২০২৬)।',
    en: 'Formula: Pythagoras — width = diagonal × a ÷ √(a² + b²), height = diagonal × b ÷ √(a² + b²); 1 inch = 2.54 cm (December 2026).',
  },
  fields: [
    {
      key: 'diagonal',
      kind: 'number',
      label: { bn: 'কর্ণের মাপ (ইঞ্চি)', en: 'Diagonal size (inches)' },
      min: 1,
      max: 120,
      step: 0.1,
      defaultValue: 27,
    },
    {
      key: 'aspect',
      kind: 'select',
      label: { bn: 'অনুপাত', en: 'Aspect ratio' },
      options: [
        { value: '16:9', label: { bn: '১৬:৯ (সাধারণ)', en: '16:9 (standard)' } },
        { value: '16:10', label: { bn: '১৬:১০', en: '16:10' } },
        { value: '4:3', label: { bn: '৪:৩', en: '4:3' } },
        { value: '21:9', label: { bn: '২১:৯ (আল্ট্রাওয়াইড)', en: '21:9 (ultrawide)' } },
      ],
    },
  ],
  example: { inputs: { diagonal: 27, aspect: '16:9' }, headline: '23.53 × 13.24 ইঞ্চি' },
  compute: (inputs) => {
    const diagonal =
      typeof inputs.diagonal === 'number'
        ? inputs.diagonal
        : (parseLocalizedNumber(typeof inputs.diagonal === 'string' ? inputs.diagonal : '') ?? Number.NaN);
    const aspect = typeof inputs.aspect === 'string' ? inputs.aspect : inputs.aspect == null ? '16:9' : '';
    const ratio = Object.prototype.hasOwnProperty.call(RATIOS, aspect) ? RATIOS[aspect] : undefined;
    if (!Number.isFinite(diagonal) || diagonal < 1 || diagonal > 120) {
      return {
        ok: false,
        error: {
          bn: 'কর্ণের মাপ ১ থেকে ১২০ ইঞ্চির মধ্যে হতে হবে।',
          en: 'Diagonal size must be between 1 and 120 inches.',
        },
      };
    }
    if (!ratio) {
      return {
        ok: false,
        error: {
          bn: 'সঠিক অনুপাত বেছে নিন।',
          en: 'Choose a valid aspect ratio.',
        },
      };
    }
    const denom = Math.sqrt(ratio.a * ratio.a + ratio.b * ratio.b);
    const widthIn = (diagonal * ratio.a) / denom;
    const heightIn = (diagonal * ratio.b) / denom;
    return {
      ok: true,
      headline: `${fmt(widthIn)} × ${fmt(heightIn)} ইঞ্চি`,
      headlineLabel: { bn: 'প্রস্থ × উচ্চতা', en: 'Width × height' },
      tiles: [
        { label: { bn: 'প্রস্থ (সেমি)', en: 'Width (cm)' }, value: fmt(widthIn * 2.54) },
        { label: { bn: 'উচ্চতা (সেমি)', en: 'Height (cm)' }, value: fmt(heightIn * 2.54) },
        { label: { bn: 'কর্ণ (সেমি)', en: 'Diagonal (cm)' }, value: fmt(diagonal * 2.54) },
      ],
      note: {
        bn: 'এটি শুধু স্ক্রিনের ভেতরের অংশের মাপ — বেজেল বা ফ্রেমের মাপ এতে নেই।',
        en: 'This is the display area only — it does not include the bezel or frame.',
      },
      copyText: `Screen size: ${fmt(diagonal)} in diagonal (${aspect}) → ${fmt(widthIn)} × ${fmt(heightIn)} in (${fmt(widthIn * 2.54)} × ${fmt(heightIn * 2.54)} cm).`,
    };
  },
};
