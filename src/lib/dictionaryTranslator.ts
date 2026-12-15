// Eduvelto — World Dictionary EN↔BN translator (Master Spec).
//
// Live pair: English ↔ Bangla, built ONLY on the 1,000-word seed data.
// Architecture is expandable to AR / HI / UR / ES / FR / DE / JA / ZH /
// KO (see DICTIONARY_LANGUAGES in dictionaryWorld.ts) — those pairs
// return an honest "coming" result until their data exists.
//
// HONESTY: a translation is never presented as the ONLY meaning. A word
// with several Bangla variants returns ALL of them, and a phrase marks
// every word it could not translate instead of guessing.

import type { DictionaryWord } from './dictionary';
import { DICTIONARY_LANGUAGES } from './dictionaryWorld';

export type TranslationDirection = 'en-bn' | 'bn-en';

export interface WordTranslation {
  /** The word as looked up. */
  word: string;
  /** All recorded translations (Bangla variants are ';'-separated in the seed). */
  translations: string[];
  /** The seed entry it came from (undefined when untranslated). */
  found: boolean;
  /** IPA pronunciation of the English entry, when recorded. */
  ipa?: string;
  /** Example sentence from the English entry, when recorded. */
  example?: string;
  /** Dictionary word-page slug for the English entry, when found. */
  slug?: string;
}

export interface PhraseTranslation {
  direction: TranslationDirection;
  /** Per-word results, in phrase order. */
  words: WordTranslation[];
  /** Words the pool could not translate — never guessed. */
  untranslated: string[];
  /** True when every word translated. */
  complete: boolean;
}

/** Split a seed Bangla field ('টি; নির্দিষ্ট…') into its variants. */
export function banglaVariants(bn: string): string[] {
  return bn
    .split(';')
    .map((v) => v.trim())
    .filter((v) => v !== '');
}

/** Look one word up in the seed entries (injected — the module never
 *  loads the full DB itself). */
export function translateWord(
  word: string,
  direction: TranslationDirection,
  entries: readonly DictionaryWord[],
): WordTranslation {
  const q = word.trim();
  if (q === '') return { word, translations: [], found: false };
  if (direction === 'en-bn') {
    const hit = entries.find((e) => e.w.toLowerCase() === q.toLowerCase());
    return hit
      ? {
          word: q,
          translations: banglaVariants(hit.bn),
          found: true,
          ipa: hit.ipa,
          example: hit.ex || undefined,
          slug: hit.w,
        }
      : { word: q, translations: [], found: false };
  }
  // bn-en: match any Bangla variant exactly, or as a prefix of a variant.
  const hits = entries.filter((e) => banglaVariants(e.bn).includes(q));
  if (hits.length === 0) {
    const prefix = entries.filter((e) =>
      banglaVariants(e.bn).some((v) => v.startsWith(q)),
    );
    return prefix.length > 0
      ? {
          word: q,
          translations: prefix.map((e) => e.w),
          found: true,
          ipa: prefix[0].ipa,
          example: prefix[0].ex || undefined,
          slug: prefix[0].w,
        }
      : { word: q, translations: [], found: false };
  }
  return {
    word: q,
    translations: hits.map((e) => e.w),
    found: true,
    ipa: hits[0].ipa,
    example: hits[0].ex || undefined,
    slug: hits[0].w,
  };
}

/** Translate a short phrase word by word. Unknown words are listed in
 *  `untranslated` — the UI shows them as untranslated, never guessed. */
export function translatePhrase(
  phrase: string,
  direction: TranslationDirection,
  entries: readonly DictionaryWord[],
): PhraseTranslation {
  const words = phrase
    .trim()
    .split(/\s+/)
    .filter((w) => w !== '');
  const results = words.map((w) => translateWord(w, direction, entries));
  const untranslated = results.filter((r) => !r.found).map((r) => r.word);
  return {
    direction,
    words: results,
    untranslated,
    complete: untranslated.length === 0,
  };
}

/** Is a translation pair live? Only en-bn today; everything else is
 *  architecture + a clearly-marked coming state. */
export function isPairLive(from: string, to: string): boolean {
  const a = DICTIONARY_LANGUAGES.find((l) => l.code === from);
  const b = DICTIONARY_LANGUAGES.find((l) => l.code === to);
  if (!a || !b) return false;
  if (from === to) return false;
  return a.status === 'live' && b.status === 'live';
}
