// Eduvelto — Application Deadline Tracker
// (slug: application-deadline-tracker).
//
// Job circulars, admission forms and scholarship applications all
// close on a fixed date, and missing one by a day ends the chance.
// This tracker keeps several deadlines together, sorts them by
// urgency and says plainly how many days are left for each. The
// list itself is kept in the visitor's own browser by the UI;
// this module is the pure date logic. Dates are calendar dates
// (YYYY-MM-DD) compared at day level, so time zones never shift
// a deadline by a day.

export interface DeadlineEntry {
  title: string;
  /** Calendar date, YYYY-MM-DD. */
  date: string;
}

export type DeadlineStatus = 'overdue' | 'today' | 'soon' | 'open';

export interface DeadlineResult extends DeadlineEntry {
  /** Whole days from today until the deadline; negative = passed. */
  daysLeft: number;
  status: DeadlineStatus;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function parseDate(value: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) throw new Error(`invalid date: ${value}`);
  const [, y, m, d] = match;
  const time = Date.UTC(Number(y), Number(m) - 1, Number(d));
  const check = new Date(time);
  if (
    check.getUTCFullYear() !== Number(y) ||
    check.getUTCMonth() !== Number(m) - 1 ||
    check.getUTCDate() !== Number(d)
  ) {
    throw new Error(`invalid date: ${value}`);
  }
  return time;
}

/** Local calendar date of `now` as YYYY-MM-DD. */
export function todayString(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function evaluateDeadlines(
  entries: DeadlineEntry[],
  today: string,
): DeadlineResult[] {
  if (!Array.isArray(entries)) throw new Error('entries must be a list');
  if (entries.length > 200) throw new Error('too many deadlines');
  const todayTime = parseDate(today);

  const results = entries.map((entry) => {
    if (!entry.title.trim()) throw new Error('title required');
    const daysLeft = Math.round((parseDate(entry.date) - todayTime) / DAY_MS);
    const status: DeadlineStatus =
      daysLeft < 0 ? 'overdue' : daysLeft === 0 ? 'today' : daysLeft <= 7 ? 'soon' : 'open';
    return { title: entry.title, date: entry.date, daysLeft, status };
  });

  // Soonest first; overdue entries sink to the end, most recent first.
  return results.sort((a, b) => {
    const aOver = a.daysLeft < 0;
    const bOver = b.daysLeft < 0;
    if (aOver !== bOver) return aOver ? 1 : -1;
    return aOver ? b.daysLeft - a.daysLeft : a.daysLeft - b.daysLeft;
  });
}
