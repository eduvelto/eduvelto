// Eduvelto — Paper Size Converter (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Standard paper sizes in mm, cm or inches. ISO 216: A4 = 210 × 297 mm and
// each A step halves the previous sheet (A0 = 841 × 1189 mm, area 1 m²).
// Letter = 215.9 × 279.4 mm, Legal = 215.9 × 355.6 mm, Tabloid = 279.4 × 431.8 mm.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

/** Width × height in millimetres for each standard paper size. */
const SIZES: Record<string, { w: number; h: number; label: string }> = {
  A0: { w: 841, h: 1189, label: 'A0' },
  A1: { w: 594, h: 841, label: 'A1' },
  A2: { w: 420, h: 594, label: 'A2' },
  A3: { w: 297, h: 420, label: 'A3' },
  A4: { w: 210, h: 297, label: 'A4' },
  A5: { w: 148, h: 210, label: 'A5' },
  A6: { w: 105, h: 148, label: 'A6' },
  Letter: { w: 215.9, h: 279.4, label: 'Letter' },
  Legal: { w: 215.9, h: 355.6, label: 'Legal' },
  Tabloid: { w: 279.4, h: 431.8, label: 'Tabloid' },
};

const SIZE_OPTIONS = Object.keys(SIZES).map((key) => ({
  value: key,
  label: { bn: `${SIZES[key].label} (${SIZES[key].w} × ${SIZES[key].h} মিমি)`, en: `${SIZES[key].label} (${SIZES[key].w} × ${SIZES[key].h} mm)` },
}));

/** Millimetres carried by one unit of each length unit. */
const UNIT_OPTIONS = [
  { value: 'mm', label: { bn: 'মিলিমিটার', en: 'Millimetres (mm)' } },
  { value: 'cm', label: { bn: 'সেন্টিমিটার', en: 'Centimetres (cm)' } },
  { value: 'inch', label: { bn: 'ইঞ্চি', en: 'Inches (in)' } },
];

const UNIT_DIVISOR: Record<string, number> = { mm: 1, cm: 10, inch: 25.4 };
const UNIT_SYMBOL: Record<string, string> = { mm: 'mm', cm: 'cm', inch: 'in' };

export const paperSizeConverterSpec: GeneratedToolSpec = {
  slug: 'paper-size-converter',
  category: 'utility',
  titleBn: 'কাগজের আকার রূপান্তরকারী',
  titleEn: 'Paper Size Converter',
  descriptionBn: 'A0 থেকে A6, Letter, Legal ও Tabloid কাগজের প্রস্থ ও উচ্চতা মিলিমিটার, সেন্টিমিটার বা ইঞ্চিতে দেখুন।',
  descriptionEn: 'Look up the width and height of A0–A6, Letter, Legal and Tabloid paper in millimetres, centimetres or inches.',
  crumbBn: 'কাগজের আকার',
  crumbEn: 'Paper Size',
  relatedSlugs: ['area-calculator', 'aspect-ratio-calculator', 'printable-paper-generator'],
  icon: 'doc',
  keywords: [
    'paper size converter', 'A4 size in cm', 'A4 dimensions',
    'কাগজের আকার রূপান্তরকারী', 'A4 সাইজ', 'letter paper size in inches',
  ],
  sourceNote: {
    bn: 'মাপ: ISO 216 অনুযায়ী A4 = ২১০ × ২৯৭ মিমি; Letter, Legal ও Tabloid যুক্তরাষ্ট্রের প্রচলিত মাপ (ডিসেম্বর ২০২৬)।',
    en: 'Dimensions: per ISO 216, A4 = 210 × 297 mm; Letter, Legal and Tabloid are the standard US sizes (December 2026).',
  },
  fields: [
    {
      key: 'size',
      kind: 'select',
      label: { bn: 'কাগজের আকার', en: 'Paper size' },
      options: SIZE_OPTIONS,
    },
    {
      key: 'unit',
      kind: 'select',
      label: { bn: 'একক', en: 'Unit' },
      options: UNIT_OPTIONS,
    },
  ],
  example: { inputs: { size: 'A4', unit: 'cm' }, headline: '21 × 29.7 cm' },
  compute: (inputs) => {
    const sizeKey = Object.keys(SIZES).find(
      (k) => k.toLowerCase() === (typeof inputs.size === 'string' ? inputs.size : inputs.size == null ? 'A4' : '').trim().toLowerCase(),
    );
    const size = sizeKey ? SIZES[sizeKey] : undefined;
    const unitRaw = (typeof inputs.unit === 'string' ? inputs.unit : inputs.unit == null ? 'cm' : '').trim().toLowerCase();
    const unit = unitRaw === 'in' || unitRaw === 'inches' ? 'inch' : unitRaw;
    const divisor = Object.prototype.hasOwnProperty.call(UNIT_DIVISOR, unit) ? UNIT_DIVISOR[unit] : undefined;
    const symbol = Object.prototype.hasOwnProperty.call(UNIT_SYMBOL, unit) ? UNIT_SYMBOL[unit] : undefined;
    if (!size || !divisor || !symbol) {
      return {
        ok: false,
        error: {
          bn: 'কাগজের আকার ও একক ঠিকভাবে বেছে নিন।',
          en: 'Choose the paper size and unit correctly.',
        },
      };
    }
    const w = size.w / divisor;
    const h = size.h / divisor;
    return {
      ok: true,
      headline: `${fmt(w)} × ${fmt(h)} ${symbol}`,
      headlineLabel: { bn: `${size.label} কাগজের মাপ`, en: `${size.label} paper dimensions` },
      tiles: [
        { label: { bn: 'প্রস্থ', en: 'Width' }, value: `${fmt(w)} ${symbol}` },
        { label: { bn: 'উচ্চতা', en: 'Height' }, value: `${fmt(h)} ${symbol}` },
        { label: { bn: 'মিলিমিটারে', en: 'In millimetres' }, value: `${fmt(size.w)} × ${fmt(size.h)} mm` },
      ],
      note: {
        bn: 'A সিরিজে প্রতিটি ধাপে আগের কাগজটি অর্ধেক হয় — A0-এর ক্ষেত্রফল ১ বর্গমিটার, A4 তার ১৬ ভাগের ১ ভাগ।',
        en: 'In the A series each step halves the previous sheet — A0 is 1 square metre and A4 is one sixteenth of it.',
      },
      copyText: `${size.label} paper = ${fmt(w)} × ${fmt(h)} ${symbol}`,
    };
  },
};
