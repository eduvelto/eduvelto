// Eduvelto — Friendship Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Deterministic score from the two names (lowercased, letters only):
// h = 0; for each character c: h = (h × 31 + code(c)) mod 1000003;
// score = h % 101, clamped to 5–100. Entertainment only — for fun,
// not a real test.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function bandFor(score: number): { bn: string; en: string } {
  if (score >= 90) return { bn: 'অটুট বন্ধন', en: 'Unbreakable bond' };
  if (score >= 70) return { bn: 'মজবুত বন্ধুত্ব', en: 'Strong friendship' };
  if (score >= 50) return { bn: 'ভালো বন্ধুত্ব', en: 'Good friends' };
  if (score >= 30) return { bn: 'বেড়ে ওঠা বন্ধুত্ব', en: 'Growing friendship' };
  return { bn: 'নতুন বন্ধুত্ব — যোগাযোগ রাখুন', en: 'New friendship — keep in touch' };
}

export const friendshipCalculatorSpec: GeneratedToolSpec = {
  slug: 'friendship-calculator',
  category: 'utility',
  titleBn: 'বন্ধুত্ব ক্যালকুলেটর',
  titleEn: 'Friendship Calculator',
  descriptionBn: 'দুই বন্ধুর নাম বসিয়ে বন্ধুত্বের স্কোর বের করুন — শুধু মজার জন্য, আসল পরীক্ষা নয়।',
  descriptionEn: 'Enter two friends’ names to get a friendship score — just for fun, not a real test.',
  crumbBn: 'বন্ধুত্ব',
  crumbEn: 'Friendship',
  relatedSlugs: ['love-compatibility-calculator', 'numerology-calculator', 'zodiac-sign-calculator'],
  icon: 'users',
  keywords: [
    'friendship calculator', 'friendship score by name', 'friendship test for fun',
    'বন্ধুত্ব ক্যালকুলেটর', 'নাম দিয়ে বন্ধুত্বের স্কোর',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: দুটি নাম থেকে নির্ধারিত হ্যাশ স্কোর (৫–১০০) — আপনার দেওয়া নাম দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Method: a deterministic hash score (5–100) from the two names, calculated from your entries (December 2026).',
  },
  fields: [
    {
      key: 'name1',
      kind: 'text',
      label: { bn: 'প্রথম বন্ধুর নাম', en: 'First friend’s name' },
      defaultText: 'Ali',
      placeholder: { bn: 'যেমন: আলী', en: 'e.g. Ali' },
    },
    {
      key: 'name2',
      kind: 'text',
      label: { bn: 'দ্বিতীয় বন্ধুর নাম', en: 'Second friend’s name' },
      defaultText: 'Hasan',
      placeholder: { bn: 'যেমন: হাসান', en: 'e.g. Hasan' },
    },
  ],
  example: { inputs: { name1: 'Ali', name2: 'Hasan' }, headline: '43%' },
  compute: (inputs) => {
    // Names must be text: a boolean/object must not coerce into a name (depth19C).
    const name1 = typeof inputs.name1 === 'string' ? inputs.name1.trim() : '';
    const name2 = typeof inputs.name2 === 'string' ? inputs.name2.trim() : '';
    // Bengali digits (০-৯) sit inside the Bengali block but are not letters.
    const lettersOf = (name: string) =>
      name.toLowerCase().replace(/[^a-z\u0980-\u09ff]/g, '').replace(/[\u09e6-\u09ef]/g, '');
    const letters = lettersOf(name1) + lettersOf(name2);
    if (lettersOf(name1).length === 0 || lettersOf(name2).length === 0) {
      return {
        ok: false,
        error: {
          bn: 'দুই বন্ধুর নাম বসান।',
          en: 'Enter both friends’ names.',
        },
      };
    }
    let h = 0;
    for (let i = 0; i < letters.length; i += 1) {
      h = (h * 31 + letters.charCodeAt(i)) % 1000003;
    }
    const score = Math.min(100, Math.max(5, h % 101));
    const band = bandFor(score);
    return {
      ok: true,
      headline: `${fmt(score)}%`,
      headlineLabel: { bn: 'বন্ধুত্বের স্কোর', en: 'Friendship score' },
      tiles: [
        { label: { bn: 'বার্তা', en: 'Message' }, value: `${band.en} · ${band.bn}` },
        { label: { bn: 'নাম', en: 'Names' }, value: `${name1} & ${name2}` },
        { label: { bn: 'স্কোর', en: 'Score' }, value: `${fmt(score)} / 100` },
      ],
      note: {
        bn: 'বিনোদন — শুধু মজার জন্য। এটি আসল বন্ধুত্বের পরীক্ষা নয়; বন্ধুত্ব গড়ে ওঠে সময় ও যত্নে।',
        en: 'ENTERTAINMENT — for fun only. This is not a real test of friendship; friendship grows with time and care.',
      },
      copyText: `Friendship score: ${name1} & ${name2} → ${fmt(score)}% (${band.en}).`,
    };
  },
};
