// Eduvelto — Bangladesh government holidays 2026 (Phase 3.1,
// 18 Dec 2026).
//
// Source: the government announcement of the official 2026 public
// holiday list, as reported by The Daily Star —
// https://online-d11.thedailystar.net/news/bangladesh/news/govt-announces-official-list-public-holidays-2026-4031596
//
// Dates are listed INDIVIDUALLY (ranges expanded day by day) and
// no total is claimed anywhere: 20 March appears in BOTH the
// general list (Jumatul Bida) and the executive-order list (the
// Eid-ul-Fitr break), and 1 May carries two occasions (May Day +
// Buddha Purnima), so any single "total days" figure depends on
// how overlaps are counted. The page shows each date once, with
// its type, and lets the list speak for itself.
//
// Moon-sighting note (from the announcement): dates of holidays
// that depend on the sighting of the moon may change as
// necessary. `moonDependent` marks those entries.

import type { FaqContentItem } from './faqContent';

export const HOLIDAYS_2026_SOURCE_URL =
  'https://online-d11.thedailystar.net/news/bangladesh/news/govt-announces-official-list-public-holidays-2026-4031596';

export type HolidayType = 'general' | 'executive' | 'both';

export interface Holiday2026 {
  /** ISO calendar date, YYYY-MM-DD (Asia/Dhaka). */
  date: string;
  nameBn: string;
  nameEn: string;
  type: HolidayType;
  /** True when the date can shift with the moon sighting. */
  moonDependent?: boolean;
}

/** Chronological, one row per date. General holidays and
 *  executive-order holidays from the announcement, merged;
 *  2026-03-20 is in both lists (type 'both'). */
export const HOLIDAYS_2026: readonly Holiday2026[] = [
  { date: '2026-02-04', nameBn: 'শবে বরাত', nameEn: 'Shab-e-Barat', type: 'executive', moonDependent: true },
  { date: '2026-02-21', nameBn: 'শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস', nameEn: 'Shaheed Day and International Mother Language Day', type: 'general' },
  { date: '2026-03-17', nameBn: 'শবে কদর', nameEn: 'Shab-e-Qadr', type: 'executive', moonDependent: true },
  { date: '2026-03-19', nameBn: 'ঈদুল ফিতরের ছুটি', nameEn: 'Eid-ul-Fitr holiday', type: 'executive', moonDependent: true },
  { date: '2026-03-20', nameBn: 'জুমাতুল বিদা ও ঈদুল ফিতরের ছুটি', nameEn: 'Jumatul Bida and Eid-ul-Fitr holiday', type: 'both', moonDependent: true },
  { date: '2026-03-21', nameBn: 'ঈদুল ফিতর', nameEn: 'Eid-ul-Fitr', type: 'general', moonDependent: true },
  { date: '2026-03-22', nameBn: 'ঈদুল ফিতরের ছুটি', nameEn: 'Eid-ul-Fitr holiday', type: 'executive', moonDependent: true },
  { date: '2026-03-23', nameBn: 'ঈদুল ফিতরের ছুটি', nameEn: 'Eid-ul-Fitr holiday', type: 'executive', moonDependent: true },
  { date: '2026-03-26', nameBn: 'স্বাধীনতা ও জাতীয় দিবস', nameEn: 'Independence and National Day', type: 'general' },
  { date: '2026-04-14', nameBn: 'বাংলা নববর্ষ (পহেলা বৈশাখ)', nameEn: 'Bangla New Year (Pahela Baishakh)', type: 'executive' },
  { date: '2026-05-01', nameBn: 'মে দিবস ও বুদ্ধ পূর্ণিমা (বৈশাখী পূর্ণিমা)', nameEn: 'May Day and Buddha Purnima (Boishakhi Purnima)', type: 'general', moonDependent: true },
  { date: '2026-05-26', nameBn: 'ঈদুল আজহার ছুটি', nameEn: 'Eid-ul-Azha holiday', type: 'executive', moonDependent: true },
  { date: '2026-05-27', nameBn: 'ঈদুল আজহার ছুটি', nameEn: 'Eid-ul-Azha holiday', type: 'executive', moonDependent: true },
  { date: '2026-05-28', nameBn: 'ঈদুল আজহা', nameEn: 'Eid-ul-Azha', type: 'general', moonDependent: true },
  { date: '2026-05-29', nameBn: 'ঈদুল আজহার ছুটি', nameEn: 'Eid-ul-Azha holiday', type: 'executive', moonDependent: true },
  { date: '2026-05-30', nameBn: 'ঈদুল আজহার ছুটি', nameEn: 'Eid-ul-Azha holiday', type: 'executive', moonDependent: true },
  { date: '2026-05-31', nameBn: 'ঈদুল আজহার ছুটি', nameEn: 'Eid-ul-Azha holiday', type: 'executive', moonDependent: true },
  { date: '2026-06-26', nameBn: 'আশুরা', nameEn: 'Ashura', type: 'executive', moonDependent: true },
  { date: '2026-08-05', nameBn: 'জুলাই গণ-অভ্যুত্থান দিবস', nameEn: 'July Mass Uprising Day', type: 'general' },
  { date: '2026-08-26', nameBn: 'ঈদে মিলাদুন্নবী', nameEn: 'Eid-e-Miladunnabi', type: 'general', moonDependent: true },
  { date: '2026-09-04', nameBn: 'জন্মাষ্টমী', nameEn: 'Janmashtami', type: 'general' },
  { date: '2026-10-20', nameBn: 'দুর্গাপূজা (মহানবমী)', nameEn: 'Durga Puja (Mahanabami)', type: 'executive' },
  { date: '2026-10-21', nameBn: 'দুর্গাপূজা (বিজয়া দশমী)', nameEn: 'Durga Puja (Bijoya Dashami)', type: 'general' },
  { date: '2026-12-16', nameBn: 'বিজয় দিবস', nameEn: 'Victory Day', type: 'general' },
  { date: '2026-12-25', nameBn: 'বড়দিন', nameEn: 'Christmas Day', type: 'general' },
];

/** The holiday on a YYYY-MM-DD day key, if any. */
export function holidayOn(dayKey: string): Holiday2026 | undefined {
  return HOLIDAYS_2026.find((h) => h.date === dayKey);
}

/** The next holiday strictly after a YYYY-MM-DD day key, with the
 *  whole days remaining until it. Null once the list is over. */
export function nextHolidayAfter(
  dayKey: string,
): { holiday: Holiday2026; daysUntil: number } | null {
  const holiday = HOLIDAYS_2026.find((h) => h.date > dayKey);
  if (!holiday) return null;
  const ms = Date.parse(`${holiday.date}T00:00:00Z`) - Date.parse(`${dayKey}T00:00:00Z`);
  return { holiday, daysUntil: Math.round(ms / 86_400_000) };
}

export const HOLIDAYS_FAQ: readonly FaqContentItem[] = [
  {
    qBn: 'আজকে কি সরকারি ছুটি?',
    qEn: 'Is today a government holiday in Bangladesh?',
    aBn: 'এই পাতার ওপরের অংশে আজকের তারিখ অনুযায়ী দেখানো হয় আজ সরকারি ছুটি কি না, আর ছুটি না হলে পরের সরকারি ছুটি কবে। তারিখটি বাংলাদেশের সময় (ঢাকা) অনুযায়ী ধরা হয়।',
    aEn: 'The top of this page shows, for the current date in Bangladesh time (Dhaka), whether today is a government holiday — and if not, when the next government holiday falls.',
  },
  {
    qBn: 'সাধারণ ছুটি আর নির্বাহী আদেশে ছুটির পার্থক্য কী?',
    qEn: 'What is the difference between a general holiday and a holiday by executive order?',
    aBn: 'সাধারণ ছুটি সরকারি ছুটির মূল তালিকার ছুটি। নির্বাহী আদেশে ছুটি সরকার আলাদা আদেশে ঘোষণা করে — যেমন ঈদের আগের ও পরের দিনগুলো। দুই ধরনের ছুটিতেই সরকারি অফিস বন্ধ থাকে।',
    aEn: 'A general holiday is on the main government holiday list. A holiday by executive order is declared separately by the government — for example the days before and after Eid. Government offices stay closed on both kinds.',
  },
  {
    qBn: 'ঈদের ছুটির তারিখ কি বদলাতে পারে?',
    qEn: 'Can the Eid holiday dates change?',
    aBn: 'হ্যাঁ। সরকারি ঘোষণায় বলা হয়েছে, চাঁদ দেখার ওপর নির্ভরশীল ছুটির তারিখ প্রয়োজন অনুযায়ী বদলাতে পারে। ঈদ, শবে বরাত, শবে কদর ও আশুরার মতো ছুটির ক্ষেত্রে চূড়ান্ত তারিখ চাঁদ দেখার পর নিশ্চিত হয়।',
    aEn: 'Yes. The government announcement says dates of holidays that depend on the sighting of the moon may change as necessary. For holidays such as Eid, Shab-e-Barat, Shab-e-Qadr and Ashura, the final date is confirmed after the moon sighting.',
  },
  {
    qBn: 'এই তালিকা কোথা থেকে নেওয়া?',
    qEn: 'Where does this list come from?',
    aBn: 'তালিকাটি সরকারের ঘোষিত ২০২৬ সালের সরকারি ছুটির তালিকা থেকে নেওয়া। উৎসের লিংক এই পাতায় দেওয়া আছে — কোনো তারিখ নিয়ে সন্দেহ থাকলে সরকারি ঘোষণাটিই চূড়ান্ত।',
    aEn: 'The list comes from the government announcement of the official 2026 public holidays. The source link is given on this page — if any date is in doubt, the government announcement is final.',
  },
];
