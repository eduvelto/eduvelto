// Eduvelto — Dictionary tool lookup over the REAL dictionary index.
//
// The Dictionary tool (src/pages/tools/DictionaryTool.tsx) used to
// search only the 83-word built-in list in ./dictionary.ts, so common
// words like "education" / "শিক্ষা" found nothing while the site's
// real dictionary had them (runtime audit, 16 Dec 2026). This module
// is the pure lookup the tool now runs over the compact search index
// (src/lib/dictionary/search-index.json: { w, slug, pos, bn } per
// word — the same index the dictionary hub searches). The index JSON
// itself is NOT imported here: the tool dynamic-imports it when the
// tool opens, so it stays out of the entry/homepage bundle and lands
// in the already-existing lazy search-index chunk.
//
// Ranking: exact first, then prefix, then contains; an inflected
// form ("running" → "run") resolves explicitly; fuzzy hits are
// labelled suggestions, never silent rewrites. Bangla queries match
// the Bangla meaning variants (split on ';'), so the tool works
// EN→BN and BN→EN. Both sides are NFC-normalised before matching:
// Bangla য়/ড়/ঢ় are typed in decomposed form but stored
// precomposed in parts of the data (e.g. বিশ্ববিদ্যালয়), and without
// normalisation those words are unfindable from the Bangla side.
//
// Pure functions only: no network, no storage, no DOM, no data import.

import {
  inflectedCandidates,
  isBanglaQuery,
  levenshtein,
  type SearchIndexEntry,
} from '../dictionarySearch';

export type { SearchIndexEntry };

export type LookupMatchKind =
  | 'exact'
  | 'prefix'
  | 'contains'
  | 'bangla-exact'
  | 'bangla-prefix'
  | 'bangla-contains'
  | 'inflected'
  | 'fuzzy';

export interface LookupResult {
  entry: SearchIndexEntry;
  kind: LookupMatchKind;
}

/** NFC + trim + lowercase + collapsed spaces — the one normalisation
 *  applied to the query AND to every compared field. */
export function normalizeLookupText(text: string): string {
  return text.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Look a query up in the dictionary search index. Empty/blank
 * queries and unknown words return [] — nothing is invented.
 * `limit` caps the result list (default 20).
 */
export function lookupDictionary(
  query: string,
  index: readonly SearchIndexEntry[],
  limit = 20,
): LookupResult[] {
  const q = normalizeLookupText(query);
  if (q === '' || limit <= 0) return [];

  const exact: LookupResult[] = [];
  const prefix: LookupResult[] = [];
  const contains: LookupResult[] = [];
  const seen = new Set<string>();

  if (isBanglaQuery(query)) {
    // BN→EN: match against each Bangla meaning variant.
    for (const entry of index) {
      const variants = entry.bn.split(';').map((v) => normalizeLookupText(v));
      let kind: LookupMatchKind | undefined;
      if (variants.some((v) => v === q)) kind = 'bangla-exact';
      else if (variants.some((v) => v.startsWith(q))) kind = 'bangla-prefix';
      else if (variants.some((v) => v.includes(q))) kind = 'bangla-contains';
      if (!kind || seen.has(entry.slug)) continue;
      seen.add(entry.slug);
      (kind === 'bangla-exact' ? exact : kind === 'bangla-prefix' ? prefix : contains).push({
        entry,
        kind,
      });
    }
    return [...exact, ...prefix, ...contains].slice(0, limit);
  }

  // EN→BN: match the English headword.
  for (const entry of index) {
    const w = normalizeLookupText(entry.w);
    let kind: LookupMatchKind | undefined;
    if (w === q) kind = 'exact';
    else if (w.startsWith(q)) kind = 'prefix';
    else if (w.includes(q)) kind = 'contains';
    if (!kind || seen.has(entry.slug)) continue;
    seen.add(entry.slug);
    (kind === 'exact' ? exact : kind === 'prefix' ? prefix : contains).push({ entry, kind });
  }

  const ordered = [...exact, ...prefix, ...contains];
  if (ordered.length >= limit) return ordered.slice(0, limit);

  // Inflected form ("running" → "run", "went" → "go"): only when the
  // base word is actually in the index, and labelled as such.
  if (exact.length === 0) {
    const byWord = new Map(index.map((e) => [normalizeLookupText(e.w), e]));
    for (const candidate of inflectedCandidates(q)) {
      const hit = byWord.get(candidate);
      if (hit && !seen.has(hit.slug)) {
        ordered.push({ entry: hit, kind: 'inflected' });
        seen.add(hit.slug);
        break;
      }
    }
  }

  // Fuzzy suggestions when the direct buckets are thin — closest
  // first, ties by index position (frequency order). Labelled
  // 'fuzzy' so the UI can present them as suggestions.
  if (ordered.length < 5) {
    const fuzzy: { entry: SearchIndexEntry; distance: number; at: number }[] = [];
    index.forEach((entry, at) => {
      if (seen.has(entry.slug)) return;
      const w = normalizeLookupText(entry.w);
      if (Math.abs(w.length - q.length) > 2) return;
      const distance = levenshtein(q, w);
      if (distance > 0 && distance <= 2) fuzzy.push({ entry, distance, at });
    });
    fuzzy.sort((a, b) => a.distance - b.distance || a.at - b.at);
    for (const f of fuzzy.slice(0, 5)) {
      ordered.push({ entry: f.entry, kind: 'fuzzy' });
    }
  }

  return ordered.slice(0, limit);
}
