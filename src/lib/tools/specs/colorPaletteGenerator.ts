// Eduvelto — Colour Palette Generator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Eight colours from one base hex: 4 tints (base mixed with white at
// 20/40/60/80%) and 4 shades (base mixed with black at 20/40/60/80%).
// The headline is the 40% tint — the middle of the light side.
// Pure colour math; no colours are looked up or claimed as trends.
import type { GeneratedToolSpec } from './types';
import { normalizeBanglaDigits } from '../banglaDigits';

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

function toHex(rgb: [number, number, number]): string {
  return `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

function tint(rgb: [number, number, number], t: number): [number, number, number] {
  return rgb.map((c) => c + (255 - c) * t) as [number, number, number];
}

function shade(rgb: [number, number, number], t: number): [number, number, number] {
  return rgb.map((c) => c * (1 - t)) as [number, number, number];
}

export const colorPaletteGeneratorSpec: GeneratedToolSpec = {
  slug: 'color-palette-generator',
  category: 'developer',
  titleBn: 'কালার প্যালেট জেনারেটর',
  titleEn: 'Colour Palette Generator',
  descriptionBn: 'একটি মূল রং থেকে হালকা টিন্ট ও গাঢ় শেডের একটি প্যালেট তৈরি করুন — প্রতিটি রঙের হেক্স কোডসহ।',
  descriptionEn: 'Build a palette of lighter tints and darker shades from one base colour — every colour with its hex code.',
  crumbBn: 'প্যালেট',
  crumbEn: 'Palette',
  relatedSlugs: ['color-converter', 'css-gradient-generator', 'image-color-picker'],
  icon: 'palette',
  keywords: [
    'color palette generator', 'tints and shades generator', 'color palette from hex',
    'shade generator', 'কালার প্যালেট জেনারেটর', 'রঙের প্যালেট',
  ],
  sourceNote: {
    bn: 'শুধু রঙের গণিত — কোনো রং খুঁজে আনা বা ট্রেন্ড হিসেবে দাবি করা হয় না।',
    en: 'Pure colour math — no colours are looked up or claimed as trends.',
  },
  fields: [
    {
      key: 'base',
      kind: 'text',
      label: { bn: 'মূল রং (হেক্স)', en: 'Base colour (hex)' },
      placeholder: { bn: '#০A৩D২C', en: '#0A3D2C' },
      defaultText: '#0a3d2c',
    },
  ],
  example: { inputs: { base: '#0a3d2c' }, headline: '#6C8B80' },
  compute: (inputs) => {
    const base = parseHex(typeof inputs.base === 'string' ? inputs.base : '');
    if (!base) {
      return {
        ok: false,
        error: {
          bn: 'রং #RRGGBB বা সংক্ষেপে #RGB ধাঁচে লিখুন — যেমন #0A3D2C।',
          en: 'Write the colour in #RRGGBB or shorthand #RGB format — for example #0A3D2C.',
        },
      };
    }
    const percents = [20, 40, 60, 80];
    const tints = percents.map((p) => ({ label: `Tint ${p}%`, hex: toHex(tint(base, p / 100)) }));
    const shades = percents.map((p) => ({ label: `Shade ${p}%`, hex: toHex(shade(base, p / 100)) }));
    const midTint = tints[1].hex;
    return {
      ok: true,
      headline: midTint,
      headlineLabel: { bn: 'মাঝের টিন্ট (৪০% সাদা)', en: 'Mid tint (40% white)' },
      tiles: [
        ...tints.map((t) => ({
          label: { bn: `টিন্ট ${t.label.slice(5)}`, en: t.label },
          value: t.hex,
        })),
        ...shades.map((s) => ({
          label: { bn: `শেড ${s.label.slice(6)}`, en: s.label },
          value: s.hex,
        })),
      ],
      note: {
        bn: 'বড় মানটি ৪০% টিন্ট — মূল রঙের সঙ্গে ৪০% সাদা মেশানো। টিন্টে সাদা, শেডে কালো মেশানো হয়।',
        en: 'The headline is the 40% tint — the base colour mixed with 40% white. Tints mix in white, shades mix in black.',
      },
      copyText: `Palette from ${toHex(base)}: ${[...tints, ...shades].map((c) => `${c.label} ${c.hex}`).join(', ')}`,
    };
  },
};
