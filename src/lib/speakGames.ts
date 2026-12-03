// Eduvelto Speak — game content pools (Phase B, 1 Dec 2026).
//
// Every game draws ONLY from already-verified sources, never invented:
// - Word pairs + sentences: the Speak game pools (speakGamePools.ts —
//   the Level 1 + Level 2 lesson vocabulary and spoken dialogues,
//   extracted verbatim before the Academy files were deleted).
// - Quiz questions: PUBLIC_BCS_ENGLISH_QUESTIONS (verified BCS bank).
// Seeded shuffle (mulberry32) keeps a round stable and fair.

import { PUBLIC_BCS_ENGLISH_QUESTIONS, type PublicBcsQuestion } from './publicBcsEnglish';
import {
  SPEAK_GAME_SENTENCES,
  SPEAK_GAME_WORDS,
  type CourseVocab,
} from './speakGamePools';

export { SPEAK_GAME_SENTENCES, SPEAK_GAME_WORDS };

/** Small deterministic PRNG (mulberry32). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** String -> uint32 seed (FNV-1a). */
export function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Shuffled copy (Fisher-Yates with the seeded RNG). */
export function seededShuffle<T>(arr: readonly T[], seed: number): T[] {
  const out = [...arr];
  const rng = mulberry32(seed);
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Single words only (letters a–z, 3–9 letters) — for spelling and
 * Word Catch, where a word must be one tile-able token.
 */
export const SPEAK_GAME_SINGLE_WORDS: CourseVocab[] = SPEAK_GAME_WORDS.filter(
  (v) => /^[a-z]{3,9}$/.test(v.en.toLowerCase()) && !/[^a-zA-Z]/.test(v.en),
);

export interface GameSentence {
  en: string;
  bn: string;
}

/** Sentences short enough to build from tiles (3–8 words). */
export const SPEAK_GAME_BUILDER_SENTENCES: GameSentence[] = SPEAK_GAME_SENTENCES.filter((s) => {
  const words = s.en.split(/\s+/).filter(Boolean);
  return words.length >= 3 && words.length <= 8;
});

/** Verified BCS English questions (the Knowledge Quest / quiz pool). */
export const SPEAK_GAME_QUIZ_QUESTIONS: PublicBcsQuestion[] = PUBLIC_BCS_ENGLISH_QUESTIONS;

/** Pick N distinct words (seeded); singleOnly restricts to one-token words. */
export function pickGameWords(count: number, seed: number, singleOnly = false): CourseVocab[] {
  const pool = singleOnly ? SPEAK_GAME_SINGLE_WORDS : SPEAK_GAME_WORDS;
  return seededShuffle(pool, seed).slice(0, Math.min(count, pool.length));
}

/** Pick N distinct sentences (seeded); builderOnly restricts to tile-able ones. */
export function pickGameSentences(count: number, seed: number, builderOnly = false): GameSentence[] {
  const pool = builderOnly ? SPEAK_GAME_BUILDER_SENTENCES : SPEAK_GAME_SENTENCES;
  return seededShuffle(pool, seed).slice(0, Math.min(count, pool.length));
}

/** Pick N distinct verified quiz questions (seeded). */
export function pickQuizQuestions(count: number, seed: number): PublicBcsQuestion[] {
  return seededShuffle(SPEAK_GAME_QUIZ_QUESTIONS, seed).slice(0, Math.min(count, SPEAK_GAME_QUIZ_QUESTIONS.length));
}
