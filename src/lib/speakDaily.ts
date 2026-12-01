// Eduvelto Speak — Daily Challenge picker (Phase B, 1 Dec 2026).
//
// One short mixed drill per day: 5 exercises from the Greetings unit,
// deterministic for the calendar date (same date = same drill for
// everyone, no server needed). Five different kinds, so every day
// practises listening, speaking, matching, filling and ordering.

import { allSpeakLessons, type SpeakExercise, type SpeakExerciseKind } from './speakCourse';
import { localDateString } from './speakProgress';
import { hashSeed, mulberry32, seededShuffle } from './speakGames';

export const SPEAK_DAILY_COUNT = 5;

const DAILY_KINDS: SpeakExerciseKind[] = ['mcq', 'listen', 'match', 'fill', 'order'];

/** The 5 exercises for a given date (default: today). Pure + tested. */
export function dailyChallengeExercises(date: Date = new Date()): SpeakExercise[] {
  const seed = hashSeed(localDateString(date));
  const rng = mulberry32(seed);
  const pool = allSpeakLessons().flatMap(({ lesson }) => lesson.exercises);
  // One exercise per kind (rotate which kinds are skipped by seed),
  // then shuffle the order so the drill never feels the same.
  const byKind = new Map<SpeakExerciseKind, SpeakExercise[]>();
  for (const ex of pool) {
    const list = byKind.get(ex.kind) ?? [];
    list.push(ex);
    byKind.set(ex.kind, list);
  }
  const kinds = seededShuffle([...DAILY_KINDS], seed + 1);
  const picked: SpeakExercise[] = [];
  for (const kind of kinds) {
    const list = byKind.get(kind) ?? [];
    if (list.length === 0) continue;
    picked.push(list[Math.floor(rng() * list.length)]);
    if (picked.length >= SPEAK_DAILY_COUNT) break;
  }
  // Safety net: if a kind had no exercises, top up from the pool.
  let i = 0;
  while (picked.length < SPEAK_DAILY_COUNT && i < pool.length) {
    const candidate = pool[Math.floor(rng() * pool.length)];
    if (!picked.some((p) => p.id === candidate.id)) picked.push(candidate);
    i += 1;
  }
  return seededShuffle(picked, seed + 2).slice(0, SPEAK_DAILY_COUNT);
}
