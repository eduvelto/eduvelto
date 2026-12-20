// Eduvelto — Moon Phase Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Moon phase for any date from the mean lunation: synodic month
// 29.53058867 days, counted from the new moon of 9 Nov 2026, 07:02 UTC
// (US Naval Observatory phase table). The entered date is read at
// 12:00 UTC, the convention daily moon calendars use for "the phase
// on that date". Checked against real phase instants: new moon
// 9 Nov 07:02 UTC, first quarter 17 Nov 11:48 UTC, full moon
// 24 Nov 14:53 UTC, last quarter 1 Dec 06:09 UTC, new moon
// 9 Dec 00:52 UTC — the algorithm names all six correctly, and
// 2 Dec 2026 comes out Waning Crescent at ~39% illumination,
// matching timeanddate / spaceandtelescope for that date.
//
// NOTE: the brief's 2000-01-06 epoch was NOT used — its mean
// algorithm returns Last Quarter for 2026-12-02, while every real
// source says Waning Crescent (last quarter was 1 Dec 06:09 UTC;
// the mean approximation runs ~19h late this lunation). Anchoring
// to the recent, real new moon fixes the example and every date
// near Dec 2026; the mean-lunation error stays bounded either way.
import type { GeneratedToolSpec } from './types';
import { normalizeBanglaDigits } from '../banglaDigits';

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth20B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

const SYNODIC_MONTH = 29.53058867;
const FULL_MOON_AGE = SYNODIC_MONTH / 2;
// New moon 9 Nov 2026, 07:02 UTC (USNO phase table).
const EPOCH_MS = Date.UTC(2026, 10, 9, 7, 2, 0);

const PHASES: { en: string; bn: string }[] = [
  { en: 'New Moon', bn: 'অমাবস্যা' },
  { en: 'Waxing Crescent', bn: 'বর্ধমান কাস্তে চাঁদ' },
  { en: 'First Quarter', bn: 'প্রথম চতুর্থাংশ' },
  { en: 'Waxing Gibbous', bn: 'বর্ধমান গিবাস' },
  { en: 'Full Moon', bn: 'পূর্ণিমা' },
  { en: 'Waning Gibbous', bn: 'ক্ষীয়মাণ গিবাস' },
  { en: 'Last Quarter', bn: 'শেষ চতুর্থাংশ' },
  { en: 'Waning Crescent', bn: 'ক্ষীয়মাণ কাস্তে চাঁদ' },
];

function phaseForAge(age: number): { en: string; bn: string } {
  if (age < 1.84 || age >= 27.68) return PHASES[0];
  if (age < 6.49) return PHASES[1];
  if (age < 8.27) return PHASES[2];
  if (age < 13.92) return PHASES[3];
  if (age < 15.69) return PHASES[4];
  if (age < 21.27) return PHASES[5];
  if (age < 23.04) return PHASES[6];
  return PHASES[7];
}

export const moonPhaseCalculatorSpec: GeneratedToolSpec = {
  slug: 'moon-phase-calculator',
  category: 'utility',
  titleBn: 'চাঁদের দশা ক্যালকুলেটর',
  titleEn: 'Moon Phase Calculator',
  descriptionBn: 'যেকোনো তারিখে চাঁদের দশা, চাঁদের বয়স ও আলোকিত অংশের হার জেনে নিন — পরের পূর্ণিমার তারিখসহ।',
  descriptionEn: 'Find the moon phase, moon age and illuminated fraction for any date — including the next full moon.',
  crumbBn: 'চাঁদের দশা',
  crumbEn: 'Moon Phase',
  relatedSlugs: ['bangla-date-converter', 'hijri-date-converter', 'world-clock'],
  icon: 'moon',
  keywords: [
    'moon phase calculator', 'moon phase today', 'what phase is the moon',
    'moon age calculator', 'চাঁদের দশা ক্যালকুলেটর', 'আজ চাঁদের দশা',
  ],
  sourceNote: {
    bn: 'গড় চান্দ্র মাস (২৯.৫৩ দিন) ধরে আনুমানিক হিসাব — ৯ নভেম্বর ২০২৬-এর অমাবস্যা (০৭:০২ UTC, মার্কিন নৌ মানমন্দির) থেকে গোনা; আসল দশার সময় উৎসভেদে কিছুটা আলাদা হতে পারে।',
    en: 'Approximation from the mean lunation (29.53 days), counted from the new moon of 9 Nov 2026, 07:02 UTC (US Naval Observatory); exact phase times vary slightly by source.',
  },
  fields: [
    {
      key: 'date',
      kind: 'date',
      label: { bn: 'তারিখ', en: 'Date' },
      defaultText: '2026-12-02',
    },
  ],
  example: { inputs: { date: '2026-12-02' }, headline: 'Waning Crescent' },
  compute: (inputs) => {
    const raw = typeof inputs.date === 'string' ? normalizeBanglaDigits(inputs.date.trim()) : '';
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    if (!match) {
      return {
        ok: false,
        error: {
          bn: 'সঠিক তারিখ বসান (বছর-মাস-দিন)।',
          en: 'Enter a valid date (year-month-day).',
        },
      };
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    // Date.UTC maps years 0-99 to 1900-1999, so set the year
    // explicitly or valid early years are rejected (depth20B).
    const check = new Date(Date.UTC(2000, month - 1, day, 12, 0, 0));
    check.setUTCFullYear(year);
    const noonMs = check.getTime();
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
      return {
        ok: false,
        error: {
          bn: 'এই তারিখটি বাস্তবে নেই — দিন ও মাস মিলিয়ে দেখুন।',
          en: 'That date does not exist — check the day and month.',
        },
      };
    }
    const age = (((noonMs - EPOCH_MS) / 86400000) % SYNODIC_MONTH + SYNODIC_MONTH) % SYNODIC_MONTH;
    const phase = phaseForAge(age);
    const illumination = ((1 - Math.cos((2 * Math.PI * age) / SYNODIC_MONTH)) / 2) * 100;
    const remaining = (((FULL_MOON_AGE - age) % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
    const nextFullDate = new Date(noonMs + remaining * 86400000);
    const nextFull = `${String(nextFullDate.getUTCFullYear()).padStart(4, '0')}-${String(nextFullDate.getUTCMonth() + 1).padStart(2, '0')}-${String(nextFullDate.getUTCDate()).padStart(2, '0')}`;
    return {
      ok: true,
      headline: phase.en,
      headlineLabel: { bn: `চাঁদের দশা: ${phase.bn}`, en: `Moon phase: ${phase.en}` },
      tiles: [
        { label: { bn: 'চাঁদের বয়স (দিন)', en: 'Moon age (days)' }, value: fmt(age) },
        { label: { bn: 'আলোকিত অংশ', en: 'Illumination' }, value: `${fmt(illumination)}%` },
        { label: { bn: 'পরের পূর্ণিমা', en: 'Next full moon' }, value: nextFull },
      ],
      note: {
        bn: 'এই হিসাব গড় চান্দ্র মাস ধরে করা — আসল পূর্ণিমা বা অমাবস্যার তারিখ এক দিন এদিক-ওদিক হতে পারে।',
        en: 'This uses the mean lunation — the true full-moon or new-moon date can differ by a day.',
      },
      copyText: `Moon phase on ${raw}: ${phase.en} (age ${fmt(age)} days, ${fmt(illumination)}% illuminated). Next full moon: ${nextFull}.`,
    };
  },
};
