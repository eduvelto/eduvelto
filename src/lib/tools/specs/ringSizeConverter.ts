// Eduvelto — Ring Size Converter (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Finger circumference (mm) to US, UK, EU and Japanese ring sizes, by
// nearest row of the published ring-size table: US sizes follow the fixed
// rule (inside diameter = 11.63 mm + 0.8128 mm × size), EU (ISO 8653) is the
// inside circumference in mm, UK letters follow BS 6820. Japanese sizes are
// approximate — brands differ by about one size. Table cross-checked against
// the rinderr.com, madegooddesigns.com and diamondandsapphire.com charts
// (all agree on the US/UK/EU columns; JP column taken by majority).
// Correction to the brief: 52 mm is US 6, UK L½ (not M — M is US 6¼), EU 52, JP 12.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber, toBanglaDigits } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth21B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return (n === 0 ? 0 : n).toLocaleString('en-US', { maximumFractionDigits: digits });
}

/** Published ring-size table rows: inside circumference (mm), US, UK, EU (ISO 8653), Japan. */
const TABLE: { circ: number; us: string; uk: string; eu: number; jp: number }[] = [
  { circ: 44.2, us: '3', uk: 'F½', eu: 44, jp: 4 },
  { circ: 45.5, us: '3½', uk: 'G½', eu: 45, jp: 5 },
  { circ: 46.8, us: '4', uk: 'H½', eu: 47, jp: 7 },
  { circ: 48.0, us: '4½', uk: 'I½', eu: 48, jp: 8 },
  { circ: 49.3, us: '5', uk: 'J½', eu: 49, jp: 9 },
  { circ: 50.6, us: '5½', uk: 'K½', eu: 51, jp: 10 },
  { circ: 51.9, us: '6', uk: 'L½', eu: 52, jp: 12 },
  { circ: 53.1, us: '6½', uk: 'M½', eu: 53, jp: 13 },
  { circ: 54.4, us: '7', uk: 'N½', eu: 54, jp: 14 },
  { circ: 55.7, us: '7½', uk: 'O½', eu: 56, jp: 15 },
  { circ: 57.0, us: '8', uk: 'P½', eu: 57, jp: 16 },
  { circ: 58.2, us: '8½', uk: 'Q½', eu: 58, jp: 18 },
  { circ: 59.5, us: '9', uk: 'R½', eu: 60, jp: 19 },
  { circ: 60.8, us: '9½', uk: 'S½', eu: 61, jp: 20 },
  { circ: 62.1, us: '10', uk: 'T½', eu: 62, jp: 21 },
  { circ: 63.3, us: '10½', uk: 'U½', eu: 63, jp: 22 },
  { circ: 64.6, us: '11', uk: 'V½', eu: 65, jp: 24 },
  { circ: 65.9, us: '11½', uk: 'W½', eu: 66, jp: 25 },
  { circ: 67.2, us: '12', uk: 'X½', eu: 67, jp: 26 },
  { circ: 68.5, us: '12½', uk: 'Z', eu: 68, jp: 27 },
  { circ: 69.7, us: '13', uk: 'Z+1', eu: 70, jp: 29 },
];

export const ringSizeConverterSpec: GeneratedToolSpec = {
  slug: 'ring-size-converter',
  category: 'utility',
  titleBn: 'আংটির আকার রূপান্তরকারী',
  titleEn: 'Ring Size Converter',
  descriptionBn: 'আঙুলের পরিধি (মিমি) থেকে মার্কিন, ব্রিটিশ, ইউরোপীয় ও জাপানি আংটির আকার বের করুন।',
  descriptionEn: 'Find your US, UK, European and Japanese ring sizes from your finger circumference in millimetres.',
  crumbBn: 'আংটির আকার',
  crumbEn: 'Ring Size',
  relatedSlugs: ['clothing-size-converter', 'shoe-size-converter', 'unit-converter'],
  icon: 'tag',
  keywords: [
    'ring size converter', 'ring size chart mm', 'finger circumference to ring size',
    'আংটির আকার রূপান্তরকারী', 'রিং সাইজ চার্ট', 'US UK EU ring size',
  ],
  sourceNote: {
    bn: 'তালিকা: ISO 8653 (ইইউ) ও BS 6820 (ইউকে) অনুযায়ী প্রকাশিত রিং সাইজ চার্ট — ৫২ মিমি = মার্কিন ৬, ইউকে L½, ইইউ ৫২, জাপান ১২ (ডিসেম্বর ২০২৬)।',
    en: 'Table: published ring-size chart per ISO 8653 (EU) and BS 6820 (UK) — 52 mm = US 6, UK L½, EU 52, Japan 12 (December 2026).',
  },
  fields: [
    {
      key: 'circumference',
      kind: 'number',
      label: { bn: 'আঙুলের পরিধি (মিমি)', en: 'Finger circumference (mm)' },
      hint: { bn: 'আঙুলের চারপাশে ফিতা বা কাগজের টুকরো পেঁচিয়ে মাপুন।', en: 'Wrap a tape or a strip of paper around the finger to measure it.' },
      min: 40,
      max: 75,
      step: 0.1,
      defaultValue: 52,
    },
  ],
  example: { inputs: { circumference: 52 }, headline: 'US 6' },
  compute: (inputs) => {
    const circ = num(inputs.circumference);
    if (!Number.isFinite(circ)) {
      return {
        ok: false,
        error: {
          bn: 'আঙুলের পরিধি ঠিকভাবে বসান।',
          en: 'Enter the finger circumference correctly.',
        },
      };
    }
    // The published table spans 44.2–69.7 mm; outside roughly half a
    // step beyond its ends the nearest row would mislabel the size.
    if (circ < 43.5 || circ > 70.4) {
      return {
        ok: false,
        error: {
          bn: 'এই তালিকায় পরিধি ৪৩.৫ থেকে ৭০.৪ মিমির মধ্যে হতে হবে।',
          en: 'For this table the circumference must be between 43.5 and 70.4 mm.',
        },
      };
    }
    let match = TABLE[0];
    for (const row of TABLE) {
      // An exact midpoint between rows rounds up to the larger size
      // (a touch loose beats a ring that will not go on); the small
      // tolerance stops float noise deciding the tie (depth21B).
      if (Math.abs(row.circ - circ) <= Math.abs(match.circ - circ) + 1e-9) match = row;
    }
    return {
      ok: true,
      headline: `US ${match.us}`,
      headlineLabel: { bn: 'মার্কিন আংটির আকার', en: 'US ring size' },
      tiles: [
        { label: { bn: 'ইউকে', en: 'UK' }, value: match.uk },
        { label: { bn: 'ইইউ (ISO)', en: 'EU (ISO)' }, value: String(match.eu) },
        { label: { bn: 'জাপান', en: 'Japan' }, value: String(match.jp) },
      ],
      note: {
        bn: `তালিকার সবচেয়ে কাছের সারিটি দেখানো হয়েছে (পরিধি ${toBanglaDigits(fmt(match.circ))} মিমি)। জাপানি আকারটি আনুমানিক — ব্র্যান্ডভেদে প্রায় এক সাইজের পার্থক্য হতে পারে।`,
        en: `Shown is the nearest row of the table (circumference ${fmt(match.circ)} mm). The Japanese size is approximate — brands can differ by about one size.`,
      },
      copyText: `Finger circumference ${fmt(circ)} mm = US ${match.us}, UK ${match.uk}, EU ${match.eu}, Japan ${match.jp}`,
    };
  },
};
