// Eduvelto — programmatic dictionary word pages (Dictionary v1, 30 Nov 2026;
// Batch 02 expansion, 1 Dec 2026; Batch 03 expansion, 1 Dec 2026;
// Batch 04 expansion, 1 Dec 2026; Batch 05 expansion, 1 Dec 2026;
// Batch 06 expansion, 1 Dec 2026).
//
// 6,865 English words (70 new headwords batch 07, 19 Dec 2026) as learning entries: one English definition, one
// Bangla meaning, one example sentence, and pronunciation (IPA) when the
// entry carries it. The data lives in ./dictionary/words-batch-01.json
// (1,000 entries) + ./dictionary/words-batch-02.json (3,987 entries,
// Oxford 5000 words 1001–5000) + ./dictionary/words-batch-03.json
// (73 entries, NGSL words not in Oxford 5000) + ./dictionary/words-batch-04.json
// (425 entries, NAWL words not in batches 01–03) + ./dictionary/words-batch-05.json
// (373 entries, COCA top-5000 words not in batches 01–04) + ./dictionary/words-batch-06.json
// (937 entries, BNC top-5000 words not in batches 01–05), each {w, pos, def, bn, ex,
// ipa?}, and is bundled with the lazily-loaded dictionary pages only — it
// is NOT imported by lib/seo.ts, so the entry chunk stays small (see
// INTEGRATION.md for the SEO approach).
//
// HONESTY: these are standard learning entries, never labelled
// "verified". A field that is absent is omitted on the page —
// nothing is invented (no guessed IPA, no invented meaning).
// This module is NOT the Dictionary tool (src/lib/tools/dictionary.ts
// + src/pages/tools/DictionaryTool.tsx): that is a small search
// widget; this is the per-word page data.

import WORDS_BATCH_01 from './dictionary/words-batch-01.json';
import WORDS_BATCH_02 from './dictionary/words-batch-02.json';
import WORDS_BATCH_03 from './dictionary/words-batch-03.json';
import WORDS_BATCH_04 from './dictionary/words-batch-04.json';
import WORDS_BATCH_05 from './dictionary/words-batch-05.json';
import WORDS_BATCH_06 from './dictionary/words-batch-06.json';
import WORDS_BATCH_07 from './dictionary/words-batch-07.json';
import { INDEXABLE_DICTIONARY_WORDS, THIN_DICTIONARY_WORDS } from './dictionaryThinWords';
import { registerDictionaryBnLookup } from './seoCore';

export interface DictionaryWord {
  /** The English word (lowercase, URL-safe). */
  w: string;
  /** Part of speech: n | v | adj | adv | pron | prep | det | num | conj | aux | interj. */
  pos: string;
  /** English definition, in plain learner English. */
  def: string;
  /** Bangla meaning. */
  bn: string;
  /** Example sentence (correct English, using the word). */
  ex: string;
  /** IPA pronunciation, when the entry carries one. */
  ipa?: string;
}

/** All 6,795 dictionary words, in data-file order (batch 01, then batch 02, then batch 03, then batch 04, then batch 05, then batch 06). */
export const DICTIONARY_WORDS: readonly DictionaryWord[] = [
  ...(WORDS_BATCH_01 as unknown as readonly DictionaryWord[]),
  ...(WORDS_BATCH_02 as unknown as readonly DictionaryWord[]),
  ...(WORDS_BATCH_03 as unknown as readonly DictionaryWord[]),
  ...(WORDS_BATCH_04 as unknown as readonly DictionaryWord[]),
  ...(WORDS_BATCH_05 as unknown as readonly DictionaryWord[]),
  ...(WORDS_BATCH_06 as unknown as readonly DictionaryWord[]),
  ...(WORDS_BATCH_07 as unknown as readonly DictionaryWord[]),
];

/** Exact word count the data files must hold (guarded by dictionary.test.ts). */
export const DICTIONARY_WORD_COUNT = 6865;

/** How many of the most frequent word pages are CONSIDERED for prerender
 *  + sitemap (owner decision, 7 Dec 2026 — top-rank push: cap raised
 *  from 5,000 to 6,795, i.e. ALL words). Cloudflare Pages allows 20,000
 *  files per deployment; every word page costs 2 files (bn + en), so
 *  6,795 words = 13,590 files — over the limit alongside the rest of
 *  the site (21,387 files at the cap raise, which failed the Cloudflare
 *  build — coordinator #13, 7 Dec 2026). So only COMPLETE words (not in
 *  THIN_DICTIONARY_WORDS) get prerendered HTML; the complete/thin split
 *  moves as enrichment batches land (guarded by dictionary.test.ts).
 *  ALL words still get a sitemap entry, and thin word pages stay
 *  live + render client-side with robots noindex (see isThinDictionaryWord
 *  in seo.ts). Keep in sync with the cap in scripts/prerender.mjs main() —
 *  the sitemap-drift test asserts the two agree. */
export const DICTIONARY_PRERENDER_LIMIT = 6865;

/** Index/browse path (under the /:lang prefix). */
export const DICTIONARY_INDEX_PATH = '/dictionary';

/** Part-of-speech labels, Bangla + English. */
export const DICTIONARY_POS_LABELS: Record<string, { bn: string; en: string }> = {
  n: { bn: 'বিশেষ্য', en: 'noun' },
  v: { bn: 'ক্রিয়া', en: 'verb' },
  adj: { bn: 'বিশেষণ', en: 'adjective' },
  adv: { bn: 'ক্রিয়া বিশেষণ', en: 'adverb' },
  pron: { bn: 'সর্বনাম', en: 'pronoun' },
  prep: { bn: 'অব্যয়', en: 'preposition' },
  det: { bn: 'নির্দেশক', en: 'determiner' },
  num: { bn: 'সংখ্যা', en: 'number' },
  conj: { bn: 'সংযোজক', en: 'conjunction' },
  aux: { bn: 'সহায়ক ক্রিয়া', en: 'auxiliary verb' },
  interj: { bn: 'বিস্ময়বোধক', en: 'interjection' },
};

export function dictionaryPosLabel(pos: string, lang: string): string {
  const label = DICTIONARY_POS_LABELS[pos];
  if (!label) return pos;
  // Non-Bangla languages fall back to the English label (repo-wide
  // convention: `lang === 'bn' ? … : …` ternaries render English).
  return lang === 'bn' ? label.bn : label.en;
}

/** URL slug for a word: lowercase, spaces become hyphens, anything
 *  else that is not a–z, 0–9 or hyphen is dropped. Every word in the
 *  data file is already slug-safe; this is the single choke point so
 *  a future word with a space or apostrophe still routes cleanly. */
export function dictionarySlug(word: string): string {
  return word
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Look a word up by its URL slug (case-insensitive). Unknown slugs
 *  return undefined — the page then renders the honest not-found
 *  state, never a guessed entry. */
export function dictionaryWordBySlug(slug: string): DictionaryWord | undefined {
  const wanted = dictionarySlug(slug);
  if (!wanted) return undefined;
  return DICTIONARY_WORDS.find((entry) => dictionarySlug(entry.w) === wanted);
}

/** Path of one word page, e.g. '/dictionary/book'. */
export function dictionaryWordPath(word: string): string {
  return `/dictionary/${dictionarySlug(word)}`;
}

/** Every word-page path (6,795) — every word the SPA can serve.
 *  The sitemap lists the first DICTIONARY_PRERENDER_LIMIT of these;
 *  the prerender renders only the complete (non-thin) ones among them
 *  (see dictionaryPrerenderRoutes). */
export function dictionaryRoutes(): string[] {
  return DICTIONARY_WORDS.map((entry) => dictionaryWordPath(entry.w));
}

/** The word-page paths that get prerendered HTML: the first
 *  DICTIONARY_PRERENDER_LIMIT routes in data-file order (the most
 *  frequent words) MINUS thin words (present <= 3 of the 6 enrichment
 *  fields, complete definition v2 — see THIN_DICTIONARY_WORDS). Thin word pages are NOT
 *  prerendered (Cloudflare Pages 20,000-file limit + prerender-slice
 *  heap — coordinator #13, 7 Dec 2026): they stay live, stay out of
 *  the sitemap, render client-side, and carry robots noindex until
 *  enrichment lifts them out of the thin set. The route count grows
 *  as batches land — dictionary.test.ts guards the current split;
 *  no enrichment is ever invented to lift a word out of thin. */
export function dictionaryPrerenderRoutes(): string[] {
  const coreSlugs = new Set([...INDEXABLE_DICTIONARY_WORDS].map((w) => dictionarySlug(w)));
  return dictionaryRoutes()
    .slice(0, DICTIONARY_PRERENDER_LIMIT)
    .filter((route) => coreSlugs.has(route.slice('/dictionary/'.length)));
}

/** First Bangla sense of a meaning string, for SEO titles
 *  (Phase 3, 13 Dec 2026): meanings list senses separated by ';'
 *  or ',' — the title takes the first one only, trimmed of
 *  trailing punctuation. Returns undefined when nothing usable
 *  remains (the caller then keeps the slug-only title). */
export function dictionaryFirstBnSense(bn: string): string | undefined {
  const first = bn.split(/[;,]/)[0]?.trim().replace(/[।.]+$/, '').trim();
  return first ? first : undefined;
}

let bnLookupRegistered = false;

/** Register the slug → first-Bangla-sense lookup with seoCore so
 *  resolveRouteSeo can put the meaning in the word-page title
 *  without importing this data module into the seo chunk.
 *  Idempotent; called at module load (client: when a dictionary
 *  page chunk loads) and explicitly by entry-server (SSR). */
export function registerDictionaryBnLookupForSeo(): void {
  if (bnLookupRegistered) return;
  bnLookupRegistered = true;
  const bySlug = new Map<string, string>();
  for (const entry of DICTIONARY_WORDS) {
    const sense = dictionaryFirstBnSense(entry.bn);
    if (sense) bySlug.set(dictionarySlug(entry.w), sense);
  }
  registerDictionaryBnLookup((slug) => bySlug.get(slug));
}

registerDictionaryBnLookupForSeo();

/** Neighbour entries in data-file order, for the prev/next links on
 *  a word page. Either side may be undefined (first/last word). */
/** True when a word is in the thin set (noindex, out of sitemap).
 *  Internal-link builders must skip thin words so link equity and
 *  crawl attention go to indexable complete pages (19 Dec 2026:
 *  every t-word's related list linked thin "the"). */
export function isThinDictionaryWord(word: string): boolean {
  return THIN_DICTIONARY_WORDS.has(word.trim().toLowerCase());
}

/** True when a word is in the strong indexable core (owner cut,
 *  19 Dec 2026). Related-link builders link core words only. */
export function isIndexableDictionaryWord(word: string): boolean {
  return INDEXABLE_DICTIONARY_WORDS.has(word.trim().toLowerCase());
}

/** Related-word links for a word page: prev/next neighbours first,
 *  then same-initial words in index (frequency) order, capped at
 *  `limit`. Thin (noindex) words are never linked here; the word
 *  itself and duplicates are skipped. Prev/next NAVIGATION buttons
 *  stay unfiltered (alphabetical browsing for users) — only this
 *  related list is filtered. */
export function dictionaryRelatedWords(
  entry: { w: string },
  index: readonly { w: string; bn: string }[],
  limit = 8,
): { w: string; bn: string }[] {
  const out: { w: string; bn: string }[] = [];
  const push = (w: string, bn: string) => {
    if (out.length >= limit) return;
    if (w === entry.w || !isIndexableDictionaryWord(w)) return;
    if (out.some((o) => o.w === w)) return;
    out.push({ w, bn });
  };
  const { prev, next } = dictionaryNeighbours(entry.w);
  if (prev) push(prev.w, prev.bn);
  if (next) push(next.w, next.bn);
  const letter = entry.w.charAt(0).toLowerCase();
  for (const e of index) {
    if (out.length >= limit) break;
    if (e.w.charAt(0).toLowerCase() === letter) push(e.w, e.bn);
  }
  return out;
}

export function dictionaryNeighbours(word: string): {
  prev: DictionaryWord | undefined;
  next: DictionaryWord | undefined;
} {
  const index = DICTIONARY_WORDS.findIndex((entry) => dictionarySlug(entry.w) === dictionarySlug(word));
  if (index === -1) return { prev: undefined, next: undefined };
  return {
    prev: index > 0 ? DICTIONARY_WORDS[index - 1] : undefined,
    next: index < DICTIONARY_WORDS.length - 1 ? DICTIONARY_WORDS[index + 1] : undefined,
  };
}
