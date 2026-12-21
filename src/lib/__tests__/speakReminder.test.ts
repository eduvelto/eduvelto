import { describe, expect, it } from 'vitest';
import { isValidReminderTime, minutesUntilReminder, reminderMessage, shouldRemind } from '../speakReminder';
import { EMPTY_SPEAK_STATE, loadSpeakState, setReminder, type SpeakStorage } from '../speakProgress';

const base = {
  enabled: true, reminderTime: '19:00', lastRemindedDate: '', lastActiveDate: '2026-12-19',
  todayXp: 0, dailyGoalXp: 20, streak: 3,
  now: new Date(2026, 11, 20, 19, 5), todayStr: '2026-12-20',
};

describe('speakReminder', () => {
  it('validates HH:MM times', () => {
    expect(isValidReminderTime('19:00')).toBe(true);
    expect(isValidReminderTime('7:05')).toBe(true);
    expect(isValidReminderTime('24:00')).toBe(false);
    expect(isValidReminderTime('19:60')).toBe(false);
    expect(isValidReminderTime('evening')).toBe(false);
  });

  it('fires only when due, enabled, not fired today, goal unmet', () => {
    expect(shouldRemind(base)).toBe(true);
    expect(shouldRemind({ ...base, enabled: false })).toBe(false);
    expect(shouldRemind({ ...base, now: new Date(2026, 11, 20, 18, 59) })).toBe(false);
    expect(shouldRemind({ ...base, lastRemindedDate: '2026-12-20' })).toBe(false);
    expect(shouldRemind({ ...base, todayXp: 20 })).toBe(false);
    expect(shouldRemind({ ...base, reminderTime: 'bad' })).toBe(false);
  });

  it('computes minutes until reminder and honest messages', () => {
    expect(minutesUntilReminder('19:00', new Date(2026, 11, 20, 18, 30))).toBe(30);
    expect(minutesUntilReminder('19:00', new Date(2026, 11, 20, 20, 0))).toBe(23 * 60);
    expect(minutesUntilReminder('bad', new Date())).toBeNull();
    expect(reminderMessage({ streak: 3, todayXp: 5, dailyGoalXp: 20 }).en).toContain('15 more XP');
    expect(reminderMessage({ streak: 0, todayXp: 0, dailyGoalXp: 10 }).bn).toContain('মিঠু');
  });

  it('persists preference and old stored states still load with defaults', () => {
    const store = new Map<string, string>();
    const storage: SpeakStorage = {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => { store.set(k, v); },
      removeItem: (k) => { store.delete(k); },
    };
    const next = setReminder({ ...EMPTY_SPEAK_STATE }, { enabled: true, time: '07:30' }, storage);
    expect(next.reminderEnabled).toBe(true);
    expect(loadSpeakState(storage).reminderTime).toBe('07:30');
    expect(setReminder(next, { time: '25:99' }, storage).reminderTime).toBe('07:30');
    // Pre-reminder stored state (no reminder fields) loads with defaults.
    store.set('eduvelto-speak-v1', JSON.stringify({
      xp: 10, gems: 1, streak: 1, lastActiveDate: '2026-12-19', freezes: 0,
      completedLessons: [], placementPassed: false,
    }));
    const old = loadSpeakState(storage);
    expect(old.reminderEnabled).toBe(false);
    expect(old.reminderTime).toBe('19:00');
  });
});
