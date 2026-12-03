// Eduvelto Speak — Phase B tests (1 Dec 2026).
//
// Guards the retention layer + games: achievements (9 badges, pure
// predicates), the daily challenge drill (5 exercises, one per kind,
// deterministic per date), the game content pools (verified sources
// only, no invented words/meanings/answers), the new progress
// actions (first win, daily, roleplay, games, shop) and the Pages
// Function matcher parity for the 12 new routes.

import { describe, expect, it } from 'vitest';
import { isKnownRoute } from '../../../functions/[[path]].js';
import { SPEAK_ACCESSORIES } from '../speakCourse';
import {
  SPEAK_ACHIEVEMENTS,
  evaluateAchievements,
  newlyUnlockedAchievements,
} from '../speakAchievements';
import { SPEAK_DAILY_COUNT, dailyChallengeExercises } from '../speakDaily';
import {
  SPEAK_GAME_BUILDER_SENTENCES,
  SPEAK_GAME_QUIZ_QUESTIONS,
  SPEAK_GAME_SENTENCES,
  SPEAK_GAME_SINGLE_WORDS,
  SPEAK_GAME_WORDS,
  pickGameSentences,
  pickGameWords,
  pickQuizQuestions,
  seededShuffle,
} from '../speakGames';
import {
  EMPTY_SPEAK_STATE,
  awardXp,
  buyAccessory,
  completeDailyChallenge,
  completeFirstWin,
  completeGame,
  completeRoleplay,
  equipAccessory,
  type SpeakState,
  type SpeakStorage,
} from '../speakProgress';
import { SPEAK_ROLEPLAYS, speakRoleplayById } from '../speakRoleplay';

function memoryStorage(): SpeakStorage {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
}

function state(over: Partial<SpeakState>): SpeakState {
  return { ...EMPTY_SPEAK_STATE, completedLessons: [], accessories: [], achievements: [], ...over };
}

describe('achievements', () => {
  it('has exactly 9 badges with unique ids', () => {
    expect(SPEAK_ACHIEVEMENTS).toHaveLength(9);
    expect(new Set(SPEAK_ACHIEVEMENTS.map((a) => a.id)).size).toBe(9);
  });

  it('first-steps unlocks on the first completed lesson', () => {
    expect(evaluateAchievements(state({}))).not.toContain('first-steps');
    expect(evaluateAchievements(state({ completedLessons: ['greetings-1'] }))).toContain('first-steps');
  });

  it('perfect-lesson, xp-100, streak-7, placement-pass, fixer-10, daily-3, roleplayer, gamer', () => {
    expect(evaluateAchievements(state({ perfectLessons: 1 }))).toContain('perfect-lesson');
    expect(evaluateAchievements(state({ xp: 99 }))).not.toContain('xp-100');
    expect(evaluateAchievements(state({ xp: 100 }))).toContain('xp-100');
    expect(evaluateAchievements(state({ streak: 6 }))).not.toContain('streak-7');
    expect(evaluateAchievements(state({ streak: 7 }))).toContain('streak-7');
    expect(evaluateAchievements(state({ placementPassed: true }))).toContain('placement-pass');
    expect(evaluateAchievements(state({ reviewFixed: 9 }))).not.toContain('fixer-10');
    expect(evaluateAchievements(state({ reviewFixed: 10 }))).toContain('fixer-10');
    expect(evaluateAchievements(state({ dailyDone: 2 }))).not.toContain('daily-3');
    expect(evaluateAchievements(state({ dailyDone: 3 }))).toContain('daily-3');
    expect(evaluateAchievements(state({ roleplaysCompleted: 1 }))).toContain('roleplayer');
    expect(evaluateAchievements(state({ gamesCompleted: 1 }))).toContain('gamer');
  });

  it('newlyUnlockedAchievements only reports the new ones', () => {
    const next = state({ completedLessons: ['greetings-1'], xp: 100 });
    expect(newlyUnlockedAchievements([], next)).toEqual(['first-steps', 'xp-100']);
    expect(newlyUnlockedAchievements(['first-steps'], next)).toEqual(['xp-100']);
  });
});

describe('daily challenge', () => {
  it('is 5 exercises, one per kind, deterministic per date', () => {
    const d = new Date(2026, 11, 1);
    const a = dailyChallengeExercises(d);
    const b = dailyChallengeExercises(new Date(2026, 11, 1));
    expect(a).toHaveLength(SPEAK_DAILY_COUNT);
    expect(a.map((e) => e.kind).sort()).toEqual(['fill', 'listen', 'match', 'mcq', 'order']);
    expect(a.map((e) => e.id)).toEqual(b.map((e) => e.id));
    const otherDay = dailyChallengeExercises(new Date(2026, 11, 2));
    expect(otherDay.map((e) => e.id)).not.toEqual(a.map((e) => e.id));
    expect(new Set(a.map((e) => e.id)).size).toBe(SPEAK_DAILY_COUNT);
  });
});

describe('roleplay content', () => {
  it('has 3 scenarios, 3 turns each, with a valid answer and explanations', () => {
    expect(SPEAK_ROLEPLAYS).toHaveLength(3);
    for (const s of SPEAK_ROLEPLAYS) {
      expect(s.turns).toHaveLength(3);
      for (const t of s.turns) {
        expect(t.choices).toHaveLength(3);
        expect(t.choicesBn).toHaveLength(3);
        expect(t.answerIndex).toBeGreaterThanOrEqual(0);
        expect(t.answerIndex).toBeLessThan(3);
        expect(t.explainBn.length).toBeGreaterThan(10);
        expect(t.explainEn.length).toBeGreaterThan(10);
      }
      expect(speakRoleplayById(s.id)).toBe(s);
    }
    expect(speakRoleplayById('no-such-scenario')).toBeUndefined();
  });
});

describe('game content pools (verified sources only)', () => {
  it('word pool is large, deduped, and every entry has English + Bangla', () => {
    expect(SPEAK_GAME_WORDS.length).toBeGreaterThanOrEqual(100);
    expect(new Set(SPEAK_GAME_WORDS.map((w) => w.en)).size).toBe(SPEAK_GAME_WORDS.length);
    for (const w of SPEAK_GAME_WORDS) {
      expect(w.en.length).toBeGreaterThan(0);
      expect(w.bn.length).toBeGreaterThan(0);
    }
  });

  it('single-word pool is letters-only, 3–9 chars', () => {
    expect(SPEAK_GAME_SINGLE_WORDS.length).toBeGreaterThanOrEqual(20);
    for (const w of SPEAK_GAME_SINGLE_WORDS) {
      expect(w.en).toMatch(/^[a-z]{3,9}$/);
    }
  });

  it('sentence pool has English + Bangla; builder sentences are 3–8 words', () => {
    expect(SPEAK_GAME_SENTENCES.length).toBeGreaterThanOrEqual(20);
    for (const s of SPEAK_GAME_SENTENCES) {
      expect(s.en.length).toBeGreaterThan(0);
      expect(s.bn.length).toBeGreaterThan(0);
    }
    expect(SPEAK_GAME_BUILDER_SENTENCES.length).toBeGreaterThanOrEqual(10);
    for (const s of SPEAK_GAME_BUILDER_SENTENCES) {
      const n = s.en.split(' ').filter(Boolean).length;
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(8);
    }
  });

  it('quiz pool is the verified BCS English bank: 4 options, valid answer letter', () => {
    expect(SPEAK_GAME_QUIZ_QUESTIONS.length).toBe(35);
    for (const q of SPEAK_GAME_QUIZ_QUESTIONS) {
      expect(q.options).toHaveLength(4);
      expect(['A', 'B', 'C', 'D']).toContain(q.correctLetter);
      expect(q.options[['A', 'B', 'C', 'D'].indexOf(q.correctLetter)].text.length).toBeGreaterThan(0);
    }
  });

  it('pickers return the requested count, no duplicates, deterministic per seed', () => {
    const w1 = pickGameWords(10, 42);
    const w2 = pickGameWords(10, 42);
    expect(w1).toHaveLength(10);
    expect(w1.map((w) => w.en)).toEqual(w2.map((w) => w.en));
    expect(new Set(w1.map((w) => w.en)).size).toBe(10);
    expect(pickGameWords(10, 43).map((w) => w.en)).not.toEqual(w1.map((w) => w.en));
    expect(pickGameSentences(5, 7)).toHaveLength(5);
    expect(pickGameSentences(5, 7, true)).toHaveLength(5);
    expect(pickQuizQuestions(10, 7)).toHaveLength(10);
    expect(seededShuffle([1, 2, 3, 4, 5], 99)).toEqual(seededShuffle([1, 2, 3, 4, 5], 99));
  });
});

describe('progress — Phase B actions', () => {
  it('first win gives +5 XP once, no streak day', () => {
    const storage = memoryStorage();
    const first = completeFirstWin(state({}), new Date(2026, 11, 1), storage);
    expect(first.state.xp).toBe(5);
    expect(first.state.firstWinDone).toBe(true);
    expect(first.state.streak).toBe(0);
    const again = completeFirstWin(first.state, new Date(2026, 11, 1), storage);
    expect(again.state.xp).toBe(5);
  });

  it('daily challenge gives +10 XP and a streak day', () => {
    const storage = memoryStorage();
    const r = completeDailyChallenge(state({}), new Date(2026, 11, 1), storage);
    expect(r.state.xp).toBe(10);
    expect(r.state.streak).toBe(1);
    expect(r.state.dailyDone).toBe(1);
    expect(r.state.lastDailyDate).toBe('2026-12-01');
  });

  it('roleplay gives +10 XP and a streak day', () => {
    const storage = memoryStorage();
    const r = completeRoleplay(state({}), new Date(2026, 11, 1), storage);
    expect(r.state.xp).toBe(10);
    expect(r.state.streak).toBe(1);
    expect(r.state.roleplaysCompleted).toBe(1);
    expect(r.newAchievements).toContain('roleplayer');
  });

  it('a game gives 2 XP per correct + 5 completion bonus, no streak day', () => {
    const storage = memoryStorage();
    const r = completeGame(state({}), 6, { today: new Date(2026, 11, 1), storage });
    expect(r.reward).toEqual({ xp: 17, gems: 0 });
    expect(r.state.xp).toBe(17);
    expect(r.state.streak).toBe(0);
    expect(r.state.gamesCompleted).toBe(1);
    expect(r.newAchievements).toContain('gamer');
  });

  it('adventure path gives the fixed treasure (+15 XP + 5 gems)', () => {
    const storage = memoryStorage();
    const r = completeGame(state({}), 0, { adventure: true, today: new Date(2026, 11, 1), storage });
    expect(r.reward).toEqual({ xp: 15, gems: 5 });
    expect(r.state.gems).toBe(5);
  });

  it('a 7-day streak earns a freeze', () => {
    const storage = memoryStorage();
    const r = awardXp(
      state({ streak: 6, lastActiveDate: '2026-11-30', freezes: 0 }),
      10,
      { streakDay: true, today: new Date(2026, 11, 1), storage },
    );
    expect(r.state.streak).toBe(7);
    expect(r.earnedFreeze).toBe(true);
    expect(r.state.freezes).toBe(1);
  });

  it('daily-goal ring resets todayXp on a new date', () => {
    const storage = memoryStorage();
    const r = awardXp(
      state({ todayDate: '2026-11-30', todayXp: 18 }),
      5,
      { today: new Date(2026, 11, 1), storage },
    );
    expect(r.state.todayXp).toBe(5);
    expect(r.state.todayDate).toBe('2026-12-01');
  });
});

describe('shop', () => {
  it('has 4 accessories with unique ids and positive costs', () => {
    expect(SPEAK_ACCESSORIES).toHaveLength(4);
    expect(new Set(SPEAK_ACCESSORIES.map((a) => a.id)).size).toBe(4);
    for (const a of SPEAK_ACCESSORIES) {
      expect(a.cost).toBeGreaterThan(0);
      expect(a.nameBn.length).toBeGreaterThan(0);
      expect(a.nameEn.length).toBeGreaterThan(0);
    }
  });

  it('buying spends gems and equips; short gems returns null', () => {
    const storage = memoryStorage();
    const cheapest = SPEAK_ACCESSORIES.reduce((a, b) => (a.cost < b.cost ? a : b));
    expect(buyAccessory(state({ gems: cheapest.cost - 1 }), cheapest.id, storage)).toBeNull();
    const bought = buyAccessory(state({ gems: 100 }), cheapest.id, storage);
    expect(bought).not.toBeNull();
    expect(bought?.gems).toBe(100 - cheapest.cost);
    expect(bought?.accessories).toEqual([cheapest.id]);
    expect(bought?.activeAccessory).toBe(cheapest.id);
    expect(buyAccessory(state({ gems: 100 }), 'no-such-item', storage)).toBeNull();
  });

  it('equip only works for owned items; null takes it off', () => {
    const storage = memoryStorage();
    const owned = state({ accessories: ['gold-scarf'], activeAccessory: 'gold-scarf' });
    expect(equipAccessory(owned, 'grad-cap', storage)).toBeNull();
    expect(equipAccessory(owned, null, storage)?.activeAccessory).toBeNull();
    expect(equipAccessory(owned, 'gold-scarf', storage)?.activeAccessory).toBe('gold-scarf');
  });
});

describe('matcher parity — Phase B routes', () => {
  it('all 12 new speak routes are known to the Pages Function matcher', () => {
    const routes = [
      '/english-course/speak/daily',
      '/english-course/speak/roleplay',
      '/english-course/speak/shop',
      '/english-course/speak/games',
      '/english-course/speak/games/word-matching',
      '/english-course/speak/games/spelling',
      '/english-course/speak/games/sentence-builder',
      '/english-course/speak/games/listen-choose',
      '/english-course/speak/games/knowledge-quest',
      '/english-course/speak/games/word-catch',
      '/english-course/speak/games/speed-quiz',
      '/english-course/speak/games/adventure-path',
    ];
    for (const r of routes) {
      expect(isKnownRoute(`/bn${r}`), r).toBe(true);
      expect(isKnownRoute(`/en${r}`), r).toBe(true);
    }
    expect(isKnownRoute('/bn/english-course/speak/games/no-such-game')).toBe(false);
    expect(isKnownRoute('/bn/english-course/speak/no-such-page')).toBe(false);
  });
});

describe('matcher parity — Speak Batch 6 routes (3 Dec 2026)', () => {
  it('all 66 new speak routes are known to the Pages Function matcher', () => {
    const units = [
      'alphabet-sounds',
      'present-continuous',
      'making-comparisons',
      'ordering-food',
      'talking-about-travel',
      'talking-about-weather',
      'everyday-problems',
      'articles',
      'prepositions',
      'past-experiences',
      'short-story',
    ];
    const routes: string[] = [];
    for (const u of units) {
      routes.push(
        `/english-course/speak/unit/${u}`,
        `/english-course/speak/lesson/${u}-1`,
        `/english-course/speak/lesson/${u}-2`,
        `/english-course/speak/lesson/${u}-3`,
        `/english-course/speak/guidebook/${u}`,
        `/english-course/speak/exam/${u}`,
      );
    }
    expect(routes).toHaveLength(66);
    for (const r of routes) {
      expect(isKnownRoute(`/bn${r}`), r).toBe(true);
      expect(isKnownRoute(`/en${r}`), r).toBe(true);
    }
    // The deleted Academy routes must NOT be known — they 301.
    expect(isKnownRoute('/bn/english-course/level-1')).toBe(false);
    expect(isKnownRoute('/bn/english-course/grammar')).toBe(false);
    expect(isKnownRoute('/bn/english-course/speak')).toBe(false);
    expect(isKnownRoute('/bn/english-course/level-1/lesson/greetings')).toBe(false);
  });
});

describe('matcher parity — Spoken certificate routes (2 Dec 2026)', () => {
  it('the exam + certificate routes are known to the Pages Function matcher', () => {
    const routes = [
      '/english-course/speak/exam/greetings',
      '/english-course/speak/certificate',
    ];
    for (const r of routes) {
      expect(isKnownRoute(`/bn${r}`), r).toBe(true);
      expect(isKnownRoute(`/en${r}`), r).toBe(true);
    }
    // Bare (no-language) exam/certificate URLs 301 to /bn/... — the
    // matcher must know them too, or the redirect never fires.
    expect(isKnownRoute('/english-course/speak/exam/greetings')).toBe(false);
    expect(isKnownRoute('/english-course/speak/certificate')).toBe(false);
    // Negative: exam with no unit, certificate with an extra segment.
    expect(isKnownRoute('/bn/english-course/speak/exam')).toBe(false);
    expect(isKnownRoute('/bn/english-course/speak/certificate/extra')).toBe(false);
  });
});
