// no network. Timezone work uses Intl only — never hand-rolled DST math.
// Dhaka is UTC+6 year-round (no DST); the code never assumes that for other zones.
import { normalizeBanglaDigits } from './banglaDigits';

/* ---------------------------------------------------------- Unix timestamp */

export interface UnixConverted {
  seconds: number;
  isMillisInput: boolean;
  isoUtc: string;
  utc: string;
  dhaka: string;
  local: string;
}

/** Auto-detect seconds (10 digits) vs milliseconds (13 digits). Bangla digits (০-৯) are accepted. */
export function parseUnixInput(raw: string): { seconds: number; millis: boolean } {
  const clean = normalizeBanglaDigits(raw.trim()).replace(/[,\s]/g, '');
  if (!/^-?\d+$/.test(clean)) {
    throw new Error(`"${raw}" is not a Unix timestamp — a timestamp is digits only (10 digits = seconds, 13 = milliseconds)`);
  }
  const digits = clean.replace(/^-/, '').length;
  if (digits <= 10) return { seconds: Number(clean), millis: false };
  if (digits <= 13) return { seconds: Math.floor(Number(clean) / 1000), millis: true };
  throw new Error(`"${raw}" has ${digits} digits — Unix timestamps are 10 digits (seconds) or 13 (milliseconds)`);
}

function formatInZone(date: Date, zone: string, locale = 'en-GB'): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

export function unixToDate(seconds: number): UnixConverted {
  if (!Number.isFinite(seconds)) throw new Error('Timestamp must be a number');
  const date = new Date(seconds * 1000);
  if (Number.isNaN(date.getTime())) throw new Error(`Timestamp ${seconds} is out of range`);
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return {
    seconds,
    isMillisInput: false,
    isoUtc: date.toISOString(),
    utc: formatInZone(date, 'UTC'),
    dhaka: formatInZone(date, 'Asia/Dhaka'),
    local: formatInZone(date, localZone),
  };
}

/** Date + time in a named zone -> Unix seconds. Throws on bad input. */
export function dateToUnix(dateText: string, timeText: string, zone: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    throw new Error(`Date must look like 2026-11-27, got "${dateText}"`);
  }
  if (!/^\d{2}:\d{2}(:\d{2})?$/.test(timeText)) {
    throw new Error(`Time must look like 14:22, got "${timeText}"`);
  }
  const [y, m, d] = dateText.split('-').map(Number);
  const [hh, mm, ss = 0] = timeText.split(':').map(Number);
  // Date.UTC silently rolls impossible values over (2026-02-30 becomes
  // 2 Mar, 24:00 becomes the next day) — reject them instead.
  const probe = new Date(Date.UTC(y, m - 1, d));
  if (
    m < 1 || m > 12 || d < 1 || d > 31 || hh > 23 || mm > 59 || ss > 59 ||
    probe.getUTCFullYear() !== y || probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d
  ) {
    throw new Error(`"${dateText} ${timeText}" is not a real date and time — check the day, month and hour`);
  }
  // Guess UTC, then correct by the zone offset at that instant (two passes
  // converge because offsets change by at most 1-2 h at DST boundaries).
  let guess = Date.UTC(y, m - 1, d, hh, mm, ss);
  for (let pass = 0; pass < 2; pass += 1) {
    const offsetMs = zoneOffsetMs(new Date(guess), zone);
    guess = Date.UTC(y, m - 1, d, hh, mm, ss) - offsetMs;
  }
  return Math.floor(guess / 1000);
}

function zoneOffsetMs(date: Date, zone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/* ---------------------------------------------------------- Date difference */

export interface DateDiff {
  days: number; // signed: negative when the end is before the start
  weeks: number;
  /** Days left over after whole weeks, signed like `days` (e.g. -10 days = -1 week, -3 days). */
  weekRemainderDays: number;
  hours: number;
  calendar: { years: number; months: number; days: number };
  workingDays: number;
  weekends: number;
}

/** Bangladesh government weekend: Friday + Saturday (default, editable). */
export const BD_WEEKEND_DAYS = [5, 6]; // JS getDay(): 5 = Friday, 6 = Saturday

const MS_PER_DAY = 24 * 60 * 60 * 1000;

interface Ymd { y: number; m: number; d: number }

function isLeapY(y: number): boolean {
  return y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
}

function daysInMonth(y: number, m: number): number {
  return [31, isLeapY(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
}

/**
 * Strict YYYY-MM-DD parse. `new Date('2026-02-30')` silently rolls over
 * to 2 March, so impossible dates are rejected here instead. Years are
 * limited to 0001–9999 (there is no year 0 in the civil calendar).
 */
export function parseIsoDateStrict(iso: string): Ymd {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) throw new Error(`Dates must look like 2026-11-27 — got "${iso}"`);
  const y = Number(match[1]); const m = Number(match[2]); const d = Number(match[3]);
  if (y < 1 || m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) {
    throw new Error(`"${iso}" is not a real calendar date — check the day and month`);
  }
  return { y, m, d };
}

/** UTC midnight ms for a Ymd — UTC arithmetic never shifts across DST. */
function ymdToUtcMs({ y, m, d }: Ymd): number {
  const date = new Date(Date.UTC(2000, m - 1, d));
  date.setUTCFullYear(y);
  return date.getTime();
}

function utcMsToYmd(ms: number): Ymd {
  const date = new Date(ms);
  return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() };
}

function formatYmd({ y, m, d }: Ymd): string {
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function dateDifference(fromISO: string, toISO: string, weekendDays: number[] = BD_WEEKEND_DAYS): DateDiff {
  const from = parseIsoDateStrict(fromISO);
  const to = parseIsoDateStrict(toISO);
  const weekend = [...new Set(weekendDays)];
  if (weekend.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) {
    throw new Error('Weekend days must be whole numbers from 0 (Sunday) to 6 (Saturday)');
  }
  const fromMs = ymdToUtcMs(from);
  const toMs = ymdToUtcMs(to);
  const days = Math.round((toMs - fromMs) / MS_PER_DAY);
  // Calendar breakdown on the absolute span.
  const start = days >= 0 ? from : to;
  const end = days >= 0 ? to : from;
  let years = end.y - start.y;
  let months = end.m - start.m;
  let d = end.d - start.d;
  let borrowY = end.y;
  let borrowM = end.m;
  while (d < 0) {
    months -= 1;
    borrowM -= 1;
    if (borrowM === 0) { borrowM = 12; borrowY -= 1; }
    d += daysInMonth(borrowY, borrowM);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  // Working/weekend days over the absolute span (end date excluded,
  // matching `days`), counted in O(1): whole weeks plus a <7-day tail.
  // The old per-day loop froze on multi-millennium spans and, using
  // local-midnight + 24h steps, miscounted weekdays across DST changes.
  const absDays = Math.abs(days);
  const spanStartMs = days >= 0 ? fromMs : toMs;
  const startWeekday = new Date(spanStartMs).getUTCDay();
  const fullWeeks = Math.floor(absDays / 7);
  let weekends = fullWeeks * weekend.length;
  for (let i = 0; i < absDays % 7; i += 1) {
    if (weekend.includes((startWeekday + fullWeeks * 7 + i) % 7)) weekends += 1;
  }
  const workingDays = absDays - weekends;
  const sign = days < 0 ? -1 : 1;
  const weeks = Math.floor(absDays / 7) * sign;
  return {
    days,
    weeks,
    weekRemainderDays: (absDays % 7) * sign,
    hours: days * 24,
    calendar: { years, months, days: d },
    workingDays: workingDays * sign,
    weekends: weekends * sign,
  };
}

export function addDays(iso: string, n: number): string {
  const base = parseIsoDateStrict(iso);
  if (!Number.isInteger(n)) throw new Error(`Days to add must be a whole number — got ${n}`);
  const out = utcMsToYmd(ymdToUtcMs(base) + n * MS_PER_DAY);
  if (!Number.isFinite(out.y) || out.y < 1 || out.y > 9999) {
    throw new Error(`Adding ${n} days to ${iso} leaves the supported year range 0001–9999`);
  }
  return formatYmd(out);
}

/* ------------------------------------------------------------ Durations */

/** Longest accepted duration magnitude: 100 years of 365.25 days. */
export const DURATION_LIMIT_MS = 100 * 365.25 * MS_PER_DAY;

function checkDurationLimit(ms: number, raw: string): number {
  if (!Number.isFinite(ms) || Math.abs(ms) > DURATION_LIMIT_MS) {
    throw new Error(`"${raw}" is too large — durations are limited to 100 years`);
  }
  return ms;
}

/**
 * Accepts "1:30:00", "90m", "1h 30m", "5400s", "1.5h", "2d", "1w",
 * a bare number (minutes) and a leading minus for subtraction.
 * Bangla digits (০-৯) are accepted. The WHOLE string must be the
 * duration: "90m junk" and "1h30" are rejected instead of silently
 * ignoring the unread part. Returns milliseconds.
 */
export function parseDuration(raw: string): number {
  const normalized = normalizeBanglaDigits(raw.trim().toLowerCase());
  if (normalized === '') throw new Error('Type a duration first');
  const sign = normalized.startsWith('-') ? -1 : 1;
  const s = sign < 0 ? normalized.slice(1).trim() : normalized;
  if (s === '') throw new Error(`Could not read "${raw}" as a duration — try 1:30:00, 90m or 1h 30m`);
  const colon = s.match(/^(\d+):(\d{1,2})(?::(\d{1,2}(?:\.\d+)?))?$/);
  if (colon) {
    const h = Number(colon[1]);
    const m = Number(colon[2]);
    const sec = Number(colon[3] ?? 0);
    if (m >= 60 || sec >= 60) throw new Error(`"${raw}" has minutes/seconds of 60 or more — use hours instead`);
    return checkDurationLimit(sign * ((h * 60 + m) * 60 + sec) * 1000, raw);
  }
  if (/^\d+(?:\.\d+)?$/.test(s)) return checkDurationLimit(sign * Number(s) * 60 * 1000, raw); // bare number = minutes
  const unitMs: Record<string, number> = {
    w: 7 * MS_PER_DAY, week: 7 * MS_PER_DAY, weeks: 7 * MS_PER_DAY,
    d: MS_PER_DAY, day: MS_PER_DAY, days: MS_PER_DAY,
    h: 3600 * 1000, hr: 3600 * 1000, hrs: 3600 * 1000, hour: 3600 * 1000, hours: 3600 * 1000,
    m: 60 * 1000, min: 60 * 1000, mins: 60 * 1000, minute: 60 * 1000, minutes: 60 * 1000,
    s: 1000, sec: 1000, secs: 1000, second: 1000, seconds: 1000,
    ms: 1,
  };
  const partRe = /(\d+(?:\.\d+)?)\s*(weeks?|w|days?|d|hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|ms|s)/y;
  let total = 0;
  let pos = 0;
  let matched = false;
  while (pos < s.length) {
    if (s[pos] === ' ' || s[pos] === ',') { pos += 1; continue; }
    partRe.lastIndex = pos;
    const match = partRe.exec(s);
    if (!match) throw new Error(`Could not read "${raw}" as a duration — try 1:30:00, 90m or 1h 30m`);
    matched = true;
    total += Number(match[1]) * unitMs[match[2]];
    pos = partRe.lastIndex;
  }
  if (!matched) throw new Error(`Could not read "${raw}" as a duration — try 1:30:00, 90m or 1h 30m`);
  return checkDurationLimit(sign * total, raw);
}

export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms)) throw new Error('Duration must be a finite number');
  const sign = ms < 0 ? '-' : '';
  const abs = Math.abs(ms);
  const totalSeconds = Math.floor(abs / 1000);
  const millis = Math.round(abs - totalSeconds * 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const sec = totalSeconds % 60;
  const msPart = millis > 0 ? ` ${millis}ms` : '';
  if (h > 0) return `${sign}${h}h ${m}m ${sec}s${msPart}`;
  if (m > 0) return `${sign}${m}m ${sec}s${msPart}`;
  if (sec > 0 || millis === 0) return `${sign}${sec}s${msPart}`;
  return `${sign}${millis}ms`;
}

/** "09:30" -> "17:45" in ms. overnight=true allows crossing midnight. Seconds and Bangla digits accepted. */
export function durationBetween(start: string, end: string, overnight = false): number {
  const parse = (t: string): number => {
    const clean = normalizeBanglaDigits(t.trim());
    const m = clean.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (!m) throw new Error(`Time must look like 09:30, got "${t}"`);
    const hh = Number(m[1]);
    const mm = Number(m[2]);
    const ss = Number(m[3] ?? 0);
    if (hh > 23 || mm > 59 || ss > 59) throw new Error(`"${t}" is not a valid time of day`);
    return ((hh * 60 + mm) * 60 + ss) * 1000;
  };
  const a = parse(start);
  const b = parse(end);
  if (b < a && !overnight) {
    throw new Error('End time is before start time — turn on "overnight" for shifts crossing midnight');
  }
  return b >= a ? b - a : b + 24 * 3600 * 1000 - a;
}

export function addDurations(list: readonly number[]): number {
  const total = list.reduce((a, b) => a + b, 0);
  if (!Number.isFinite(total) || Math.abs(total) > DURATION_LIMIT_MS) {
    throw new Error('The total is too large — durations are limited to 100 years');
  }
  return total;
}
