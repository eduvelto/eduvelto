// Eduvelto — Calendar Maker tool library (5 Dec 2026, PrintxPDF build).
//
// Pure functions only: no React, no network, no storage. The component
// (CalendarMakerTool.tsx) owns all state, uploads and rendering; this
// file owns the date engines, the 2027 holiday data, the layout/size
// tables and the print-ready PDF builder.
//
// DATE ENGINES
// - Bangla: the OFFICIAL Bangladesh revised calendar (Bangla Academy,
//   in force since 2019) via the repo's own ./banglaDate.ts — Intl has
//   NO Bengali calendar (`ca-bengali` silently falls back to Gregorian,
//   verified in Node 24), so the month table is hand-rolled there.
//   NOTE (5 Dec 2026): the build brief's month list
//   (31/31/31/31/31/30/30/30/30/30/30-or-31/30) CONTRADICTS the
//   gazette anchors it also gives — with Ashwin 30, 21 Feb 2027 would
//   be 8 Falgun only on 20 Feb and 16 Dec would be 1 Poush only on
//   15 Dec. The gazette anchors (21 Feb = 8 Falgun 1433, 16 Dec =
//   1 Poush 1434, 1 Jan = 17 Poush 1433) match the 2019 revised table
//   (Boishakh–Ashwin 31 days, Kartik–Magh 30, Falgun 29 — 30 in a
//   Gregorian leap year — Choitro 30), which is what banglaDate.ts
//   implements and what the tests below pin. Anchors win over the
//   brief's list; the discrepancy is recorded in CALENDAR-MAKER.md.
// - Hijri: browser/Node Intl `islamic-umalqura` (VERIFIED: 15 Jan 2027
//   -> 7 Sha'ban 1448). Never hand-rolled. Falls back to the repo's
//   tabular ./hijriDate.ts only if the Intl calendar is unavailable.
//   All Islamic dates carry * in the UI: moon-sighting pending, ±1 day.
//
// HOLIDAYS — ONLY from the two verified files in
// render-check-2026-12-05-printxpdf-build/ (HOLIDAYS-2027.md +
// HOLIDAYS-2027-11-COUNTRIES.md). Never invented. Pakistan's 2027
// circular is NOT published: fixed national days are certain, Islamic
// dates are estimated and labelled as such. A country with no verified
// list ships as user-editable/empty with a clear note.
//
// PDF — built with pdf-lib (already a dependency). Each calendar page
// is embedded as a raster image of the live preview (html2canvas in
// the component), so Bangla/Arabic script, photos, logo and QR all
// print exactly as previewed. The "Eduvelto.com" footer is ALSO drawn
// as vector text on every page, so it is present even if a page image
// is missing. True CMYK is NOT achievable in-browser — the UI says so
// honestly; the PDF is print-ready RGB with a bleed/print note.

import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { banglaMonthName, formatBangla, gregorianToBangla, type BanglaDate } from './banglaDate';
import { gregorianToHijri as tabularGregorianToHijri } from './hijriDate';
import { buildMonthGrid, gregorianMonthName, type MonthGrid } from './calendar3in1';

/** Re-exported for the tool component (single import point). */
export { banglaMonthName, gregorianMonthName };

/** The footer printed at the bottom of EVERY calendar page — live
 *  preview AND exported PDF, even with the client's own branding. */
export const CALENDAR_FOOTER = 'Eduvelto.com';

/** Languages the calendar text can be shown in. Order matters: the
 *  first language in the user's list is the main language. */
export type CalendarLang = 'bn' | 'en' | 'ar';

export const CALENDAR_LANGS: readonly { id: CalendarLang; labelBn: string; labelEn: string }[] = [
  { id: 'bn', labelBn: 'বাংলা', labelEn: 'Bangla' },
  { id: 'en', labelBn: 'ইংরেজি', labelEn: 'English' },
  { id: 'ar', labelBn: 'আরবি', labelEn: 'Arabic' },
];

// ---------------------------------------------------------------- Hijri

export interface HijriDate {
  year: number;
  /** 1-12. */
  month: number;
  day: number;
}

export const HIJRI_MONTHS: readonly { bn: string; en: string; ar: string }[] = [
  { bn: 'মুহাররম', en: 'Muharram', ar: 'محرم' },
  { bn: 'সফর', en: 'Safar', ar: 'صفر' },
  { bn: 'রবিউল আউয়াল', en: 'Rabi al-Awwal', ar: 'ربيع الأول' },
  { bn: 'রবিউস সানি', en: 'Rabi al-Thani', ar: 'ربيع الآخر' },
  { bn: 'জমাদিউল আউয়াল', en: 'Jumada al-Ula', ar: 'جمادى الأولى' },
  { bn: 'জমাদিউস সানি', en: 'Jumada al-Akhirah', ar: 'جمادى الآخرة' },
  { bn: 'রজব', en: 'Rajab', ar: 'رجب' },
  { bn: "শা'বান", en: "Sha'ban", ar: 'شعبان' },
  { bn: 'রমজান', en: 'Ramadan', ar: 'رمضان' },
  { bn: 'শাওয়াল', en: 'Shawwal', ar: 'شوال' },
  { bn: 'জিলকদ', en: 'Dhul-Qa’dah', ar: 'ذو القعدة' },
  { bn: 'জিলহজ', en: 'Dhul-Hijjah', ar: 'ذو الحجة' },
];

export function hijriMonthName(month: number, lang: CalendarLang): string {
  if (month < 1 || month > 12) return '';
  const m = HIJRI_MONTHS[month - 1];
  return lang === 'bn' ? m.bn : lang === 'ar' ? m.ar : m.en;
}

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const BANGLA_DIGITS = '০১২৩৪৫৬৭৮৯';

export function toLocalizedDigits(n: number, lang: CalendarLang): string {
  if (lang === 'bn') return String(n).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);
  if (lang === 'ar') return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);
  return String(n);
}

/** Gregorian date -> Hijri date via Intl `islamic-umalqura`, with the
 *  repo's tabular algorithm as fallback if the calendar is missing. */
export function gregorianToHijriIntl(year: number, month: number, day: number): HijriDate {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
    const parts = fmt.formatToParts(new Date(Date.UTC(year, month - 1, day)));
    const get = (type: string): number => {
      const p = parts.find((x) => x.type === type);
      return p ? Number(p.value) : NaN;
    };
    const hDay = get('day');
    const hMonth = get('month');
    const hYear = get('year');
    if (Number.isInteger(hDay) && Number.isInteger(hMonth) && Number.isInteger(hYear)) {
      return { year: hYear, month: hMonth, day: hDay };
    }
  } catch {
    // Fall through to the tabular algorithm below.
  }
  const t = tabularGregorianToHijri(year, month, day);
  return { year: t.year, month: t.month, day: t.day };
}

export function formatHijri(h: HijriDate, lang: CalendarLang): string {
  const d = toLocalizedDigits(h.day, lang);
  const y = toLocalizedDigits(h.year, lang);
  return `${d} ${hijriMonthName(h.month, lang)} ${y}`;
}

export function formatBanglaDate(b: BanglaDate, lang: CalendarLang): string {
  if (lang === 'ar') return formatBangla(b, 'en');
  return formatBangla(b, lang);
}

// ------------------------------------------------------------- Holidays

export type CountryCode = 'BD' | 'IN' | 'PK' | 'LK' | 'SA' | 'AE' | 'QA' | 'KW' | 'OM' | 'BH' | 'EG';

export interface CountryInfo {
  code: CountryCode;
  nameBn: string;
  nameEn: string;
  /** Weekend days, 0 = Sunday … 6 = Saturday. */
  weekend: readonly number[];
  /** 1 = fully verified gazette/decree; 2 = verified framework, Islamic
   *  dates from Umm al-Qura; 3 = partially verified, estimates labelled. */
  tier: 1 | 2 | 3;
}

export const HOLIDAY_COUNTRIES: readonly CountryInfo[] = [
  { code: 'BD', nameBn: 'বাংলাদেশ', nameEn: 'Bangladesh', weekend: [5, 6], tier: 1 },
  { code: 'IN', nameBn: 'ভারত', nameEn: 'India', weekend: [0, 6], tier: 1 },
  { code: 'PK', nameBn: 'পাকিস্তান', nameEn: 'Pakistan', weekend: [0, 6], tier: 3 },
  { code: 'LK', nameBn: 'শ্রীলঙ্কা', nameEn: 'Sri Lanka', weekend: [0, 6], tier: 1 },
  { code: 'SA', nameBn: 'সৌদি আরব', nameEn: 'Saudi Arabia', weekend: [5, 6], tier: 2 },
  { code: 'AE', nameBn: 'সংযুক্ত আরব আমিরাত', nameEn: 'UAE', weekend: [0, 6], tier: 2 },
  { code: 'QA', nameBn: 'কাতার', nameEn: 'Qatar', weekend: [5, 6], tier: 2 },
  { code: 'KW', nameBn: 'কুয়েত', nameEn: 'Kuwait', weekend: [5, 6], tier: 2 },
  { code: 'OM', nameBn: 'ওমান', nameEn: 'Oman', weekend: [5, 6], tier: 2 },
  { code: 'BH', nameBn: 'বাহরাইন', nameEn: 'Bahrain', weekend: [5, 6], tier: 2 },
  { code: 'EG', nameBn: 'মিশর', nameEn: 'Egypt', weekend: [5, 6], tier: 2 },
];

export function countryInfo(code: CountryCode): CountryInfo {
  return HOLIDAY_COUNTRIES.find((c) => c.code === code) ?? HOLIDAY_COUNTRIES[0];
}

export interface HolidayEntry {
  country: CountryCode;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  nameBn: string;
  nameEn: string;
  /** Islamic (moon-dependent) date: shown with * and the ±1 day note. */
  islamic: boolean;
  /** Estimated, not yet confirmed by an official circular. */
  estimated?: boolean;
  noteBn?: string;
  noteEn?: string;
}

type RawHoliday = [
  start: string,
  end: string | null,
  nameEn: string,
  nameBn: string,
  islamic: boolean,
  estimated?: boolean,
  noteEn?: string,
  noteBn?: string,
];

function expandHolidays(country: CountryCode, raw: RawHoliday[]): HolidayEntry[] {
  const out: HolidayEntry[] = [];
  for (const [start, end, nameEn, nameBn, islamic, estimated, noteEn, noteBn] of raw) {
    const s = new Date(`${start}T00:00:00Z`);
    const e = end ? new Date(`${end}T00:00:00Z`) : s;
    for (let d = new Date(s); d <= e; d.setUTCDate(d.getUTCDate() + 1)) {
      out.push({
        country,
        date: d.toISOString().slice(0, 10),
        nameBn,
        nameEn,
        islamic,
        ...(estimated ? { estimated: true as const } : {}),
        ...(noteEn ? { noteEn } : {}),
        ...(noteBn ? { noteBn } : {}),
      });
    }
  }
  return out;
}

// Bangladesh — MoPA gazette 5 Nov 2026 (cabinet 2 Nov 2026).
// 15 general + 14 executive = 29. Source: HOLIDAYS-2027.md.
const BD_RAW: RawHoliday[] = [
  ['2027-01-24', null, 'Shab-e-Barat', 'শবে বরাত', true],
  ['2027-02-21', null, 'Shaheed Day & International Mother Language Day', 'শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস', false],
  ['2027-03-05', null, 'Jumatul Wida', 'জুমাতুল বিদা', true],
  ['2027-03-07', null, 'Shab-e-Qadr', 'শবে কদর', true],
  ['2027-03-08', null, 'Eid-ul-Fitr (2 days before)', 'ঈদুল ফিতর — ২ দিন আগে', true],
  ['2027-03-09', null, 'Eid-ul-Fitr (day before)', 'ঈদুল ফিতর — আগের দিন', true],
  ['2027-03-10', null, 'Eid-ul-Fitr', 'ঈদুল ফিতর', true],
  ['2027-03-11', null, 'Eid-ul-Fitr (day after)', 'ঈদুল ফিতর — পরের দিন', true],
  ['2027-03-12', null, 'Eid-ul-Fitr (2 days after)', 'ঈদুল ফিতর — ২ দিন পর', true],
  ['2027-03-26', null, 'Independence and National Day', 'স্বাধীনতা ও জাতীয় দিবস', false],
  ['2027-04-13', null, 'Chaitra Sankranti', 'চৈত্র সংক্রান্তি', false, false, 'Hill districts (Rangamati, Khagrachhari, Bandarban) only', 'শুধু পার্বত্য জেলা (রাঙামাটি, খাগড়াছড়ি, বান্দরবান)'],
  ['2027-04-14', null, 'Pahela Baishakh (Bengali New Year)', 'পহেলা বৈশাখ (বাংলা নববর্ষ)', false],
  ['2027-05-01', null, 'May Day', 'মে দিবস', false],
  ['2027-05-15', null, 'Eid-ul-Azha (2 days before)', 'ঈদুল আজহা — ২ দিন আগে', true],
  ['2027-05-16', null, 'Eid-ul-Azha (day before)', 'ঈদুল আজহা — আগের দিন', true],
  ['2027-05-17', null, 'Eid-ul-Azha', 'ঈদুল আজহা', true],
  ['2027-05-18', null, 'Eid-ul-Azha (day after)', 'ঈদুল আজহা — পরের দিন', true],
  ['2027-05-19', null, 'Eid-ul-Azha (2 days after)', 'ঈদুল আজহা — ২ দিন পর', true],
  ['2027-05-20', null, 'Eid-ul-Azha (3 days after)', 'ঈদুল আজহা — ৩ দিন পর', true],
  ['2027-05-20', null, 'Buddha Purnima', 'বুদ্ধ পূর্ণিমা', true],
  ['2027-06-16', null, 'Ashura (10 Muharram)', 'আশুরা (১০ মুহাররম)', true],
  ['2027-08-05', null, 'July Mass Uprising Day', 'জুলাই গণঅভ্যুত্থান দিবস', false],
  ['2027-08-15', null, 'Eid-e-Milad-un-Nabi', 'ঈদে মিলাদুন্নবী', true],
  ['2027-08-25', null, 'Janmashtami', 'জন্মাষ্টমী', false],
  ['2027-10-09', null, 'Durga Puja (Mahanabami)', 'দুর্গাপূজা (মহানবমী)', false],
  ['2027-10-10', null, 'Durga Puja (Bijoya Dashami)', 'দুর্গাপূজা (বিজয়া দশমী)', false],
  ['2027-11-07', null, 'National Revolution and Solidarity Day', 'জাতীয় বিপ্লব ও সংহতি দিবস', false],
  ['2027-12-16', null, 'Victory Day', 'বিজয় দিবস', false],
  ['2027-12-25', null, 'Christmas Day', 'বড়দিন', false],
];

// India — DoPT O.M. No. 12/2/2023-JCA, 16 Jul 2026 (17 gazetted
// holidays, Delhi offices; 15 Aug carries two holidays).
const IN_RAW: RawHoliday[] = [
  ['2027-01-26', null, 'Republic Day', 'প্রজাতন্ত্র দিবস', false],
  ['2027-03-10', null, 'Id-ul-Fitr', 'ঈদুল ফিতর', true],
  ['2027-03-23', null, 'Holi', 'হোলি', false],
  ['2027-03-26', null, 'Good Friday', 'গুড ফ্রাইডে', false],
  ['2027-04-15', null, 'Ram Navami', 'রাম নবমী', false],
  ['2027-04-19', null, 'Mahavir Jayanti', 'মহাবীর জয়ন্তী', false],
  ['2027-05-17', null, 'Id-ul-Zuha (Bakrid)', 'ঈদুল আজহা (বকরঈদ)', true],
  ['2027-05-20', null, 'Buddha Purnima', 'বুদ্ধ পূর্ণিমা', true],
  ['2027-06-16', null, 'Muharram', 'মুহাররম', true],
  ['2027-08-15', null, 'Independence Day', 'স্বাধীনতা দিবস', false],
  ['2027-08-15', null, 'Milad-un-Nabi', 'ঈদে মিলাদুন্নবী', true],
  ['2027-08-25', null, 'Janmashtami', 'জন্মাষ্টমী', false],
  ['2027-10-02', null, 'Gandhi Jayanti', 'গান্ধী জয়ন্তী', false],
  ['2027-10-09', null, 'Dussehra (Vijaya Dashami)', 'দশেরা (বিজয়া দশমী)', false],
  ['2027-10-29', null, 'Diwali (Deepavali)', 'দিওয়ালি (দীপাবলি)', false],
  ['2027-11-14', null, 'Guru Nanak Jayanti', 'গুরু নানক জয়ন্তী', false],
  ['2027-12-25', null, 'Christmas Day', 'বড়দিন', false],
];

// Sri Lanka — Gazette Extraordinary No. 2493/05, 16 Jun 2026.
const LK_RAW: RawHoliday[] = [
  ['2027-01-15', null, 'Tamil Thai Pongal Day', 'তামিল থাই পোঙ্গল দিবস', false],
  ['2027-01-22', null, 'Duruthu Full Moon Poya Day', 'দুরুথু পূর্ণিমা পোয়া দিবস', false],
  ['2027-02-04', null, 'Independence Day', 'স্বাধীনতা দিবস', false],
  ['2027-02-20', null, 'Navam Full Moon Poya Day', 'নবম পূর্ণিমা পোয়া দিবস', false],
  ['2027-03-06', null, 'Maha Shivaratri Day', 'মহা শিবরাত্রি দিবস', false],
  ['2027-03-10', null, 'Eid al-Fitr', 'ঈদুল ফিতর', true],
  ['2027-03-22', null, 'Medin Full Moon Poya Day', 'মেদিন পূর্ণিমা পোয়া দিবস', false],
  ['2027-03-26', null, 'Good Friday', 'গুড ফ্রাইডে', false],
  ['2027-04-13', null, 'Day prior to Sinhala and Tamil New Year Day', 'সিংহল ও তামিল নববর্ষের আগের দিন', false],
  ['2027-04-14', null, 'Sinhala and Tamil New Year Day', 'সিংহল ও তামিল নববর্ষ দিবস', false],
  ['2027-04-20', null, 'Bak Full Moon Poya Day', 'বাক পূর্ণিমা পোয়া দিবস', false],
  ['2027-05-01', null, 'May Day', 'মে দিবস', false],
  ['2027-05-17', null, 'Eid al-Adha', 'ঈদুল আজহা', true],
  ['2027-05-19', null, 'Vesak Full Moon Poya Day', 'বৈশাখ পূর্ণিমা পোয়া দিবস', false],
  ['2027-05-20', null, 'Day following Vesak', 'বৈশাখ পূর্ণিমার পরের দিন', false],
  ['2027-06-18', null, 'Poson Full Moon Poya Day', 'পোসন পূর্ণিমা পোয়া দিবস', false],
  ['2027-07-18', null, 'Esala Full Moon Poya Day', 'এসালা পূর্ণিমা পোয়া দিবস', false],
  ['2027-08-15', null, 'Milad-un-Nabi', 'ঈদে মিলাদুন্নবী', true],
  ['2027-08-16', null, 'Nikini Full Moon Poya Day', 'নিকিনি পূর্ণিমা পোয়া দিবস', false],
  ['2027-09-15', null, 'Binara Full Moon Poya Day', 'বিনারা পূর্ণিমা পোয়া দিবস', false],
  ['2027-10-15', null, 'Vap Full Moon Poya Day', 'ভাপ পূর্ণিমা পোয়া দিবস', false],
  ['2027-10-28', null, 'Deepavali', 'দীপাবলি', false],
  ['2027-11-13', null, 'Il Full Moon Poya Day', 'ইল পূর্ণিমা পোয়া দিবস', false],
  ['2027-12-13', null, 'Unduvap Full Moon Poya Day', 'উন্দুভাপ পূর্ণিমা পোয়া দিবস', false],
  ['2027-12-25', null, 'Christmas Day', 'বড়দিন', false],
];

// Saudi Arabia — HRSD rules + Umm al-Qura calendar (4 occasions).
const SA_RAW: RawHoliday[] = [
  ['2027-02-22', null, 'Founding Day', 'প্রতিষ্ঠা দিবস', false],
  ['2027-03-09', '2027-03-12', 'Eid al-Fitr', 'ঈদুল ফিতর', true],
  ['2027-05-15', null, 'Arafat Day', 'আরাফাত দিবস', true],
  ['2027-05-16', '2027-05-18', 'Eid al-Adha', 'ঈদুল আজহা', true],
  ['2027-09-23', null, 'Saudi National Day', 'সৌদি জাতীয় দিবস', false],
];

// UAE — Cabinet Resolution No. 27 of 2024 (7 occasions).
const AE_RAW: RawHoliday[] = [
  ['2027-01-01', null, "New Year's Day", 'নববর্ষ দিবস', false],
  ['2027-03-09', '2027-03-11', 'Eid al-Fitr', 'ঈদুল ফিতর', true],
  ['2027-05-15', null, 'Arafat Day', 'আরাফাত দিবস', true],
  ['2027-05-16', '2027-05-18', 'Eid al-Adha', 'ঈদুল আজহা', true],
  ['2027-06-06', null, 'Islamic New Year', 'হিজরি নববর্ষ', true],
  ['2027-08-14', null, "Prophet Mohammed's Birthday", 'ঈদে মিলাদুন্নবী', true],
  ['2027-12-02', '2027-12-03', 'Eid al-Etihad / National Day', 'ঈদ আল-ইত্তিহাদ / জাতীয় দিবস', false],
];

// Qatar — Labour Law No. 14 of 2004, Art. 78 (4 occasions).
const QA_RAW: RawHoliday[] = [
  ['2027-02-09', null, 'National Sports Day', 'জাতীয় ক্রীড়া দিবস', false, false, '2nd Tuesday of February', 'ফেব্রুয়ারির ২য় মঙ্গলবার'],
  ['2027-03-09', null, 'Eid al-Fitr', 'ঈদুল ফিতর', true, true, 'Expected; may be 10 Mar', 'সম্ভাব্য; ১০ মার্চ হতে পারে'],
  ['2027-05-16', null, 'Eid al-Adha', 'ঈদুল আজহা', true, true, 'Expected; Arafat Day 15 May; may be 17 May', 'সম্ভাব্য; আরাফাত দিবস ১৫ মে; ১৭ মে হতে পারে'],
  ['2027-12-18', null, 'Qatar National Day', 'কাতার জাতীয় দিবস', false],
];

// Kuwait — Cabinet/Civil Service Commission. Fixed dates certain;
// Islamic dates expected, announced 1–3 weeks ahead.
const KW_RAW: RawHoliday[] = [
  ['2027-01-01', null, "New Year's Day", 'নববর্ষ দিবস', false],
  ['2027-01-05', null, 'Isra and Mi’raj', 'শবে মেরাজ', true, true, 'One source says 6 Jan', 'একটি সূত্রে ৬ জানুয়ারি'],
  ['2027-02-25', null, 'National Day', 'জাতীয় দিবস', false],
  ['2027-02-26', null, 'Liberation Day', 'মুক্তি দিবস', false],
  ['2027-03-09', '2027-03-11', 'Eid al-Fitr', 'ঈদুল ফিতর', true, true],
  ['2027-05-15', null, 'Arafat Day', 'আরাফাত দিবস', true, true],
  ['2027-05-16', '2027-05-18', 'Eid al-Adha', 'ঈদুল আজহা', true, true],
  ['2027-06-06', null, 'Islamic New Year', 'হিজরি নববর্ষ', true, true],
  ['2027-08-14', null, "Prophet's Birthday", 'ঈদে মিলাদুন্নবী', true, true, 'One source says 15 Aug — mark ±1 day', 'একটি সূত্রে ১৫ আগস্ট — ±১ দিন হতে পারে'],
  ['2027-12-25', null, 'Isra and Mi’raj', 'শবে মেরাজ', true, true, 'One source says 26 Dec — mark ±1 day', 'একটি সূত্রে ২৬ ডিসেম্বর — ±১ দিন হতে পারে'],
];

// Oman — Royal Decree 88/2022, amended by Royal Decree 15/2025.
const OM_RAW: RawHoliday[] = [
  ['2027-01-05', null, 'Isra and Mi’raj', 'শবে মেরাজ', true, true, 'Some sources say 6 Jan', 'কিছু সূত্রে ৬ জানুয়ারি'],
  ['2027-01-11', null, 'Accession Day of His Majesty the Sultan', 'সুলতানের সিংহাসনে আরোহণ দিবস', false],
  ['2027-03-08', '2027-03-11', 'Eid al-Fitr', 'ঈদুল ফিতর', true],
  ['2027-05-15', null, 'Arafat Day', 'আরাফাত দিবস', true],
  ['2027-05-16', '2027-05-18', 'Eid al-Adha', 'ঈদুল আজহা', true],
  ['2027-06-06', null, 'Islamic New Year', 'হিজরি নববর্ষ', true],
  ['2027-08-14', null, "Prophet's Birthday", 'ঈদে মিলাদুন্নবী', true, true, 'Some sources 15 Aug — mark ±1 day', 'কিছু সূত্রে ১৫ আগস্ট — ±১ দিন হতে পারে'],
  ['2027-11-20', '2027-11-21', 'National Day', 'জাতীয় দিবস', false],
  ['2027-12-25', null, 'Isra and Mi’raj', 'শবে মেরাজ', true, true],
];

// Bahrain — holidays decree as amended + Decree No. 54 of 2026.
const BH_RAW: RawHoliday[] = [
  ['2027-01-01', null, "New Year's Day", 'নববর্ষ দিবস', false],
  ['2027-03-09', '2027-03-11', 'Eid al-Fitr', 'ঈদুল ফিতর', true],
  ['2027-05-01', null, 'Labour Day', 'শ্রম দিবস', false],
  ['2027-05-15', null, 'Arafat Day', 'আরাফাত দিবস', true],
  ['2027-05-16', '2027-05-18', 'Eid al-Adha', 'ঈদুল আজহা', true],
  ['2027-06-01', null, 'Day of Allegiance and Loyalty', 'আনুগত্য ও বিশ্বস্ততা দিবস', false, false, 'New — Decree No. 54 of 2026', 'নতুন — ২০২৬ সালের ডিক্রি নং ৫৪'],
  ['2027-06-06', null, 'Hijri New Year', 'হিজরি নববর্ষ', true],
  ['2027-06-14', '2027-06-15', 'Ashura', 'আশুরা', true],
  ['2027-08-14', null, "Prophet's Birthday", 'ঈদে মিলাদুন্নবী', true],
  ['2027-12-16', '2027-12-17', 'National Day + Accession Day', 'জাতীয় দিবস + সিংহাসনে আরোহণ দিবস', false],
];

// Egypt — Minister of Labour Decree No. 294 of 2025, Art. 1.
const EG_RAW: RawHoliday[] = [
  ['2027-01-07', null, 'Coptic Christmas', 'কপটিক বড়দিন', false],
  ['2027-01-25', null, '25 January Revolution and Police Day', '২৫ জানুয়ারি বিপ্লব ও পুলিশ দিবস', false, false, 'May move to Thu 28 Jan', 'বৃহস্পতিবার ২৮ জানুয়ারিতে সরতে পারে'],
  ['2027-03-09', '2027-03-10', 'Eid al-Fitr', 'ঈদুল ফিতর', true, true, 'NRIAG estimate; some calendars say 10–12 Mar', 'এনআরআইএজি অনুমান; কিছু ক্যালেন্ডারে ১০–১২ মার্চ'],
  ['2027-04-25', null, 'Sinai Liberation Day', 'সিনাই মুক্তি দিবস', false, false, 'May move to Thu 29 Apr', 'বৃহস্পতিবার ২৯ এপ্রিলে সরতে পারে'],
  ['2027-05-01', null, 'Labour Day', 'শ্রম দিবস', false, false, 'May move', 'সরতে পারে'],
  ['2027-05-03', null, 'Sham El Nessim', 'শাম এল নেসিম', false],
  ['2027-05-15', '2027-05-17', 'Arafat Day + Eid al-Adha', 'আরাফাত দিবস + ঈদুল আজহা', true, true, 'Some sources 16–18 May', 'কিছু সূত্রে ১৬–১৮ মে'],
  ['2027-06-06', null, 'Islamic New Year', 'হিজরি নববর্ষ', true, true, 'Some say 6 or 7 Jun', 'কিছু সূত্রে ৬ বা ৭ জুন'],
  ['2027-06-30', null, '30 June Revolution', '৩০ জুন বিপ্লব', false, false, 'May move to Thu 1 Jul', 'বৃহস্পতিবার ১ জুলাইয়ে সরতে পারে'],
  ['2027-07-23', null, 'Revolution Day', 'বিপ্লব দিবস', false],
  ['2027-08-14', null, "Prophet's Birthday", 'ঈদে মিলাদুন্নবী', true, true, 'Some say 14–15 Aug', 'কিছু সূত্রে ১৪–১৫ আগস্ট'],
  ['2027-10-06', null, 'Armed Forces Day', 'সশস্ত্র বাহিনী দিবস', false, false, 'May move to Thu 7 Oct', 'বৃহস্পতিবার ৭ অক্টোবরে সরতে পারে'],
];

// Pakistan — 2027 Cabinet Division circular NOT yet published
// (confirmed 1 Dec 2026). Fixed national days certain; Islamic dates
// estimated from official holiday rules and labelled as such.
const PK_RAW: RawHoliday[] = [
  ['2027-02-05', null, 'Kashmir Day', 'কাশ্মীর দিবস', false],
  ['2027-03-09', '2027-03-11', 'Eid-ul-Fitr', 'ঈদুল ফিতর', true, true, 'Estimated — 2027 circular not yet published, may shift ±1 day', 'অনুমান — ২০২৭ সালের বিজ্ঞপ্তি এখনো প্রকাশিত হয়নি, ±১ দিন সরতে পারে'],
  ['2027-03-23', null, 'Pakistan Day', 'পাকিস্তান দিবস', false],
  ['2027-05-01', null, 'Labour Day', 'শ্রম দিবস', false],
  ['2027-05-16', '2027-05-18', 'Eid-ul-Azha', 'ঈদুল আজহা', true, true, 'Estimated — 2027 circular not yet published, may shift ±1 day', 'অনুমান — ২০২৭ সালের বিজ্ঞপ্তি এখনো প্রকাশিত হয়নি, ±১ দিন সরতে পারে'],
  ['2027-05-28', null, 'Youm-e-Takbeer', 'ইয়াওমে তাকবীর', false],
  ['2027-06-14', '2027-06-15', 'Ashura', 'আশুরা', true, true, 'Estimated — 2027 circular not yet published, may shift ±1 day', 'অনুমান — ২০২৭ সালের বিজ্ঞপ্তি এখনো প্রকাশিত হয়নি, ±১ দিন সরতে পারে'],
  ['2027-08-14', null, 'Independence Day', 'স্বাধীনতা দিবস', false],
  ['2027-08-14', null, 'Eid Milad-un-Nabi', 'ঈদে মিলাদুন্নবী', true],
  ['2027-11-09', null, 'Iqbal Day', 'ইকবাল দিবস', false],
  ['2027-12-25', null, "Quaid-e-Azam Day", 'কায়েদে আজম দিবস', false],
  ['2027-12-25', null, 'Christmas Day', 'বড়দিন', false],
];

/** All verified 2027 holidays for the 11 countries, flat and sorted. */
export const HOLIDAYS_2027: readonly HolidayEntry[] = [
  ...expandHolidays('BD', BD_RAW),
  ...expandHolidays('IN', IN_RAW),
  ...expandHolidays('PK', PK_RAW),
  ...expandHolidays('LK', LK_RAW),
  ...expandHolidays('SA', SA_RAW),
  ...expandHolidays('AE', AE_RAW),
  ...expandHolidays('QA', QA_RAW),
  ...expandHolidays('KW', KW_RAW),
  ...expandHolidays('OM', OM_RAW),
  ...expandHolidays('BH', BH_RAW),
  ...expandHolidays('EG', EG_RAW),
].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.country < b.country ? -1 : 1));

/** Verified 2027 holidays for one country. Other years: none verified —
 *  the UI shows the empty/editable state instead of inventing dates. */
export function holidaysForCountry(code: CountryCode, year: number): HolidayEntry[] {
  if (year !== 2027) return [];
  return HOLIDAYS_2027.filter((h) => h.country === code);
}

// ------------------------------------------------------- Year calendar

export interface CustomEvent {
  id: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  title: string;
}

export interface CalendarDay {
  date: string;
  day: number;
  weekday: number;
  isWeekend: boolean;
  bangla: BanglaDate;
  hijri: HijriDate;
  holidays: HolidayEntry[];
  customs: CustomEvent[];
}

export interface CalendarMonth {
  month: number;
  grid: MonthGrid;
  days: CalendarDay[];
}

export interface CalendarYear {
  year: number;
  country: CountryCode;
  months: CalendarMonth[];
}

/** Build the full year: every day with its Bangla + Hijri dates, the
 *  country's verified holidays and the user's own custom dates. */
export function buildCalendarYear(
  year: number,
  country: CountryCode,
  customs: CustomEvent[] = [],
): CalendarYear {
  const info = countryInfo(country);
  const holidays = holidaysForCountry(country, year);
  const byDate = new Map<string, HolidayEntry[]>();
  for (const h of holidays) {
    const list = byDate.get(h.date) ?? [];
    list.push(h);
    byDate.set(h.date, list);
  }
  const customByDate = new Map<string, CustomEvent[]>();
  for (const c of customs) {
    const list = customByDate.get(c.date) ?? [];
    list.push(c);
    customByDate.set(c.date, list);
  }
  const months: CalendarMonth[] = [];
  for (let m = 1; m <= 12; m += 1) {
    const grid = buildMonthGrid(year, m);
    const days: CalendarDay[] = [];
    for (let d = 1; d <= grid.daysInMonth; d += 1) {
      const date = `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const weekday = new Date(year, m - 1, d).getDay();
      const bangla = gregorianToBangla(year, m, d) ?? { year: year - 593, month: 1, day: 1 };
      days.push({
        date,
        day: d,
        weekday,
        isWeekend: info.weekend.includes(weekday),
        bangla,
        hijri: gregorianToHijriIntl(year, m, d),
        holidays: byDate.get(date) ?? [],
        customs: customByDate.get(date) ?? [],
      });
    }
    months.push({ month: m, grid, days });
  }
  return { year, country, months };
}

/** Month title in the main language, e.g. "জানুয়ারি ২০২৭" /
 *  "January 2027" / "يناير ٢٠٢٧". */
export function monthTitle(year: number, month: number, lang: CalendarLang): string {
  const y = toLocalizedDigits(year, lang);
  if (lang === 'bn') return `${gregorianMonthName(month, 'bn')} ${y}`;
  if (lang === 'ar') {
    const arMonths = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return `${arMonths[month - 1]} ${y}`;
  }
  return `${gregorianMonthName(month, 'en')} ${y}`;
}

/** Bangla month name in the requested language (for the month page
 *  subtitle, e.g. the Bangla months the Gregorian month spans). */
export function banglaMonthLabel(month: number, lang: CalendarLang): string {
  if (lang === 'ar') return banglaMonthName(month, 'en');
  return banglaMonthName(month, lang);
}

// ------------------------------------------------------------ Layouts

export type CalendarLayoutId = 'wall' | 'desk' | 'poster' | 'pocket';

export interface CalendarLayout {
  id: CalendarLayoutId;
  labelBn: string;
  labelEn: string;
  descBn: string;
  descEn: string;
}

export const CALENDAR_LAYOUTS: readonly CalendarLayout[] = [
  { id: 'wall', labelBn: 'দেয়াল ক্যালেন্ডার', labelEn: 'Wall Calendar', descBn: 'প্রতি মাসে একটি বড় পাতা — দেয়ালে ঝোলানোর জন্য।', descEn: 'One large page per month — for hanging on the wall.' },
  { id: 'desk', labelBn: 'ডেস্ক ক্যালেন্ডার', labelEn: 'Desk Calendar', descBn: 'টেবিলে রাখার ছোট স্ট্যান্ড-আপ ক্যালেন্ডার।', descEn: 'A small stand-up calendar for the desk.' },
  { id: 'poster', labelBn: 'এক পাতার পোস্টার', labelEn: 'One-Page Poster', descBn: 'পুরো বছর এক পাতায় — পোস্টার হিসেবে ছাপান।', descEn: 'The whole year on one page — print as a poster.' },
  { id: 'pocket', labelBn: 'পকেট কার্ড', labelEn: 'Pocket Card', descBn: 'পকেটে রাখার মতো ছোট কার্ড — প্রতি মাসে একটি।', descEn: 'A small card for the pocket — one per month.' },
];

// -------------------------------------------------------------- Sizes

export interface CalendarSize {
  id: string;
  labelBn: string;
  labelEn: string;
  /** Page width/height in millimetres (portrait orientation as listed). */
  widthMm: number;
  heightMm: number;
  /** Which layouts this size fits. */
  layouts: readonly CalendarLayoutId[];
}

export const CALENDAR_SIZES: readonly CalendarSize[] = [
  { id: 'a4-p', labelBn: 'এ৪ (খাড়া)', labelEn: 'A4 Portrait', widthMm: 210, heightMm: 297, layouts: ['wall', 'poster', 'pocket'] },
  { id: 'a4-l', labelBn: 'এ৪ (আড়াআড়ি)', labelEn: 'A4 Landscape', widthMm: 297, heightMm: 210, layouts: ['wall', 'desk', 'poster'] },
  { id: 'a3-p', labelBn: 'এ৩ (খাড়া)', labelEn: 'A3 Portrait', widthMm: 297, heightMm: 420, layouts: ['wall', 'poster'] },
  { id: 'a3-l', labelBn: 'এ৩ (আড়াআড়ি)', labelEn: 'A3 Landscape', widthMm: 420, heightMm: 297, layouts: ['wall', 'poster'] },
  { id: 'a2-p', labelBn: 'এ২ (খাড়া)', labelEn: 'A2 Portrait', widthMm: 420, heightMm: 594, layouts: ['wall', 'poster'] },
  { id: '18x23', labelBn: '১৮×২৩ ইঞ্চি', labelEn: '18×23 in', widthMm: 457.2, heightMm: 584.2, layouts: ['wall', 'poster'] },
  { id: '20x30', labelBn: '২০×৩০ ইঞ্চি', labelEn: '20×30 in', widthMm: 508, heightMm: 762, layouts: ['wall', 'poster'] },
  { id: 'a5-p', labelBn: 'এ৫ (খাড়া)', labelEn: 'A5 Portrait', widthMm: 148, heightMm: 210, layouts: ['desk', 'pocket'] },
  { id: '8x6', labelBn: '৮×৬ ইঞ্চি (আড়াআড়ি)', labelEn: '8×6 in Landscape', widthMm: 203.2, heightMm: 152.4, layouts: ['desk'] },
  { id: '9x6', labelBn: '৯×৬ ইঞ্চি (আড়াআড়ি)', labelEn: '9×6 in Landscape', widthMm: 228.6, heightMm: 152.4, layouts: ['desk'] },
];

export function sizesForLayout(layout: CalendarLayoutId): CalendarSize[] {
  return CALENDAR_SIZES.filter((s) => s.layouts.includes(layout));
}

export function sizeById(id: string): CalendarSize {
  return CALENDAR_SIZES.find((s) => s.id === id) ?? CALENDAR_SIZES[0];
}

// ------------------------------------------------------------- Colours

export const CALENDAR_COLOURS: readonly { hex: string; labelBn: string; labelEn: string }[] = [
  { hex: '#0a3d2c', labelBn: 'গাঢ় সবুজ', labelEn: 'Dark green' },
  { hex: '#d9a441', labelBn: 'সোনালি', labelEn: 'Gold' },
  { hex: '#7a1f1f', labelBn: 'মেরুন', labelEn: 'Maroon' },
  { hex: '#1f3864', labelBn: 'নেভি নীল', labelEn: 'Navy' },
  { hex: '#0f5f5c', labelBn: 'টিল', labelEn: 'Teal' },
  { hex: '#333333', labelBn: 'চারকোল', labelEn: 'Charcoal' },
];

export const DEFAULT_CALENDAR_COLOUR = '#0a3d2c';

// -------------------------------------------------------- Preview model

export type PreviewPageKind = 'cover' | 'month' | 'poster' | 'notes';

export interface PreviewPage {
  kind: PreviewPageKind;
  /** 1-12 for month pages, 0 for cover/poster/notes. */
  month: number;
  title: string;
  /** The Eduvelto footer — present on EVERY page, preview and PDF. */
  footer: string;
}

/** The page list for the chosen layout: cover + 12 month pages (+ an
 *  optional lined Notes page), or cover + 1 whole-year poster page. */
export function buildPreviewPages(
  layout: CalendarLayoutId,
  year: number,
  mainLang: CalendarLang,
  includeNotes: boolean,
): PreviewPage[] {
  const pages: PreviewPage[] = [
    { kind: 'cover', month: 0, title: toLocalizedDigits(year, mainLang), footer: CALENDAR_FOOTER },
  ];
  if (layout === 'poster') {
    pages.push({ kind: 'poster', month: 0, title: toLocalizedDigits(year, mainLang), footer: CALENDAR_FOOTER });
  } else {
    for (let m = 1; m <= 12; m += 1) {
      pages.push({ kind: 'month', month: m, title: monthTitle(year, m, mainLang), footer: CALENDAR_FOOTER });
    }
  }
  if (includeNotes) {
    pages.push({ kind: 'notes', month: 0, title: mainLang === 'bn' ? 'নোট' : mainLang === 'ar' ? 'ملاحظات' : 'Notes', footer: CALENDAR_FOOTER });
  }
  return pages;
}

// ----------------------------------------------------------------- PDF

export interface CalendarPdfInput {
  year: number;
  size: CalendarSize;
  layout: CalendarLayoutId;
  /** One raster image per preview page (PNG/JPEG data URL from
   *  html2canvas). A null entry draws a plain Latin fallback page —
   *  the footer is still drawn as vector text on every page. */
  pageImages: readonly (string | null)[];
  /** Cover-page print note, drawn as vector text under the cover. */
  printNote: string;
}

const MM_TO_PT = 72 / 25.4;

/** Draw the Eduvelto footer on a page (vector text, always present). */
function drawFooter(page: PDFPage, font: PDFFont, widthPt: number): void {
  const size = 9;
  const textWidth = font.widthOfTextAtSize(CALENDAR_FOOTER, size);
  page.drawText(CALENDAR_FOOTER, {
    x: (widthPt - textWidth) / 2,
    y: 18,
    size,
    font,
    color: rgb(0.1, 0.1, 0.1),
  });
}

function dataUrlToBytes(dataUrl: string): Uint8Array | null {
  const comma = dataUrl.indexOf(',');
  if (comma < 0) return null;
  const base64 = dataUrl.slice(comma + 1);
  try {
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

/** Build the print-ready PDF. Returns the PDF bytes. Pages are the
 *  preview pages in order; every page carries the Eduvelto.com
 *  footer as vector text at the bottom. */
export async function buildCalendarPdf(input: CalendarPdfInput): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const widthPt = input.size.widthMm * MM_TO_PT;
  const heightPt = input.size.heightMm * MM_TO_PT;
  const margin = 24; // ~8.5 mm safe margin inside the page edge
  for (let i = 0; i < input.pageImages.length; i += 1) {
    const page = doc.addPage([widthPt, heightPt]);
    const image = input.pageImages[i];
    if (image) {
      const bytes = dataUrlToBytes(image);
      if (bytes) {
        try {
          const embedded = image.includes('image/jpeg') || image.includes('image/jpg')
            ? await doc.embedJpg(bytes)
            : await doc.embedPng(bytes);
          const availW = widthPt - margin * 2;
          const availH = heightPt - margin - 36; // leave room for the footer
          const scale = Math.min(availW / embedded.width, availH / embedded.height);
          const w = embedded.width * scale;
          const h = embedded.height * scale;
          page.drawImage(embedded, { x: (widthPt - w) / 2, y: 36 + (availH - h) / 2, width: w, height: h });
        } catch {
          // A bad image never kills the export — the fallback below runs.
          page.drawText(`Calendar ${input.year}`, { x: margin, y: heightPt - 60, size: 24, font: bold, color: rgb(0.04, 0.24, 0.17) });
        }
      }
    } else {
      page.drawText(`Calendar ${input.year} — page ${i + 1}`, {
        x: margin,
        y: heightPt - 60,
        size: 18,
        font: bold,
        color: rgb(0.04, 0.24, 0.17),
      });
    }
    if (i === 0 && input.printNote) {
      const noteSize = 8;
      const maxWidth = widthPt - margin * 2;
      const words = input.printNote.split(/\s+/);
      const lines: string[] = [];
      let line = '';
      for (const w of words) {
        const trial = line ? `${line} ${w}` : w;
        if (font.widthOfTextAtSize(trial, noteSize) > maxWidth && line) {
          lines.push(line);
          line = w;
        } else {
          line = trial;
        }
      }
      if (line) lines.push(line);
      lines.slice(0, 3).forEach((ln, li) => {
        page.drawText(ln, { x: margin, y: 30 - li * 11, size: noteSize, font, color: rgb(0.35, 0.35, 0.35) });
      });
    }
    drawFooter(page, font, widthPt);
  }
  return doc.save();
}
