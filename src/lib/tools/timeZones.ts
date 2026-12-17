/**
 * Time-zone helpers — shared engine for Meeting Time Planner and
 * World Date Converter. Uses only the browser's Intl API: no live
 * data, no network, no dependency. DST is handled by Intl itself,
 * so conversions stay correct across DST changes.
 *
 * Pure functions only: no storage, no DOM.
 */

import type { Lang } from '../../i18n/strings';
export interface TimeZoneOption {
  /** IANA time-zone identifier. */
  zone: string;
  nameBn: string;
  nameEn: string;
}

/** Common zones for a Bangladesh audience, in a sensible order. */
export const COMMON_TIME_ZONES: readonly TimeZoneOption[] = [
  { zone: 'Asia/Dhaka', nameBn: 'ঢাকা (বাংলাদেশ)', nameEn: 'Dhaka (Bangladesh)' },
  { zone: 'Asia/Kolkata', nameBn: 'কলকাতা (ভারত)', nameEn: 'Kolkata (India)' },
  { zone: 'Asia/Kathmandu', nameBn: 'কাঠমান্ডু (নেপাল)', nameEn: 'Kathmandu (Nepal)' },
  { zone: 'Asia/Karachi', nameBn: 'করাচি (পাকিস্তান)', nameEn: 'Karachi (Pakistan)' },
  { zone: 'Asia/Dubai', nameBn: 'দুবাই (সংযুক্ত আরব আমিরাত)', nameEn: 'Dubai (UAE)' },
  { zone: 'Asia/Riyadh', nameBn: 'রিয়াদ (সৌদি আরব)', nameEn: 'Riyadh (Saudi Arabia)' },
  { zone: 'Asia/Qatar', nameBn: 'দোহা (কাতার)', nameEn: 'Doha (Qatar)' },
  { zone: 'Asia/Kuala_Lumpur', nameBn: 'কুয়ালালামপুর (মালয়েশিয়া)', nameEn: 'Kuala Lumpur (Malaysia)' },
  { zone: 'Asia/Singapore', nameBn: 'সিঙ্গাপুর', nameEn: 'Singapore' },
  { zone: 'Asia/Tokyo', nameBn: 'টোকিও (জাপান)', nameEn: 'Tokyo (Japan)' },
  { zone: 'Asia/Seoul', nameBn: 'সিউল (দক্ষিণ কোরিয়া)', nameEn: 'Seoul (South Korea)' },
  { zone: 'Australia/Sydney', nameBn: 'সিডনি (অস্ট্রেলিয়া)', nameEn: 'Sydney (Australia)' },
  { zone: 'Europe/London', nameBn: 'লন্ডন (যুক্তরাজ্য)', nameEn: 'London (UK)' },
  { zone: 'Europe/Paris', nameBn: 'প্যারিস (ফ্রান্স)', nameEn: 'Paris (France)' },
  { zone: 'Europe/Berlin', nameBn: 'বার্লিন (জার্মানি)', nameEn: 'Berlin (Germany)' },
  { zone: 'America/New_York', nameBn: 'নিউ ইয়র্ক (যুক্তরাষ্ট্র)', nameEn: 'New York (USA)' },
  { zone: 'America/Chicago', nameBn: 'শিকাগো (যুক্তরাষ্ট্র)', nameEn: 'Chicago (USA)' },
  { zone: 'America/Los_Angeles', nameBn: 'লস অ্যাঞ্জেলেস (যুক্তরাষ্ট্র)', nameEn: 'Los Angeles (USA)' },
  { zone: 'America/Toronto', nameBn: 'টরন্টো (কানাডা)', nameEn: 'Toronto (Canada)' },
  { zone: 'UTC', nameBn: 'ইউটিসি', nameEn: 'UTC' },
];

export function isKnownZone(zone: string): boolean {
  return COMMON_TIME_ZONES.some((z) => z.zone === zone);
}

/**
 * Format an instant in a time zone, e.g. "27 Nov 2026, 11:02".
 * `locale` is 'bn' for Bangla digits/months or 'en'. Falls back to
 * UTC formatting if the zone is unknown to this browser.
 */
export function formatInZone(date: Date, zone: string, locale: Lang = 'en'): string {
  try {
    return new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD' : 'en-GB', {
      timeZone: zone,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  }
}

/** Local hour (0-23) of an instant in a zone — for working-hours checks. */
export function hourInZone(date: Date, zone: string): number | null {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      hour: 'numeric',
      hour12: false,
    }).formatToParts(date);
    const hour = parts.find((p) => p.type === 'hour');
    if (!hour) return null;
    const h = Number(hour.value);
    return h === 24 ? 0 : h;
  } catch {
    return null;
  }
}

/** True when the local hour in `zone` falls inside 09:00–17:00. */
export function isWorkingHour(date: Date, zone: string): boolean {
  const h = hourInZone(date, zone);
  return h !== null && h >= 9 && h < 17;
}

/**
 * UTC offset label of a zone at an instant, e.g. "UTC+06:00".
 * Derived from Intl so DST is reflected.
 */
export function utcOffsetLabel(date: Date, zone: string): string {
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      timeZoneName: 'longOffset',
      hour: 'numeric',
    });
    const part = dtf.formatToParts(date).find((p) => p.type === 'timeZoneName');
    return part ? part.value.replace('GMT', 'UTC') : 'UTC';
  } catch {
    return 'UTC';
  }
}

/**
 * How a wall-clock time resolves in a zone:
 * - `exact`: one instant has that local time.
 * - `ambiguous`: the local time happens twice (clocks go back at the
 *   end of DST); `instant` is the FIRST occurrence.
 * - `gap`: the local time never happens (clocks jump forward at the
 *   start of DST) — there is no instant to return.
 * - `invalid`: malformed input, an impossible date (30 February),
 *   or a zone this browser does not know.
 */
export type WallClockResolution =
  | { kind: 'exact' | 'ambiguous'; instant: Date }
  | { kind: 'gap' | 'invalid'; instant: null };

function isLeapYearNum(y: number): boolean {
  return y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
}

/** UTC ms for a civil date/time, correct for years 1–9999. */
function civilToUtcMs(y: number, mo: number, d: number, hh: number, mm: number): number {
  const date = new Date(Date.UTC(2000, mo - 1, d, hh, mm));
  date.setUTCFullYear(y);
  return date.getTime();
}

/**
 * Resolve a wall-clock date/time (YYYY-MM-DD + HH:MM) in `zone`.
 * Depth-7: impossible dates used to roll over (2026-02-30 became
 * 2 March) and a DST-gap time silently became a different local
 * time (02:30 in New York on spring-forward day became 01:30).
 * Both are now reported honestly instead of guessed.
 */
export function resolveWallClock(dateStr: string, timeStr: string, zone: string): WallClockResolution {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  const timeMatch = /^(\d{2}):(\d{2})$/.exec(timeStr);
  if (!dateMatch || !timeMatch) return { kind: 'invalid', instant: null };
  const [, y, mo, d] = dateMatch.map(Number);
  const [, hh, mm] = timeMatch.map(Number);
  const daysInMonth = [31, isLeapYearNum(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
  if (y < 1 || y > 9999 || mo < 1 || mo > 12 || d < 1 || d > daysInMonth || hh > 23 || mm > 59) {
    return { kind: 'invalid', instant: null };
  }
  // Offset of `zone` at an instant, in minutes (Intl is the source).
  const offsetMinutesAt = (instantMs: number): number | null => {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: zone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).formatToParts(new Date(instantMs));
      const get = (type: string): number => Number(parts.find((p) => p.type === type)?.value ?? 0);
      let hour = get('hour');
      if (hour === 24) hour = 0;
      const asUTC = civilToUtcMs(get('year'), get('month'), get('day'), hour, get('minute'))
        + get('second') * 1000;
      return (asUTC - instantMs) / 60000;
    } catch {
      return null;
    }
  };
  const naiveUtc = civilToUtcMs(y, mo, d, hh, mm);
  // Candidate instants from the offsets seen a day either side of the
  // naive guess: a DST transition near the wall time shows up as two
  // different offsets, and each candidate is verified by reading the
  // local time back — only exact read-backs count.
  const offsets = new Set<number>();
  for (const probe of [naiveUtc - 86400000, naiveUtc, naiveUtc + 86400000]) {
    const off = offsetMinutesAt(probe);
    if (off === null) return { kind: 'invalid', instant: null };
    offsets.add(off);
  }
  const matches: number[] = [];
  for (const off of offsets) {
    const candidate = naiveUtc - off * 60000;
    if (offsetMinutesAt(candidate) === off && !matches.includes(candidate)) matches.push(candidate);
  }
  if (matches.length === 0) return { kind: 'gap', instant: null };
  matches.sort((a, b) => a - b);
  return { kind: matches.length > 1 ? 'ambiguous' : 'exact', instant: new Date(matches[0]) };
}

/**
 * Interpret a wall-clock date/time as being in `zone` and return the
 * corresponding instant, or null when the date/time is invalid or
 * falls in a DST gap. Ambiguous times return the first occurrence;
 * use resolveWallClock when the distinction must be shown.
 */
export function wallClockInZoneToDate(dateStr: string, timeStr: string, zone: string): Date | null {
  return resolveWallClock(dateStr, timeStr, zone).instant;
}

/** One row of a meeting-time plan: a zone and the local time there. */
export interface MeetingRow {
  zone: string;
  localTime: string;
  offsetLabel: string;
  workingHour: boolean;
}

/**
 * Plan a meeting: given an instant, list the local time in each
 * chosen zone with a working-hours flag. Pure: hand-check — 2026-11-27
 * 15:00 Dhaka (UTC+6) is 09:00 in London (UTC+0, winter) and 04:00
 * in New York (UTC-5, winter).
 */
export function planMeetingTime(instant: Date, zones: readonly string[]): MeetingRow[] {
  return zones.map((zone) => ({
    zone,
    localTime: formatInZone(instant, zone, 'en'),
    offsetLabel: utcOffsetLabel(instant, zone),
    workingHour: isWorkingHour(instant, zone),
  }));
}

export interface ZoneConversion {
  instant: Date;
  fromLocal: string;
  toLocal: string;
  /** UTC offset labels at that instant, e.g. "UTC+06:00" (DST-aware). */
  fromOffset: string;
  toOffset: string;
  /** True when the entered local time happens twice (DST ends). */
  ambiguous: boolean;
}

/**
 * Convert a wall-clock time from one zone to another. Returns null
 * for an invalid input or a DST-gap time that never occurs. Pure:
 * hand-check — 15:00 in Dhaka on 2026-11-27 is 09:00 the same day
 * in London (UTC+06:00 → UTC+00:00).
 */
export function convertBetweenZones(
  dateStr: string,
  timeStr: string,
  fromZone: string,
  toZone: string,
): ZoneConversion | null {
  const resolved = resolveWallClock(dateStr, timeStr, fromZone);
  if (!resolved.instant) return null;
  const { instant } = resolved;
  return {
    instant,
    fromLocal: formatInZone(instant, fromZone, 'en'),
    toLocal: formatInZone(instant, toZone, 'en'),
    fromOffset: utcOffsetLabel(instant, fromZone),
    toOffset: utcOffsetLabel(instant, toZone),
    ambiguous: resolved.kind === 'ambiguous',
  };
}
