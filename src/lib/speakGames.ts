// Eduvelto Speak — game content pools (Phase B, 1 Dec 2026).
//
// Every game draws ONLY from already-verified sources, never invented:
// - Word pairs: the Level 1 + Level 2 lesson vocabulary
//   (LEVEL1/LEVEL2_LESSON_BODIES — the course's own verified word lists).
// - Sentences: the Level 1 + Level 2 spoken dialogues
//   (LEVEL1/LEVEL2_LESSON_SPOKEN — verified lesson dialogues).
// - Quiz questions: PUBLIC_BCS_ENGLISH_QUESTIONS (verified BCS bank).
// Seeded shuffle (mulberry32) keeps a round stable and fair.

import { LEVEL1_LESSON_BODIES } from './englishCourseLevel1Bodies';
import { LEVEL1_LESSON_SPOKEN } from './englishCourseLevel1Spoken';
import { LEVEL2_LESSON_BODIES, LEVEL2_LESSON_SPOKEN } from './englishCourseLevel2Bodies';
import { PUBLIC_BCS_ENGLISH_QUESTIONS, type PublicBcsQuestion } from './publicBcsEnglish';
import type { CourseVocab } from './englishCourse';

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

function dedupeVocab(list: CourseVocab[]): CourseVocab[] {
  const seen = new Set<string>();
  const out: CourseVocab[] = [];
  for (const v of list) {
    const key = v.en.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push({ en: v.en.trim(), bn: v.bn.trim() });
  }
  return out;
}

/**
 * All verified word↔meaning pairs from the L1+L2 lesson vocabulary
 * (deduped by English word). Multi-word entries included — they are
 * real course vocabulary (e.g. "capital letter").
 */
export const SPEAK_GAME_WORDS: CourseVocab[] = dedupeVocab([
  ...Object.values(LEVEL1_LESSON_BODIES).flatMap((b) => b.vocabulary),
  ...Object.values(LEVEL2_LESSON_BODIES).flatMap((b) => b.vocabulary),
]);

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

function dedupeSentences(list: GameSentence[]): GameSentence[] {
  const seen = new Set<string>();
  const out: GameSentence[] = [];
  for (const s of list) {
    const key = s.en.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push({ en: s.en.trim(), bn: s.bn.trim() });
  }
  return out;
}

/** All verified dialogue lines from the L1+L2 spoken lessons. */
export const SPEAK_GAME_SENTENCES: GameSentence[] = dedupeSentences([
  ...Object.values(LEVEL1_LESSON_SPOKEN).flatMap((l) => l.dialogue.lines),
  ...Object.values(LEVEL2_LESSON_SPOKEN).flatMap((l) => l.dialogue.lines),
]);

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
