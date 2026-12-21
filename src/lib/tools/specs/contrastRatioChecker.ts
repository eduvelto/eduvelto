// Eduvelto — Contrast Ratio Checker (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// WCAG 2.1 contrast ratio between a foreground and a background colour:
// (L1 + 0.05) / (L2 + 0.05), with relative luminance from linearised
// sRGB channels. Ratio runs from 1 (no contrast) to 21 (black on white).
import type { GeneratedToolSpec } from './types';
import { normalizeBanglaDigits } from '../banglaDigits';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function parseHex(raw: string): [number, number, number] | null {
  // Bangla digits (০-৯) typed on a Bangla keyboard count as 0-9, and
  // the CSS shorthand #RGB expands to #RRGGBB.
  let hex = normalizeBanglaDigits(raw.trim()).replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(hex)) hex = [...hex].map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}

function luminance(rgb: [number, number, number]): number {
  const linear = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function toHex(rgb: [number, number, number]): string {
  return `#${rgb.map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

export const contrastRatioCheckerSpec: GeneratedToolSpec = {
  slug: 'contrast-ratio-checker',
  category: 'developer',
  titleBn: 'কনট্রাস্ট অনুপাত পরীক্ষক',
  titleEn: 'Contrast Ratio Checker',
  descriptionBn: 'দুটি রঙের মধ্যে WCAG কনট্রাস্ট অনুপাত হিসাব করুন এবং AA ও AAA মানদণ্ডে পাস না ফেল দেখুন।',
  descriptionEn: 'Check the WCAG contrast ratio between two colours and see whether it passes AA and AAA standards.',
  crumbBn: 'কনট্রাস্ট',
  crumbEn: 'Contrast',
  relatedSlugs: ['color-converter', 'css-gradient-generator', 'image-color-picker'],
  icon: 'eyedropper',
  keywords: [
    'contrast ratio checker', 'wcag contrast checker', 'color contrast ratio',
    'aa aaa contrast', 'কনট্রাস্ট পরীক্ষক', 'রঙের কনট্রাস্ট',
  ],
  sourceNote: {
    bn: 'WCAG ২.১-এর কনট্রাস্ট সূত্র — আপেক্ষিক উজ্জ্বলতা থেকে হিসাব করা।',
    en: 'WCAG 2.1 contrast formula — calculated from relative luminance.',
  },
  fields: [
    {
      key: 'foreground',
      kind: 'text',
      label: { bn: 'সামনের রং (হেক্স)', en: 'Foreground colour (hex)' },
      placeholder: { bn: '#০০০০০০', en: '#000000' },
      defaultText: '#000000',
    },
    {
      key: 'background',
      kind: 'text',
      label: { bn: 'পেছনের রং (হেক্স)', en: 'Background colour (hex)' },
      placeholder: { bn: '#FFFFFF', en: '#FFFFFF' },
      defaultText: '#FFFFFF',
    },
  ],
  example: { inputs: { foreground: '#000000', background: '#FFFFFF' }, headline: '21' },
  compute: (inputs) => {
    const fg = parseHex(typeof inputs.foreground === 'string' ? inputs.foreground : '');
    const bg = parseHex(typeof inputs.background === 'string' ? inputs.background : '');
    if (!fg || !bg) {
      return {
        ok: false,
        error: {
          bn: 'রং #RRGGBB বা সংক্ষেপে #RGB ধাঁচে লিখুন — যেমন #000000।',
          en: 'Write colours in #RRGGBB or shorthand #RGB format — for example #000000.',
        },
      };
    }
    const l1 = Math.max(luminance(fg), luminance(bg));
    const l2 = Math.min(luminance(fg), luminance(bg));
    const ratio = (l1 + 0.05) / (l2 + 0.05);
    const verdict = (pass: boolean): string => (pass ? '✓ Pass' : '✗ Fail');
    return {
      ok: true,
      headline: fmt(ratio),
      headlineLabel: { bn: 'কনট্রাস্ট অনুপাত', en: 'Contrast ratio' },
      tiles: [
        { label: { bn: 'AA সাধারণ লেখা (≥ ৪.৫)', en: 'AA normal text (≥ 4.5)' }, value: verdict(ratio >= 4.5) },
        { label: { bn: 'AA বড় লেখা (≥ ৩)', en: 'AA large text (≥ 3)' }, value: verdict(ratio >= 3) },
        { label: { bn: 'AAA সাধারণ লেখা (≥ ৭)', en: 'AAA normal text (≥ 7)' }, value: verdict(ratio >= 7) },
      ],
      note: {
        bn: 'অনুপাত ১ থেকে ২১-এর মধ্যে হয় — ২১ মানে সর্বোচ্চ কনট্রাস্ট।',
        en: 'The ratio runs from 1 to 21 — 21 is the maximum contrast.',
      },
      copyText: `Contrast ratio ${toHex(fg)} on ${toHex(bg)} = ${fmt(ratio)}:1`,
    };
  },
};
