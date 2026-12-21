// Eduvelto Speak — daily practice reminder (pure logic, 20 Dec 2026).
//
// Honest scope: this is an OPT-IN, on-device reminder. It fires only
// while Eduvelto is open in the browser/app (hub check on mount +
// every minute) and uses the Notification API only after the learner
// grants permission. True background push needs a push server +
// subscription storage, which is NOT built here and is not claimed.
// No fake users, no league/leaderboard — the reminder is personal.

export const SPEAK_REMINDER_DEFAULT_TIME = '19:00';

/** Validate an "HH:MM" 24-hour reminder time; null when invalid. */
export function parseReminderTime(raw: string): { hour: number; minute: number } | null {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(raw.trim());
  if (!m) return null;
  return { hour: Number(m[1]), minute: Number(m[2]) };
}

export function isValidReminderTime(raw: string): boolean {
  return parseReminderTime(raw) !== null;
}

export interface ReminderInput {
  enabled: boolean;
  /** "HH:MM" local time. */
  reminderTime: string;
  /** YYYY-MM-DD the reminder last fired ('' = never). */
  lastRemindedDate: string;
  /** YYYY-MM-DD of the last completed activity ('' = none). */
  lastActiveDate: string;
  /** XP earned today (already reset by caller when the date changed). */
  todayXp: number;
  dailyGoalXp: number;
  streak: number;
  now: Date;
  /** YYYY-MM-DD for `now` (local), supplied by caller for testability. */
  todayStr: string;
}

/**
 * Should the reminder fire right now? Only when: enabled, valid time,
 * the chosen time has been reached today, it has not fired today,
 * and today's goal is not already met. A learner who already met the
 * goal is never nagged.
 */
export function shouldRemind(input: ReminderInput): boolean {
  if (!input.enabled) return false;
  const parsed = parseReminderTime(input.reminderTime);
  if (!parsed) return false;
  if (input.lastRemindedDate === input.todayStr) return false;
  if (input.todayXp >= input.dailyGoalXp && input.dailyGoalXp > 0) return false;
  const dueMinutes = parsed.hour * 60 + parsed.minute;
  const nowMinutes = input.now.getHours() * 60 + input.now.getMinutes();
  return nowMinutes >= dueMinutes;
}

/** Minutes until today's reminder, or until tomorrow's if it passed. */
export function minutesUntilReminder(reminderTime: string, now: Date): number | null {
  const parsed = parseReminderTime(reminderTime);
  if (!parsed) return null;
  const due = parsed.hour * 60 + parsed.minute;
  const current = now.getHours() * 60 + now.getMinutes();
  return due > current ? due - current : due - current + 24 * 60;
}

export function reminderMessage(input: Pick<ReminderInput, 'streak' | 'todayXp' | 'dailyGoalXp'>): { bn: string; en: string } {
  const left = Math.max(0, input.dailyGoalXp - input.todayXp);
  if (input.streak > 0) {
    return {
      bn: `মিঠু ডাকছে! আজ আর ${left} XP হলেই লক্ষ্য পূরণ, ${input.streak} দিনের ধারাটাও বাঁচবে।`,
      en: `Mithu is calling! ${left} more XP today reaches your goal and keeps your ${input.streak}-day streak alive.`,
    };
  }
  return {
    bn: `মিঠু ডাকছে! আজ ${left} XP-এর ছোট্ট পাঠ দিয়ে শুরু করুন।`,
    en: `Mithu is calling! Start today with a tiny ${left} XP lesson.`,
  };
}
