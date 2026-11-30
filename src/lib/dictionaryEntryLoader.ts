// Eduvelto — World Dictionary per-word entry loader (Master Spec).
//
// The full entry data (src/lib/dictionary.ts, ~198 KB JSON) is fetched
// PER WORD via a dynamic import, so the hub / search pages only ever
// load the compact search index (search-index.json, ~70 KB) up front.
// The entry chunk is loaded on demand when the user opens a result.
//
// Callers must NOT statically import '../dictionary' from a search or
// hub page — use loadWorldEntry() here, which is the single choke
// point for that lazy load.

import { worldEntryFromSeed, type WorldDictionaryEntry } from './dictionaryWorld';

let dictionaryModulePromise: Promise<typeof import('./dictionary')> | null = null;

function loadDictionaryModule(): Promise<typeof import('./dictionary')> {
  if (!dictionaryModulePromise) {
    dictionaryModulePromise = import('./dictionary');
  }
  return dictionaryModulePromise;
}

/** Load one entry by word/slug. Returns undefined for unknown words —
 *  the caller renders the honest not-found state, never a guessed entry. */
export async function loadWorldEntry(word: string): Promise<WorldDictionaryEntry | undefined> {
  const mod = await loadDictionaryModule();
  const seed = mod.dictionaryWordBySlug(word);
  return seed ? worldEntryFromSeed(seed) : undefined;
}

/** Load several entries by word (for Word of the Day, quizzes, lists).
 *  Unknown words are skipped, never invented. */
export async function loadWorldEntries(
  words: readonly string[],
): Promise<WorldDictionaryEntry[]> {
  const mod = await loadDictionaryModule();
  const out: WorldDictionaryEntry[] = [];
  for (const word of words) {
    const seed = mod.dictionaryWordBySlug(word);
    if (seed) out.push(worldEntryFromSeed(seed));
  }
  return out;
}
