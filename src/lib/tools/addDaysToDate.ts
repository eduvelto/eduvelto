// Eduvelto — Add Days to a Date logic (Calc batch, 6 Dec 2026,
// PrintxPDF replication). Add or subtract days, business days,
// weeks, months or years from a date and get the weekday. Months
// keep the same day number; when that day does not exist (31
// January plus one month) the last day of the month is used and
// the result says so. Business days count Monday to Friday only;
// public holidays are not skipped. 29 February plus one year is
// 28 February of the next year. Pure functions only — the Bangla
// date comes from the shared banglaDate.ts (never re-derived).

import { formatBangla, gregorianToBangla } from './banglaDate';

export type DateUnit = 'days' | 'businessDays' | 'weeks' | 'months' | 'years';
export type DateDirection = 'add' | 'subtract';

export interface SimpleDate {
  year: number;
  month: number;
  day: number;
}

export interface AddDaysResult {
  date: SimpleDate;
  /** 0 = Sunday … 6 = Saturday. */
  weekday: number;
  /** True when a month/year step landed on a shorter month. */
  clamped: boolean;
  /** ISO date, e.g. "2027-02-28". */
  iso: string;
}

export const DATE_UNITS: readonly { id: DateUnit; bn: string; en: string }[] = [
  { id: 'days', bn: 'দিন', en: 'Days' },
  { id: 'businessDays', bn: 'কর্মদিবস', en: 'Business days' },
  { id: 'weeks', bn: 'সপ্তাহ', en: 'Weeks' },
  { id: 'months', bn: 'মাস', en: 'Months' },
  { id: 'years', bn: 'বছর', en: 'Years' },
];

export const WEEKDAYS_BN = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
export const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
export const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  return [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

export function isValidDate(d: SimpleDate): boolean {
  return (
    Number.isInteger(d.year) &&
    Number.isInteger(d.month) &&
    Number.isInteger(d.day) &&
    // Civil years 1–9999: there is no year 0 (depth-7).
    d.year >= 1 &&
    d.year <= 9999 &&
    d.month >= 1 &&
    d.month <= 12 &&
    d.day >= 1 &&
    d.day <= daysInMonth(d.year, d.month)
  );
}

export function parseIsoDate(text: string): SimpleDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
  if (!m) return null;
  const d = { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  return isValidDate(d) ? d : null;
}

export function formatIso(d: SimpleDate): string {
  const p = (n: number): string => String(n).padStart(2, '0');
  return `${String(d.year).padStart(4, '0')}-${p(d.month)}-${p(d.day)}`;
}

/** UTC date for a civil date — Date.UTC alone reads years 0–99 as 1900–1999. */
function utcDate(d: SimpleDate): Date {
  const date = new Date(Date.UTC(2000, d.month - 1, d.day));
  date.setUTCFullYear(d.year);
  return date;
}

/** Weekday of a date (0 = Sunday … 6 = Saturday), via UTC so the local zone never shifts it. */
export function weekdayOf(d: SimpleDate): number {
  return utcDate(d).getUTCDay();
}

export function weekdayName(weekday: number, lang: 'bn' | 'en'): string {
  return lang === 'bn' ? WEEKDAYS_BN[weekday] : WEEKDAYS_EN[weekday];
}

function toBnDigits(n: number): string {
  const digits = '০১২৩৪৫৬৭৮৯';
  return String(n).replace(/\d/g, (d) => digits[Number(d)]);
}

/** "৬ ডিসেম্বর ২০২৬" / "6 December 2026". */
export function formatGregorian(d: SimpleDate, lang: 'bn' | 'en'): string {
  if (lang === 'bn') return `${toBnDigits(d.day)} ${MONTHS_BN[d.month - 1]} ${toBnDigits(d.year)}`;
  return `${d.day} ${MONTHS_EN[d.month - 1]} ${d.year}`;
}

/** Bangla date of a Gregorian date ("৮ ফাল্গুন ১৪৩৩" / "8 Falgun 1433"). */
export function formatBanglaDate(d: SimpleDate, lang: 'bn' | 'en'): string {
  const bangla = gregorianToBangla(d.year, d.month, d.day);
  if (!bangla) return '';
  return formatBangla(bangla, lang);
}

function shiftDays(d: SimpleDate, days: number): SimpleDate {
  const dt = utcDate(d);
  dt.setUTCDate(dt.getUTCDate() + days);
  return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() };
}

function shiftBusinessDays(d: SimpleDate, count: number, direction: 1 | -1): SimpleDate {
  let cur = { ...d };
  let left = count;
  while (left > 0) {
    cur = shiftDays(cur, direction);
    const wd = weekdayOf(cur);
    if (wd !== 0 && wd !== 6) left -= 1;
  }
  return cur;
}

function shiftMonths(d: SimpleDate, months: number, direction: 1 | -1): { date: SimpleDate; clamped: boolean } {
  const total = (d.year * 12 + (d.month - 1) + direction * months) as number;
  const year = Math.floor(total / 12);
  const month = total - year * 12 + 1;
  const maxDay = daysInMonth(year, month);
  const day = Math.min(d.day, maxDay);
  return { date: { year, month, day }, clamped: day !== d.day };
}

/**
 * Add or subtract an amount from a start date.
 *
 * Hand-checks: 2026-12-06 + 30 days = 2027-01-05; 2027-01-31
 * + 1 month = 2027-02-28 (clamped); 2028-02-29 + 1 year =
 * 2029-02-28 (clamped); 2026-12-04 (Friday) + 1 business day =
 * 2026-12-07 (Monday).
 */
export function addToDate(
  start: SimpleDate,
  amount: number,
  unit: DateUnit,
  direction: DateDirection,
): AddDaysResult {
  if (!isValidDate(start)) throw new Error('Start date is not a valid date.');
  if (!Number.isInteger(amount) || amount < 0 || amount > 100000) {
    throw new Error(`amount must be a whole number from 0 to 100000, got ${amount}`);
  }
  const dir: 1 | -1 = direction === 'add' ? 1 : -1;
  let date: SimpleDate = start;
  let clamped = false;
  if (unit === 'days') {
    date = shiftDays(start, dir * amount);
  } else if (unit === 'weeks') {
    date = shiftDays(start, dir * amount * 7);
  } else if (unit === 'businessDays') {
    date = shiftBusinessDays(start, amount, dir);
  } else if (unit === 'months') {
    const shifted = shiftMonths(start, amount, dir);
    date = shifted.date;
    clamped = shifted.clamped;
  } else {
    const shifted = shiftMonths(start, amount * 12, dir);
    date = shifted.date;
    clamped = shifted.clamped;
  }
  // A huge amount can leave the civil range (100,000 years from
  // 2026 used to answer year 102026 with no warning — depth-7).
  if (!isValidDate(date)) {
    throw new Error('Result is outside the supported year range 0001-9999');
  }
  return { date, weekday: weekdayOf(date), clamped, iso: formatIso(date) };
}
