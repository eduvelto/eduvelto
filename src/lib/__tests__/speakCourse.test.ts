// Eduvelto Speak — course data tests (1 Dec 2026).
//
// Guards the pilot content: every lesson has 10 exercises, every
// exercise is well-formed (options non-empty, answer in range,
// matching pairs consistent, order tiles match their answer),
// every MockQuestion derived for review has a real correct
// letter and no duplicate options, and the placement test has
// exactly 5 questions with a pass mark of 4.

import { describe, expect, it } from 'vitest';
import {
  SPEAK_LEVELS,
  SPEAK_PLACEMENT_PASS_MARK,
  SPEAK_PLACEMENT_QUESTIONS,
  SPEAK_UNITS,
  allSpeakLessons,
  exerciseToMockQuestion,
  joinTiles,
  normaliseSpoken,
  speakCurrentLessonId,
  speakLessonById,
  speakLessonBySlug,
  speakLessonLocked,
  speakUnitBySlug,
} from '../speakCourse';

describe('speak course data', () => {
  it('has twenty-five units with three lessons each (Batch 6: 11 new units, 3 Dec 2026)', () => {
    expect(SPEAK_UNITS).toHaveLength(25);
    expect(SPEAK_UNITS.map((u) => u.slug)).toEqual([
      'alphabet-sounds',
      'greetings',
      'introducing-yourself',
      'numbers-time-days',
      'my-family-my-home',
      'daily-routine',
      'simple-present',
      'simple-past',
      'asking-questions',
      'shopping-market',
      'directions-places',
      'picture-description-basics',
      'plans-and-future',
      'polite-requests-opinions',
      'small-talk-conversations',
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
    ]);
    const levels = new Map(SPEAK_UNITS.map((u) => [u.slug, u.level]));
    expect(levels.get('alphabet-sounds')).toBe('beginner');
    expect(levels.get('greetings')).toBe('beginner');
    expect(levels.get('introducing-yourself')).toBe('beginner');
    expect(levels.get('numbers-time-days')).toBe('elementary');
    expect(levels.get('my-family-my-home')).toBe('elementary');
    expect(levels.get('daily-routine')).toBe('elementary');
    expect(levels.get('simple-present')).toBe('elementary');
    expect(levels.get('simple-past')).toBe('elementary');
    expect(levels.get('asking-questions')).toBe('elementary');
    expect(levels.get('present-continuous')).toBe('elementary');
    expect(levels.get('making-comparisons')).toBe('elementary');
    expect(levels.get('shopping-market')).toBe('intermediate');
    expect(levels.get('directions-places')).toBe('intermediate');
    expect(levels.get('ordering-food')).toBe('intermediate');
    expect(levels.get('talking-about-travel')).toBe('intermediate');
    expect(levels.get('talking-about-weather')).toBe('intermediate');
    expect(levels.get('everyday-problems')).toBe('intermediate');
    expect(levels.get('articles')).toBe('elementary');
    expect(levels.get('prepositions')).toBe('elementary');
    expect(levels.get('picture-description-basics')).toBe('advanced');
    expect(levels.get('plans-and-future')).toBe('advanced');
    expect(levels.get('polite-requests-opinions')).toBe('advanced');
    expect(levels.get('small-talk-conversations')).toBe('advanced');
    expect(levels.get('past-experiences')).toBe('advanced');
    expect(levels.get('short-story')).toBe('advanced');
    // Unit orders are 1–25, unique, alphabet first. The authored
    // array order is NOT the path order (23 Dec 2026 pathway fix):
    // `order` sequences the units beginner -> advanced with each
    // level contiguous, and allSpeakLessons() follows `order`.
    expect([...SPEAK_UNITS.map((u) => u.order)].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 25 }, (_, i) => i + 1),
    );
    expect(SPEAK_UNITS.map((u) => u.order)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 9, 10, 14, 15, 20, 21, 22, 23, 8, 13, 16, 17, 18, 19, 11, 12, 24, 25,
    ]);
    const pathLevels = [...SPEAK_UNITS]
      .sort((a, b) => a.order - b.order)
      .map((u) => u.level);
    expect(pathLevels).toEqual([
      ...Array(3).fill('beginner'),
      ...Array(10).fill('elementary'),
      ...Array(6).fill('intermediate'),
      ...Array(6).fill('advanced'),
    ]);
    for (const unit of SPEAK_UNITS) {
      expect(unit.lessons).toHaveLength(3);
    }
  });

  it('levels exist and only levels with units are shown', () => {
    // Level 1 has three units, Level 2 has ten (articles and
    // prepositions moved down from Level 3 on 23 Dec 2026 — a/an/the
    // and in/on/at are elementary grammar), Level 3 has six and
    // Level 4 has six; no level is empty, so the hub renders all
    // four headings.
    expect(SPEAK_LEVELS.map((l) => l.id)).toEqual(['beginner', 'elementary', 'intermediate', 'advanced']);
    const unitsByLevel = new Map(SPEAK_LEVELS.map((l) => [l.id, SPEAK_UNITS.filter((u) => u.level === l.id).length]));
    expect(unitsByLevel.get('beginner')).toBe(3);
    expect(unitsByLevel.get('elementary')).toBe(10);
    expect(unitsByLevel.get('intermediate')).toBe(6);
    expect(unitsByLevel.get('advanced')).toBe(6);
  });

  it('lesson lock chains across units (linear path)', () => {
    // Nothing done: only the very first lesson is open.
    expect(speakLessonLocked([], 'greetings-1')).toBe(false);
    expect(speakLessonLocked([], 'greetings-2')).toBe(true);
    expect(speakLessonLocked([], 'introducing-yourself-1')).toBe(true);
    expect(speakLessonLocked([], 'numbers-time-days-1')).toBe(true);
    // Units 1–2 done (alphabet is never a prerequisite, but a
    // learner who did it has it done): Unit 3 lesson 1 opens.
    const done1 = [
      'alphabet-sounds-1', 'alphabet-sounds-2', 'alphabet-sounds-3',
      'greetings-1', 'greetings-2', 'greetings-3',
    ];
    expect(speakLessonLocked(done1, 'introducing-yourself-1')).toBe(false);
    expect(speakLessonLocked(done1, 'introducing-yourself-2')).toBe(true);
    expect(speakLessonLocked(done1, 'numbers-time-days-1')).toBe(true);
    // Units 1–2 done: Unit 3 lesson 1 opens.
    const done2 = [...done1, 'introducing-yourself-1', 'introducing-yourself-2', 'introducing-yourself-3'];
    expect(speakLessonLocked(done2, 'numbers-time-days-1')).toBe(false);
    expect(speakLessonLocked(done2, 'numbers-time-days-2')).toBe(true);
    expect(speakLessonLocked(done2, 'my-family-my-home-1')).toBe(true);
    // Units 1–5 done: Unit 6 lesson 1 opens, Unit 7 stays locked.
    const done5 = [
      ...done2,
      'numbers-time-days-1', 'numbers-time-days-2', 'numbers-time-days-3',
      'my-family-my-home-1', 'my-family-my-home-2', 'my-family-my-home-3',
      'daily-routine-1', 'daily-routine-2', 'daily-routine-3',
    ];
    expect(speakLessonLocked(done5, 'simple-present-1')).toBe(false);
    expect(speakLessonLocked(done5, 'simple-present-2')).toBe(true);
    expect(speakLessonLocked(done5, 'simple-past-1')).toBe(true);
    // Path order since 23 Dec 2026 (level-contiguous): simple
    // present (7) -> present continuous (8) -> simple past (9) ->
    // asking questions (10) -> articles (11) -> prepositions (12)
    // -> comparisons (13) -> shopping (14) -> directions (15) ->
    // ordering food (16) -> ... -> picture description (20).
    const done6 = [...done5, 'simple-present-1', 'simple-present-2', 'simple-present-3'];
    expect(speakLessonLocked(done6, 'present-continuous-1')).toBe(false);
    expect(speakLessonLocked(done6, 'present-continuous-2')).toBe(true);
    expect(speakLessonLocked(done6, 'simple-past-1')).toBe(true);
    const done7 = [...done6, 'present-continuous-1', 'present-continuous-2', 'present-continuous-3'];
    expect(speakLessonLocked(done7, 'simple-past-1')).toBe(false);
    expect(speakLessonLocked(done7, 'simple-past-2')).toBe(true);
    expect(speakLessonLocked(done7, 'asking-questions-1')).toBe(true);
    const done8 = [...done7, 'simple-past-1', 'simple-past-2', 'simple-past-3'];
    expect(speakLessonLocked(done8, 'asking-questions-1')).toBe(false);
    expect(speakLessonLocked(done8, 'asking-questions-2')).toBe(true);
    expect(speakLessonLocked(done8, 'articles-1')).toBe(true);
    const done9 = [...done8, 'asking-questions-1', 'asking-questions-2', 'asking-questions-3'];
    expect(speakLessonLocked(done9, 'articles-1')).toBe(false);
    expect(speakLessonLocked(done9, 'articles-2')).toBe(true);
    expect(speakLessonLocked(done9, 'prepositions-1')).toBe(true);
    const done10 = [...done9, 'articles-1', 'articles-2', 'articles-3'];
    expect(speakLessonLocked(done10, 'prepositions-1')).toBe(false);
    expect(speakLessonLocked(done10, 'prepositions-2')).toBe(true);
    expect(speakLessonLocked(done10, 'making-comparisons-1')).toBe(true);
    const done11 = [...done10, 'prepositions-1', 'prepositions-2', 'prepositions-3'];
    expect(speakLessonLocked(done11, 'making-comparisons-1')).toBe(false);
    expect(speakLessonLocked(done11, 'making-comparisons-2')).toBe(true);
    expect(speakLessonLocked(done11, 'shopping-market-1')).toBe(true);
    const done12 = [...done11, 'making-comparisons-1', 'making-comparisons-2', 'making-comparisons-3'];
    expect(speakLessonLocked(done12, 'shopping-market-1')).toBe(false);
    expect(speakLessonLocked(done12, 'shopping-market-2')).toBe(true);
    expect(speakLessonLocked(done12, 'directions-places-1')).toBe(true);
    const done13 = [...done12, 'shopping-market-1', 'shopping-market-2', 'shopping-market-3'];
    expect(speakLessonLocked(done13, 'directions-places-1')).toBe(false);
    expect(speakLessonLocked(done13, 'directions-places-2')).toBe(true);
    expect(speakLessonLocked(done13, 'picture-description-basics-1')).toBe(true);
    // First unfinished lesson is the current one.
    expect(speakCurrentLessonId([])).toBe('alphabet-sounds-1');
    expect(speakCurrentLessonId(done1)).toBe('introducing-yourself-1');
    expect(speakCurrentLessonId(done2)).toBe('numbers-time-days-1');
    expect(speakCurrentLessonId(done5)).toBe('simple-present-1');
    expect(speakCurrentLessonId(done6)).toBe('present-continuous-1');
    expect(speakCurrentLessonId(done7)).toBe('simple-past-1');
    expect(speakCurrentLessonId(done8)).toBe('asking-questions-1');
    expect(speakCurrentLessonId(done9)).toBe('articles-1');
    expect(speakCurrentLessonId(done10)).toBe('prepositions-1');
    expect(speakCurrentLessonId(done11)).toBe('making-comparisons-1');
    expect(speakCurrentLessonId(done12)).toBe('shopping-market-1');
    expect(speakCurrentLessonId(done13)).toBe('directions-places-1');
    // Whole path done (all 75 lessons): no current lesson.
    expect(
      speakCurrentLessonId(allSpeakLessons().map(({ lesson }) => lesson.id)),
    ).toBeNull();
  });

  it('alphabet lessons never lock and never block later lessons (Batch 6)', () => {
    // A brand-new learner starts at alphabet-sounds-1, but nothing
    // is locked for them — and an existing learner who finished
    // Greetings must NOT find Greetings locked by the new unit.
    expect(speakLessonLocked([], 'alphabet-sounds-1')).toBe(false);
    expect(speakLessonLocked([], 'alphabet-sounds-2')).toBe(false);
    expect(speakLessonLocked([], 'alphabet-sounds-3')).toBe(false);
    expect(speakLessonLocked([], 'greetings-1')).toBe(false);
    const greetingsDone = ['greetings-1', 'greetings-2', 'greetings-3'];
    expect(speakLessonLocked(greetingsDone, 'greetings-1')).toBe(false);
    expect(speakLessonLocked(greetingsDone, 'greetings-2')).toBe(false);
    expect(speakLessonLocked(greetingsDone, 'greetings-3')).toBe(false);
    expect(speakLessonLocked(greetingsDone, 'introducing-yourself-1')).toBe(false);
    // Alphabet lessons do not count as prerequisites either: an
    // existing learner's next lesson ignores the warm-up entirely
    // (quality v7 — they are not sent back to the alphabet).
    expect(speakCurrentLessonId(greetingsDone)).toBe('introducing-yourself-1');
    expect(
      speakCurrentLessonId([...greetingsDone, 'alphabet-sounds-1', 'alphabet-sounds-2', 'alphabet-sounds-3']),
    ).toBe('introducing-yourself-1');
  });

  it('every lesson has 10 exercises with unique ids', () => {
    const ids = new Set<string>();
    for (const { lesson } of allSpeakLessons()) {
      expect(lesson.exercises).toHaveLength(10);
      for (const ex of lesson.exercises) {
        expect(ex.id).toBeTruthy();
        expect(ids.has(ex.id)).toBe(false);
        ids.add(ex.id);
        expect(ex.explanationBn).toBeTruthy();
        expect(ex.explanationEn).toBeTruthy();
      }
    }
  });

  it('every lesson covers all exercise kinds except at most the expected mix', () => {
    for (const { lesson } of allSpeakLessons()) {
      const kinds = new Set(lesson.exercises.map((e) => e.kind));
      // Each lesson: mcq + listen + speak + match + fill + order.
      for (const k of ['mcq', 'listen', 'speak', 'match', 'fill', 'order'] as const) {
        expect(kinds.has(k)).toBe(true);
      }
    }
  });

  it('mcq/fill exercises have 3+ options and an in-range answer', () => {
    for (const { lesson } of allSpeakLessons()) {
      for (const ex of lesson.exercises) {
        if (ex.kind === 'mcq' || ex.kind === 'fill') {
          expect(ex.options.length).toBeGreaterThanOrEqual(3);
          expect(ex.answerIndex).toBeGreaterThanOrEqual(0);
          expect(ex.answerIndex).toBeLessThan(ex.options.length);
          expect(new Set(ex.options).size).toBe(ex.options.length);
        }
      }
    }
  });

  it('fill exercises carry an English meaning line (not the raw ___ template)', () => {
    for (const { lesson } of allSpeakLessons()) {
      for (const ex of lesson.exercises) {
        if (ex.kind !== 'fill') continue;
        // The English subtitle must be a plain meaning sentence, never the
        // raw template — otherwise the subtitle duplicates the line above it.
        expect(ex.sentenceMeaningEn).toBeTruthy();
        expect(ex.sentenceMeaningEn).not.toContain('___');
        expect(ex.sentenceMeaningEn).not.toBe(ex.sentence);
      }
    }
  });

  it('"you are welcome" never maps to the wrong "আপনাকেও স্বাগতম"', () => {
    for (const { lesson } of allSpeakLessons()) {
      for (const ex of lesson.exercises) {
        if (ex.kind !== 'match') continue;
        for (const p of ex.pairs) {
          expect(p.bn).not.toContain('আপনাকেও');
        }
      }
    }
    for (const unit of SPEAK_UNITS) {
      for (const p of unit.guidebook.phrases) {
        expect(p.bn).not.toContain('আপনাকেও');
      }
    }
    const { lesson } = speakLessonById('greetings-3')!;
    const match = lesson.exercises.find((e) => e.id === 'g3-e3');
    expect(match?.kind).toBe('match');
    if (match?.kind === 'match') {
      expect(match.pairs.find((p) => p.en === 'you are welcome')?.bn).toBe('আপনাকে স্বাগতম');
    }
  });

  it('matching exercises have 4 pairs with distinct English and Bangla sides', () => {
    for (const { lesson } of allSpeakLessons()) {
      for (const ex of lesson.exercises) {
        if (ex.kind !== 'match') continue;
        expect(ex.pairs).toHaveLength(4);
        expect(new Set(ex.pairs.map((p) => p.en)).size).toBe(4);
        expect(new Set(ex.pairs.map((p) => p.bn)).size).toBe(4);
      }
    }
  });

  it('ordering exercises: tiles and answer tiles are the same multiset', () => {
    for (const { lesson } of allSpeakLessons()) {
      for (const ex of lesson.exercises) {
        if (ex.kind !== 'order') continue;
        expect([...ex.tiles].sort()).toEqual([...ex.answerTiles].sort());
        expect(joinTiles(ex.answerTiles)).toBeTruthy();
      }
    }
  });

  it('lookups find the pilot unit and lessons by id and slug', () => {
    expect(speakUnitBySlug('greetings')?.id).toBe('greetings');
    expect(speakUnitBySlug('nope')).toBeUndefined();
    expect(speakLessonById('greetings-2')?.lesson.titleEn).toBe('How Are You?');
    expect(speakLessonBySlug('greetings-3')?.lesson.id).toBe('greetings-3');
    expect(speakLessonById('nope')).toBeUndefined();
  });

  it('joinTiles sticks punctuation to the word before it', () => {
    expect(joinTiles(['Good', 'morning', ',', 'teacher', '!'])).toBe('Good morning, teacher!');
    expect(joinTiles(['How', 'are', 'you', '?'])).toBe('How are you?');
  });

  it('normaliseSpoken ignores case, spaces and punctuation', () => {
    expect(normaliseSpoken('Good Morning, teacher!')).toBe('good morning teacher');
    expect(normaliseSpoken('  How   are you? ')).toBe('how are you');
  });
});

describe('exerciseToMockQuestion (mistake review)', () => {
  it('mcq/fill/order map to a question with a real correct letter and no duplicate options', () => {
    for (const { lesson } of allSpeakLessons()) {
      for (const ex of lesson.exercises) {
        const q = exerciseToMockQuestion(ex);
        if (ex.kind === 'speak') {
          expect(q).toBeNull();
          continue;
        }
        expect(q).not.toBeNull();
        expect(q?.options.length).toBeGreaterThanOrEqual(3);
        // Options are {letter, text} objects; the texts must be distinct.
        expect(new Set(q?.options.map((o) => o.text)).size).toBe(q?.options.length);
        const idx = (q?.correctLetter ?? 'A').charCodeAt(0) - 65;
        expect(idx).toBeGreaterThanOrEqual(0);
        expect(idx).toBeLessThan(q?.options.length ?? 0);
        expect(q?.explanation).toBeTruthy();
      }
    }
  });

  it('listen review uses the Bangla meaning as the prompt (audio is not replayed in review)', () => {
    const { lesson } = speakLessonById('greetings-1')!;
    const listen = lesson.exercises.find((e) => e.kind === 'listen');
    expect(listen).toBeDefined();
    const q = exerciseToMockQuestion(listen!);
    expect(q?.questionText).toContain('ইংরেজিতে কোন বাক্যটি?');
    const idx = (q?.correctLetter ?? 'A').charCodeAt(0) - 65;
    expect(q?.options[idx]?.text).toBe('Good morning!');
  });

  it('match review targets the missed pair when given', () => {
    const { lesson } = speakLessonById('greetings-1')!;
    const match = lesson.exercises.find((e) => e.kind === 'match');
    const q = exerciseToMockQuestion(match!, { en: 'good night', bn: 'শুভ রাত্রি' });
    expect(q?.questionText).toContain('good night');
    const idx = (q?.correctLetter ?? 'A').charCodeAt(0) - 65;
    expect(q?.options[idx]?.text).toBe('শুভ রাত্রি');
  });
});

describe('placement test', () => {
  it('has 5 questions, pass mark 4, every answer in range', () => {
    expect(SPEAK_PLACEMENT_QUESTIONS).toHaveLength(5);
    expect(SPEAK_PLACEMENT_PASS_MARK).toBe(4);
    for (const q of SPEAK_PLACEMENT_QUESTIONS) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.answerIndex).toBeGreaterThanOrEqual(0);
      expect(q.answerIndex).toBeLessThan(q.options.length);
    }
  });
});
