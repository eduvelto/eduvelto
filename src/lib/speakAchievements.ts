// Eduvelto Speak — achievements / badges (Phase B, 1 Dec 2026).
//
// Nine badges, each a pure predicate over the learner's SpeakState.
// Evaluation is a pure function (no storage, no dates) so it is
// unit-testable; speakProgress calls it after every XP award and
// stores the unlocked ids in the state. No fake users, no fake
// leaderboard — badges are personal milestones only.

import type { SpeakState } from './speakProgress';

export interface SpeakAchievement {
  id: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
}

export const SPEAK_ACHIEVEMENTS: SpeakAchievement[] = [
  {
    id: 'first-steps',
    titleBn: 'প্রথম পাঠ',
    titleEn: 'First Lesson',
    descBn: 'প্রথম পাঠটি শেষ করেছো',
    descEn: 'You finished your first lesson',
  },
  {
    id: 'perfect-lesson',
    titleBn: 'নিখুঁত পাঠ',
    titleEn: 'Perfect Lesson',
    descBn: 'একটি পাঠে একটিও ভুল হয়নি',
    descEn: 'A lesson with zero mistakes',
  },
  {
    id: 'xp-100',
    titleBn: '১০০ XP',
    titleEn: '100 XP',
    descBn: 'মোট ১০০ XP অর্জন করেছো',
    descEn: 'You earned 100 XP in total',
  },
  {
    id: 'streak-7',
    titleBn: '৭ দিনের ধারা',
    titleEn: '7-Day Streak',
    descBn: 'টানা ৭ দিন শিখেছো',
    descEn: 'You learned 7 days in a row',
  },
  {
    id: 'placement-pass',
    titleBn: 'প্লেসমেন্ট পাস',
    titleEn: 'Placement Pass',
    descBn: 'প্লেসমেন্ট পরীক্ষায় পাস করেছো',
    descEn: 'You passed the placement test',
  },
  {
    id: 'fixer-10',
    titleBn: 'ভুল শুধরানো',
    titleEn: 'Mistake Fixer',
    descBn: 'ভুলের অনুশীলনে ১০টি ভুল শুধরেছো',
    descEn: 'You fixed 10 mistakes in review',
  },
  {
    id: 'daily-3',
    titleBn: '৩ দিনের চ্যালেঞ্জ',
    titleEn: '3-Day Challenge',
    descBn: '৩টি দৈনিক চ্যালেঞ্জ শেষ করেছো',
    descEn: 'You finished 3 daily challenges',
  },
  {
    id: 'roleplayer',
    titleBn: 'কথোপকথন',
    titleEn: 'Roleplayer',
    descBn: 'একটি রোলপ্লে শেষ করেছো',
    descEn: 'You finished a roleplay',
  },
  {
    id: 'gamer',
    titleBn: 'খেলোয়াড়',
    titleEn: 'Gamer',
    descBn: 'একটি খেলা শেষ করেছো',
    descEn: 'You finished a game',
  },
];

type AchievementCheck = (state: SpeakState) => boolean;

const CHECKS: Record<string, AchievementCheck> = {
  'first-steps': (s) => s.completedLessons.length >= 1,
  'perfect-lesson': (s) => s.perfectLessons >= 1,
  'xp-100': (s) => s.xp >= 100,
  'streak-7': (s) => s.streak >= 7,
  'placement-pass': (s) => s.placementPassed,
  'fixer-10': (s) => s.reviewFixed >= 10,
  'daily-3': (s) => s.dailyDone >= 3,
  roleplayer: (s) => s.roleplaysCompleted >= 1,
  gamer: (s) => s.gamesCompleted >= 1,
};

/** All achievement ids the given state has earned (in catalog order). */
export function evaluateAchievements(state: SpeakState): string[] {
  return SPEAK_ACHIEVEMENTS.filter((a) => CHECKS[a.id]?.(state)).map((a) => a.id);
}

/** Ids earned by `next` that `prev` had not earned yet. */
export function newlyUnlockedAchievements(prevUnlocked: string[], next: SpeakState): string[] {
  const prev = new Set(prevUnlocked);
  return evaluateAchievements(next).filter((id) => !prev.has(id));
}
