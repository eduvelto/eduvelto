// Eduvelto — Print Cost Calculator (generated tool, 16 Dec 2026).
//
// Total = copies × (pages × price per page + binding per copy). The
// per-page and binding rates are user-entered — shop rates vary by
// area and paper, so no rate is stated here.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const printCostCalculatorSpec: GeneratedToolSpec = {
  slug: 'print-cost-calculator',
  category: 'education',
  titleBn: 'ছাপার খরচ ক্যালকুলেটর',
  titleEn: 'Print Cost Calculator',
  descriptionBn: 'পৃষ্ঠা সংখ্যা, কপি, প্রতি পৃষ্ঠার দাম ও বাঁধাই খরচ থেকে নোট বা বই ছাপার মোট খরচ হিসাব করুন।',
  descriptionEn: 'Work out the total cost of printing notes or a book from pages, copies, price per page and binding charge.',
  crumbBn: 'ছাপার খরচ',
  crumbEn: 'Print Cost',
  relatedSlugs: ['pdf-page-counter', 'assignment-cover-generator', 'printable-paper-generator'],
  icon: 'doc',
  keywords: [
    'print cost calculator', 'photocopy cost calculator', 'printing cost per page calculator',
    'ছাপার খরচ ক্যালকুলেটর', 'ফটোকপি খরচ হিসাব', 'নোট ছাপার খরচ',
  ],
  sourceNote: {
    bn: 'প্রতি পৃষ্ঠার দাম ও বাঁধাই খরচ আপনার দেওয়া — দোকানের চলতি দর বসান (ডিসেম্বর ২০২৬)।',
    en: 'Price per page and binding charge are yours to enter — use your shop’s current rate (December 2026).',
  },
  fields: [
    {
      key: 'pages',
      kind: 'number',
      label: { bn: 'পৃষ্ঠা সংখ্যা (এক কপিতে)', en: 'Pages (in one copy)' },
      min: 1,
      max: 100000,
      step: 1,
      defaultValue: 120,
    },
    {
      key: 'copies',
      kind: 'number',
      label: { bn: 'কপির সংখ্যা', en: 'Number of copies' },
      min: 1,
      max: 10000,
      step: 1,
      defaultValue: 2,
    },
    {
      key: 'pricePerPage',
      kind: 'number',
      label: { bn: 'প্রতি পৃষ্ঠার দাম (টাকা)', en: 'Price per page (taka)' },
      hint: { bn: 'দোকান পৃষ্ঠা অনুযায়ী নাকি পাতা অনুযায়ী দাম নেয়, আগে জেনে নিন।', en: 'Check whether the shop charges per printed side or per sheet.' },
      min: 0,
      max: 1000,
      step: 0.5,
      defaultValue: 3,
    },
    {
      key: 'bindingPerCopy',
      kind: 'number',
      label: { bn: 'বাঁধাই খরচ (টাকা/কপি)', en: 'Binding charge (taka/copy)' },
      hint: { bn: 'বাঁধাই না লাগলে শূন্য রাখুন।', en: 'Leave zero if you need no binding.' },
      min: 0,
      max: 100000,
      step: 5,
      defaultValue: 50,
    },
  ],
  example: {
    inputs: { pages: 120, copies: 2, pricePerPage: 3, bindingPerCopy: 50 },
    headline: '৳820',
  },
  compute: (inputs) => {
    const pages = Number(inputs.pages);
    const copies = Number(inputs.copies);
    const pricePerPage = Number(inputs.pricePerPage);
    const binding = Number(inputs.bindingPerCopy);
    if (![pages, copies, pricePerPage, binding].every(Number.isFinite)) {
      return {
        ok: false,
        error: {
          bn: 'পৃষ্ঠা, কপি, প্রতি পৃষ্ঠার দাম ও বাঁধাই খরচ ঠিকভাবে বসান।',
          en: 'Enter the pages, copies, price per page and binding charge correctly.',
        },
      };
    }
    if (!Number.isInteger(pages) || !Number.isInteger(copies) || pages < 1 || pages > 100000 || copies < 1 || copies > 10000
      || pricePerPage < 0 || pricePerPage > 1000 || binding < 0 || binding > 100000) {
      return {
        ok: false,
        error: {
          bn: 'পৃষ্ঠা ও কপি অন্তত ১ হতে হবে; দাম শূন্য বা তার বেশি বসান।',
          en: 'Pages and copies must be at least 1; prices must be zero or more.',
        },
      };
    }
    const printingPerCopy = pages * pricePerPage;
    const perCopy = printingPerCopy + binding;
    const total = perCopy * copies;
    return {
      ok: true,
      headline: `৳${fmt(total)}`,
      headlineLabel: { bn: 'মোট ছাপার খরচ', en: 'Total print cost' },
      tiles: [
        { label: { bn: 'প্রতি কপির খরচ', en: 'Cost per copy' }, value: `৳${fmt(perCopy)}` },
        { label: { bn: 'শুধু ছাপার খরচ (সব কপি)', en: 'Printing only (all copies)' }, value: `৳${fmt(printingPerCopy * copies)}` },
        { label: { bn: 'বাঁধাই খরচ (সব কপি)', en: 'Binding (all copies)' }, value: `৳${fmt(binding * copies)}` },
        { label: { bn: 'মোট ছাপা পৃষ্ঠা', en: 'Total pages printed' }, value: fmt(pages * copies) },
      ],
      note: {
        bn: 'দুই পিঠে ছাপালে কাগজের পাতা অর্ধেক লাগে, কিন্তু অনেক দোকান ছাপা পিঠ অনুযায়ীই দাম নেয় — ছাপার আগে দোকানে জিজ্ঞেস করে নিন দাম পৃষ্ঠা অনুযায়ী নাকি পাতা অনুযায়ী।',
        en: 'Double-sided printing halves the sheets, but many shops still charge per printed side — ask the shop before printing whether the price is per side or per sheet.',
      },
      copyText: `Print cost: ${fmt(pages)} pages × ৳${fmt(pricePerPage)} + ৳${fmt(binding)} binding = ৳${fmt(perCopy)} per copy; ${fmt(copies)} copies = ৳${fmt(total)}.`,
    };
  },
};
