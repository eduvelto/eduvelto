// Eduvelto — Body Frame Size Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Wrist-circumference frame-size table (MedlinePlus Medical
// Encyclopedia, A.D.A.M., reviewed 2024). Women, by height:
// under 5'2" (157 cm): small under 14.0 cm, medium 14.0–14.6 cm,
// large over 14.6 cm; 5'2"–5'5" (157–165 cm): small under 15.25 cm,
// medium 15.25–15.9 cm, large over 15.9 cm; over 5'5" (165 cm):
// small under 15.9 cm, medium 15.9–16.5 cm, large over 16.5 cm.
// Men over 5'5" (165 cm): small 14.0–16.5 cm, medium 16.5–19.0 cm,
// large over 19.0 cm. The published chart gives no wrist band for
// men 5'5" or shorter, so for them the height-to-wrist ratio is
// used instead (r = height / wrist; men: small over 10.4, medium
// 9.6–10.4, large under 9.6). Frame size is a rough guide only.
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

export const bodyFrameSizeCalculatorSpec: GeneratedToolSpec = {
  slug: 'body-frame-size-calculator',
  category: 'health',
  titleBn: 'শরীরের গঠন ক্যালকুলেটর',
  titleEn: 'Body Frame Size Calculator',
  descriptionBn: 'উচ্চতা ও কবজির মাপ বসিয়ে আপনার শরীরের গঠন ছোট, মাঝারি না বড় তা জেনে নিন।',
  descriptionEn: 'Enter your height and wrist size to find out whether your body frame is small, medium or large.',
  crumbBn: 'গঠন',
  crumbEn: 'Frame Size',
  relatedSlugs: ['ideal-weight-calculator', 'bmi-calculator', 'body-fat-calculator'],
  icon: 'scale',
  keywords: [
    'body frame size calculator', 'wrist circumference frame size', 'small medium large frame',
    'শরীরের গঠন ক্যালকুলেটর', 'কবজির মাপে গঠন',
  ],
  sourceNote: {
    bn: 'সারণি: মেডলাইনপ্লাস মেডিকেল এনসাইক্লোপিডিয়া (এ.ডি.এ.এম.), পর্যালোচনা ২০২৪ — নারীদের উচ্চতা অনুযায়ী তিনটি ব্যান্ড, পুরুষদের ৫ ফুট ৫ ইঞ্চির উপরে একটি ব্যান্ড; এর নিচের পুরুষদের জন্য উচ্চতা-কবজি অনুপাত (ডিসেম্বর ২০২৬)।',
    en: 'Table: MedlinePlus Medical Encyclopedia (A.D.A.M.), reviewed 2024 — three height bands for women, one band for men over 5\'5"; men at or under 5\'5" use the height-to-wrist ratio instead (December 2026).',
  },
  fields: [
    {
      key: 'gender',
      kind: 'select',
      label: { bn: 'লিঙ্গ', en: 'Gender' },
      options: [
        { value: 'male', label: { bn: 'পুরুষ', en: 'Male' } },
        { value: 'female', label: { bn: 'নারী', en: 'Female' } },
      ],
    },
    {
      key: 'heightCm',
      kind: 'number',
      label: { bn: 'উচ্চতা (সেমি)', en: 'Height (cm)' },
      min: 100,
      max: 220,
      step: 1,
      defaultValue: 170,
    },
    {
      key: 'wristCm',
      kind: 'number',
      label: { bn: 'কবজির মাপ (সেমি)', en: 'Wrist circumference (cm)' },
      min: 10,
      max: 25,
      step: 0.1,
      defaultValue: 17,
    },
  ],
  example: { inputs: { gender: 'male', heightCm: 170, wristCm: 17 }, headline: 'মাঝারি' },
  compute: (inputs) => {
    const gender = typeof inputs.gender === 'string' ? inputs.gender : '';
    const heightCm = num(inputs.heightCm);
    const wristCm = num(inputs.wristCm);
    if (gender !== 'male' && gender !== 'female') {
      return {
        ok: false,
        error: {
          bn: 'লিঙ্গ বাছুন — পুরুষ বা নারী।',
          en: 'Choose a gender — male or female.',
        },
      };
    }
    if (!Number.isFinite(heightCm) || !Number.isFinite(wristCm)) {
      return {
        ok: false,
        error: {
          bn: 'উচ্চতা ও কবজির মাপ ঠিকভাবে বসান।',
          en: 'Enter your height and wrist circumference correctly.',
        },
      };
    }
    if (heightCm < 100 || heightCm > 220 || wristCm < 10 || wristCm > 25) {
      return {
        ok: false,
        error: {
          bn: 'উচ্চতা ১০০–২২০ সেমি এবং কবজির মাপ ১০–২৫ সেমির মধ্যে হতে হবে।',
          en: 'Height must be between 100 and 220 cm, and wrist circumference between 10 and 25 cm.',
        },
      };
    }
    let frame: 'Small' | 'Medium' | 'Large';
    let method = 'wrist table';
    if (gender === 'female') {
      if (heightCm < 157.5) {
        frame = wristCm < 14.0 ? 'Small' : wristCm <= 14.6 ? 'Medium' : 'Large';
      } else if (heightCm <= 165) {
        frame = wristCm < 15.25 ? 'Small' : wristCm <= 15.9 ? 'Medium' : 'Large';
      } else {
        frame = wristCm < 15.9 ? 'Small' : wristCm <= 16.5 ? 'Medium' : 'Large';
      }
    } else if (heightCm > 165) {
      frame = wristCm <= 16.5 ? 'Small' : wristCm <= 19.0 ? 'Medium' : 'Large';
    } else {
      method = 'height-to-wrist ratio';
      const r = heightCm / wristCm;
      frame = r > 10.4 ? 'Small' : r >= 9.6 ? 'Medium' : 'Large';
    }
    const frameBn = frame === 'Small' ? 'ছোট' : frame === 'Medium' ? 'মাঝারি' : 'বড়';
    return {
      ok: true,
      headline: frameBn,
      headlineLabel: { bn: 'শরীরের গঠন', en: 'Body frame size' },
      tiles: [
        { label: { bn: 'শরীরের গঠন', en: 'Frame size' }, value: `${frameBn} / ${frame}` },
        { label: { bn: 'কবজির মাপ', en: 'Wrist circumference' }, value: `${fmt(wristCm)} cm` },
        { label: { bn: 'উচ্চতা', en: 'Height' }, value: `${fmt(heightCm)} cm` },
      ],
      note: {
        bn: `এই শ্রেণিবিন্যাস ${method === 'wrist table' ? 'কবজির মাপের সারণি' : 'উচ্চতা-কবজি অনুপাত'} অনুযায়ী করা হয়েছে। গঠন শুধু একটি আনুমানিক ধারণা দেয় — এটি হাড়ের ঘনত্ব বা স্বাস্থ্যের মাপ নয়, আর স্বাস্থ্য নিয়ে সিদ্ধান্তের আগে চিকিৎসকের সঙ্গে কথা বলুন।`,
        en: `This classification follows the ${method === 'wrist table' ? 'wrist-circumference table' : 'height-to-wrist ratio'}. Frame size is only a rough guide — it is not a measure of bone density or health, so talk to a doctor before making health decisions.`,
      },
      copyText: `Body frame size: ${frame} (height ${fmt(heightCm)} cm, wrist ${fmt(wristCm)} cm).`,
    };
  },
};
