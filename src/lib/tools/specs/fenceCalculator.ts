// Eduvelto — Fence Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Panels = ceil(fence length / post spacing); posts = panels + 1, so a
// straight run always has an end post at each end. For the brief's
// example (40 m / 2 m) this gives 20 panels and 21 posts, as stated.
// User-entered figures only.
import { parseLocalizedNumber } from '../banglaDigits';
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

// Blank/missing/boolean inputs must never become 0 (a false health
// label or a fake ৳0 cost); Bangla-digit strings parse like the UI.
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

export const fenceCalculatorSpec: GeneratedToolSpec = {
  slug: 'fence-calculator',
  category: 'utility',
  titleBn: 'বেড়া ক্যালকুলেটর',
  titleEn: 'Fence Calculator',
  descriptionBn: 'বেড়ার দৈর্ঘ্য ও খুঁটির দূরত্ব বসিয়ে কতগুলো খুঁটি ও প্যানেল লাগবে, তা বের করুন।',
  descriptionEn: 'Enter the fence length and post spacing to find how many posts and panels you need.',
  crumbBn: 'বেড়া',
  crumbEn: 'Fence',
  relatedSlugs: ['area-calculator', 'brick-calculator', 'concrete-calculator'],
  icon: 'home',
  keywords: [
    'fence calculator', 'how many fence posts do i need', 'fence panels posts',
    'বেড়া ক্যালকুলেটর', 'বেড়ার খুঁটি কত লাগবে', 'বেড়ার প্যানেল হিসাব',
  ],
  sourceNote: {
    bn: 'শুধু আপনার দেওয়া দৈর্ঘ্য ও দূরত্ব দিয়ে হিসাব — বাইরের কোনো তথ্য ব্যবহৃত হয়নি (ডিসেম্বর ২০২৬)।',
    en: 'Calculated from your length and spacing only — no outside data is used (December 2026).',
  },
  fields: [
    {
      key: 'length',
      kind: 'number',
      label: { bn: 'বেড়ার দৈর্ঘ্য (মিটার)', en: 'Fence length (m)' },
      min: 1,
      max: 10000,
      step: 1,
      defaultValue: 40,
    },
    {
      key: 'spacing',
      kind: 'number',
      label: { bn: 'খুঁটির দূরত্ব (মিটার)', en: 'Post spacing (m)' },
      min: 0.5,
      max: 10,
      step: 0.5,
      defaultValue: 2,
    },
  ],
  example: { inputs: { length: 40, spacing: 2 }, headline: '21টি খুঁটি' },
  compute: (inputs) => {
    const length = num(inputs.length);
    const spacing = num(inputs.spacing);
    if (!Number.isFinite(length) || !Number.isFinite(spacing)) {
      return {
        ok: false,
        error: {
          bn: 'বেড়ার দৈর্ঘ্য ও খুঁটির দূরত্ব ঠিকভাবে বসান।',
          en: 'Enter the fence length and post spacing correctly.',
        },
      };
    }
    if (length < 1 || length > 10000) {
      return {
        ok: false,
        error: {
          bn: 'বেড়ার দৈর্ঘ্য ১ থেকে ১০,০০০ মিটারের মধ্যে হতে হবে।',
          en: 'Fence length must be between 1 and 10,000 m.',
        },
      };
    }
    if (spacing < 0.5 || spacing > 10) {
      return {
        ok: false,
        error: {
          bn: 'খুঁটির দূরত্ব ০.৫ থেকে ১০ মিটারের মধ্যে হতে হবে।',
          en: 'Post spacing must be between 0.5 and 10 m.',
        },
      };
    }
    // Epsilon: 8.4 / 2.8 is exactly 3 panels, but float division
    // gives 3.0000000000000004 and ceil would overbuy a panel+post.
    const panels = Math.ceil(length / spacing - 1e-9);
    const posts = panels + 1;
    return {
      ok: true,
      headline: `${fmt(posts)}টি খুঁটি`,
      headlineLabel: { bn: 'খুঁটি লাগবে', en: 'Posts needed' },
      tiles: [
        { label: { bn: 'প্যানেল লাগবে', en: 'Panels needed' }, value: `${fmt(panels)}` },
        { label: { bn: 'বেড়ার দৈর্ঘ্য', en: 'Fence length' }, value: `${fmt(length)} m` },
        { label: { bn: 'খুঁটির দূরত্ব', en: 'Post spacing' }, value: `${fmt(spacing)} m` },
      ],
      note: {
        bn: 'এই হিসাব সোজা একটানা বেড়ার জন্য। কোণা, গেট বা বাঁকের জন্য আরও খুঁটি লাগতে পারে — মাপার সময় সেগুলো আলাদা করে ধরুন।',
        en: 'This is for one straight run. Corners, gates and bends need extra posts — allow for those separately.',
      },
      copyText: `Fence: ${fmt(length)} m at ${fmt(spacing)} m spacing → ${fmt(posts)} posts, ${fmt(panels)} panels`,
    };
  },
};
