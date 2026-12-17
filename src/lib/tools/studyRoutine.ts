/**
 * Study Routine Maker — pure logic.
 * Distributes each subject's weekly hours across the chosen study
 * days, starting at the chosen hour. Pure functions only.
 */

import { parseLocalizedNumber } from './banglaDigits';

export interface RoutineSubject {
  name: string;
  hoursPerWeek: number;
}

export interface RoutineSlot {
  day: string;
  subject: string;
  startHour: number;
  durationMin: number;
}

export const ROUTINE_DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export interface RoutineResult {
  slots: RoutineSlot[];
  totalHoursPerWeek: number;
  totalMinutesPerDay: number;
}

/**
 * Round-robin distribution: each subject gets one block per study day
 * until its weekly minutes are used up. Hand-check: 2 subjects x 3h,
 * 3 days, start 16:00 -> 6 slots, 60 min each, total 6h/week.
 */
export function buildRoutine(
  subjects: RoutineSubject[],
  daysInput: string[],
  startHour: number,
): RoutineResult {
  // Keep days in week order (Saturday first) and drop duplicates —
  // toggling a day off and back on used to append it at the end, so
  // the printed routine ran Friday before Saturday (depth-5).
  const days = ROUTINE_DAYS.filter((d) => daysInput.includes(d));
  if (daysInput.some((d) => !ROUTINE_DAYS.includes(d))) throw new Error('Unknown study day');
  // Merge same-name subjects: the per-name maps below would otherwise
  // overwrite each other and silently drop one subject's hours.
  const merged = new Map<string, number>();
  for (const s of subjects) {
    const name = s.name.trim();
    if (name !== '' && Number.isFinite(s.hoursPerWeek) && s.hoursPerWeek > 0 && s.hoursPerWeek <= 168) {
      merged.set(name, (merged.get(name) ?? 0) + s.hoursPerWeek);
    }
  }
  const clean = [...merged].map(([name, hoursPerWeek]) => ({ name, hoursPerWeek }));
  if (clean.length === 0) throw new Error('Add at least one subject with weekly hours');
  if (days.length === 0) throw new Error('Choose at least one study day');
  if (!Number.isFinite(startHour) || startHour < 0 || startHour > 23) {
    throw new Error('Start hour must be between 0 and 23');
  }
  const remaining = new Map(clean.map((s) => [s.name.trim(), Math.round(s.hoursPerWeek * 60)]));
  // One fixed block per subject per day, from the ORIGINAL weekly minutes.
  const perDay = new Map(
    clean.map((s) => [s.name.trim(), Math.max(30, Math.round((s.hoursPerWeek * 60) / days.length / 30) * 30)]),
  );
  const slots: RoutineSlot[] = [];
  let hour = startHour;
  for (const day of days) {
    hour = startHour;
    for (const s of clean) {
      const name = s.name.trim();
      const left = remaining.get(name) ?? 0;
      if (left <= 0) continue;
      const block = Math.min(left, perDay.get(name) ?? 30);
      slots.push({ day, subject: name, startHour: hour, durationMin: block });
      remaining.set(name, left - block);
      hour += block / 60;
    }
  }
  // Any leftover minutes (rounding) go on the first day as extra
  // blocks, starting when that day's last block ends. (Depth-5 fix:
  // this used `hour` left over from the LAST day's loop, so leftover
  // blocks on day one could start before/inside earlier blocks.)
  let firstDayEnd = startHour;
  for (const slot of slots) {
    if (slot.day === days[0]) firstDayEnd = Math.max(firstDayEnd, slot.startHour + slot.durationMin / 60);
  }
  for (const s of clean) {
    const name = s.name.trim();
    const left = remaining.get(name) ?? 0;
    if (left > 0) {
      slots.push({ day: days[0], subject: name, startHour: firstDayEnd, durationMin: left });
      remaining.set(name, 0);
      firstDayEnd += left / 60;
    }
  }
  // A day that runs past midnight is not a usable routine — say so
  // instead of printing times like 25:00.
  for (const slot of slots) {
    if (slot.startHour + slot.durationMin / 60 > 24) {
      throw new Error('Routine runs past midnight — reduce hours, add days, or start earlier');
    }
  }
  // Present slots grouped by day in week order, then by start time.
  slots.sort((a, b) => days.indexOf(a.day) - days.indexOf(b.day) || a.startHour - b.startHour);
  const totalHoursPerWeek = Math.round(clean.reduce((s, x) => s + x.hoursPerWeek, 0) * 100) / 100;
  const totalMinutesPerDay = Math.round((totalHoursPerWeek * 60) / days.length);
  return { slots, totalHoursPerWeek, totalMinutesPerDay };
}

/** "16:00" from an hour number (supports halves, e.g. 16.5 -> 16:30). */
export function formatRoutineHour(hour: number): string {
  const totalMinutes = Math.max(0, Math.round(hour * 60));
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Parse the textarea form: one "subject, hours" per line.
 * Depth-5: Bangla digits in the hours (বাংলা, ৫) now parse, the
 * split is on the LAST comma so a subject name may contain a comma,
 * and lines that cannot be read are reported back instead of being
 * silently dropped (a dropped subject looked like a shorter week).
 */
export function parseRoutineSubjects(text: string): { subjects: RoutineSubject[]; invalidLines: string[] } {
  const subjects: RoutineSubject[] = [];
  const invalidLines: string[] = [];
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (line === '') continue;
    const cut = line.lastIndexOf(',');
    const name = cut === -1 ? '' : line.slice(0, cut).trim();
    const hoursText = cut === -1 ? '' : line.slice(cut + 1).trim();
    const hours = parseLocalizedNumber(hoursText);
    if (name === '' || hours === null || hours <= 0 || hours > 168) {
      invalidLines.push(line);
    } else {
      subjects.push({ name, hoursPerWeek: hours });
    }
  }
  return { subjects, invalidLines };
}
