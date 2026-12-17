// Eduvelto — slim Dhaka date helpers (PageSpeed batch 3, 17 Dec 2026).
//
// These four pure helpers used to live in jobDashboard.ts /
// jobCirculars.ts, so opportunities.ts importing them dragged the
// whole job chain (jobDashboard → jobAnalysis/jobEngine/jobContent
// → jobExams, ~95 KB of chunks) into the homepage's deferred
// opportunities load. They now live here with zero imports;
// jobDashboard/jobCirculars re-export them so existing callers and
// tests keep working unchanged.

/** A calendar day in Asia/Dhaka as YYYY-MM-DD. */
export function dhakaDayKey(millis: number): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(millis));
  const get = (type: string): string => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** End of a Dhaka calendar day, as millis (23:59:59.999
 * Asia/Dhaka). A date-only deadline closes at the END of its
 * day — the notice gave a date, not a time, so the whole day
 * counts as open. */
export function endOfDhakaDayMillis(millis: number): number {
  const key = dhakaDayKey(millis);
  // 23:59:59.999 Dhaka = 17:59:59.999 UTC (UTC+6, no DST).
  return Date.parse(`${key}T23:59:59.999+06:00`);
}

/** Latin digits → Bangla digits (Bangla UI always uses Bangla
 * numerals — the language rule). */
export function toBanglaDigits(n: number): string {
  return String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

/** Format a millis timestamp as a Bangla/English date in
 * Asia/Dhaka, always WITH the year. Time is included only
 * for 'datetime' deadlines. */
export function formatDhakaDate(millis: number, lang: string, includeTime: boolean): string {
  const locale = lang === 'bn' ? 'bn-BD' : 'en-GB';
  const date = new Intl.DateTimeFormat(locale, {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(millis));
  if (!includeTime) return date;
  const time = new Intl.DateTimeFormat(locale, {
    timeZone: 'Asia/Dhaka',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(millis));
  return `${date}, ${time}`;
}
