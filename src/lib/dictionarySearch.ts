// Eduvelto — World Dictionary search engine (Master Spec, 30 Nov 2026).
//
// Pure functions over the COMPACT search index
// (src/lib/dictionary/search-index.json: { w, slug, pos, bn } per word).
// The full entry data is NEVER loaded for a search — only the compact
// index is matched; full entries are fetched per word by the caller
// (see src/lib/dictionaryEntryLoader.ts).
//
// Match order (spec): exact first, then prefix, then suffix, then
// contains, then fuzzy (misspelling) suggestions. The requested word is
// NEVER silently changed: a fuzzy hit is offered as a suggestion, and
// an inflected form resolves to its base word explicitly ("running" →
// "run"). Bangla (native-script) queries match the `bn` field.
// Within one edit distance, the more frequent word comes first: the
// index is ordered by batch, and batches are frequency-ordered (batch
// 01 = top 1,000, batch 02 = Oxford 5000 1001–5000, …), so index
// position IS the frequency signal. A learner typing "bok" means
// "book", not the name "Bob" — alphabetical order would rank the rare
// name first on a tie (batch-06 lesson, 1 Dec 2026).
//
// No-result handling: searchDictionary returns no invented entries.
// Callers use noResultGuidance() to show alt spellings (none recorded
// yet — the field is honestly empty), inflected-form resolution,
// related terms and corrections, plus the Missing Word Submission link.

export interface SearchIndexEntry {
  w: string;
  slug: string;
  pos: string;
  bn: string;
}

export type SearchMatchKind =
  | 'exact'
  | 'prefix'
  | 'suffix'
  | 'contains'
  | 'fuzzy'
  | 'bangla'
  | 'inflected';

export interface SearchResult {
  entry: SearchIndexEntry;
  kind: SearchMatchKind;
  /** For kind 'inflected': the base word it resolved to. For 'fuzzy':
   *  the Levenshtein distance to the query. */
  detail?: string;
}

export interface NoResultGuidance {
  /** Alt spellings recorded for the query — empty today (no
   *  alt-spelling data exists yet); kept so the UI can say so honestly. */
  altSpellings: string[];
  /** Base word the query resolves to as an inflected form, if any. */
  inflectedBase?: SearchIndexEntry;
  /** Related terms (prefix / contains matches on the query stem). */
  related: SearchIndexEntry[];
  /** Misspelling corrections, closest first. */
  corrections: { entry: SearchIndexEntry; distance: number }[];
}

// ---------------------------------------------------------------------------
// Levenshtein distance (small words only; the index is 1,000 entries)
// ---------------------------------------------------------------------------

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  let cur = new Array<number>(n + 1);
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}

// ---------------------------------------------------------------------------
// Inflected forms — resolve to the base word ONLY when the base word is
// actually in the index. Nothing is invented: an unresolved form stays
// unresolved and the UI says so.
// ---------------------------------------------------------------------------

/** Irregular base forms for common words in the pool. A mapping is used
 *  ONLY when the target is present in the index (checked by the caller). */
export const IRREGULAR_BASE_FORMS: Readonly<Record<string, string>> = {
  went: 'go',
  gone: 'go',
  took: 'take',
  taken: 'take',
  saw: 'see',
  seen: 'see',
  children: 'child',
  men: 'man',
  women: 'woman',
  feet: 'foot',
  teeth: 'tooth',
  mice: 'mouse',
  people: 'person',
  wrote: 'write',
  written: 'write',
  spoke: 'speak',
  spoken: 'speak',
  broke: 'break',
  broken: 'break',
  chose: 'choose',
  chosen: 'choose',
  drove: 'drive',
  driven: 'drive',
  ate: 'eat',
  eaten: 'eat',
  gave: 'give',
  given: 'give',
  knew: 'know',
  known: 'know',
  got: 'get',
  gotten: 'get',
  made: 'make',
  said: 'say',
  told: 'tell',
  thought: 'think',
  brought: 'bring',
  bought: 'buy',
  caught: 'catch',
  taught: 'teach',
  sold: 'sell',
  sent: 'send',
  spent: 'spend',
  built: 'build',
  left: 'leave',
  felt: 'feel',
  kept: 'keep',
  slept: 'sleep',
  met: 'meet',
  ran: 'run',
  began: 'begin',
  begun: 'begin',
  drank: 'drink',
  drunk: 'drink',
  sang: 'sing',
  sung: 'sing',
  swam: 'swim',
  swum: 'swim',
  won: 'win',
  lost: 'lose',
  found: 'find',
  held: 'hold',
  stood: 'stand',
  understood: 'understand',
  became: 'become',
  came: 'come',
  did: 'do',
  done: 'do',
  had: 'have',
  was: 'be',
  were: 'be',
  is: 'be',
  are: 'be',
  been: 'be',
  better: 'good',
  best: 'good',
  worse: 'bad',
  worst: 'bad',
};

/** Candidate base forms for a regular inflected word. Order matters:
 *  the first candidate present in the index wins. */
export function inflectedCandidates(word: string): string[] {
  const w = word.toLowerCase();
  const out: string[] = [];
  const irregular = IRREGULAR_BASE_FORMS[w];
  if (irregular) out.push(irregular);
  if (w.endsWith('ies') && w.length > 3) out.push(`${w.slice(0, -3)}y`);
  if (w.endsWith('ing') && w.length > 4) {
    const stem = w.slice(0, -3);
    out.push(stem); // walking -> walk
    out.push(`${stem}e`); // making -> make
    if (stem.length > 1 && stem[stem.length - 1] === stem[stem.length - 2]) {
      out.push(stem.slice(0, -1)); // running -> run
    }
  }
  if (w.endsWith('ed') && w.length > 3) {
    const stem = w.slice(0, -2);
    out.push(stem); // walked -> walk
    out.push(`${stem}e`); // baked -> bake
    if (stem.length > 1 && stem[stem.length - 1] === stem[stem.length - 2]) {
      out.push(stem.slice(0, -1)); // stopped -> stop
    }
  }
  if (w.endsWith('es') && w.length > 3) out.push(w.slice(0, -2));
  if (w.endsWith('s') && w.length > 2 && !w.endsWith('ss')) out.push(w.slice(0, -1));
  if (w.endsWith('er') && w.length > 3) out.push(w.slice(0, -2));
  if (w.endsWith('est') && w.length > 4) out.push(w.slice(0, -3));
  return [...new Set(out)];
}

/** Resolve an inflected query to its base index entry, if the base
 *  word is in the index. Returns undefined when nothing resolves —
 *  the caller then reports the miss honestly. */
export function resolveInflectedForm(
  query: string,
  index: readonly SearchIndexEntry[],
): SearchIndexEntry | undefined {
  const byWord = new Map(index.map((e) => [e.w.toLowerCase(), e]));
  for (const candidate of inflectedCandidates(query)) {
    const hit = byWord.get(candidate);
    if (hit) return hit;
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

export interface SearchOptions {
  /** Maximum results returned (default 50). */
  limit?: number;
  /** Maximum Levenshtein distance for fuzzy matches (default 2). */
  maxFuzzyDistance?: number;
}

const DEFAULT_LIMIT = 50;

/** Detect a Bangla-script query (native-script search). */
export function isBanglaQuery(query: string): boolean {
  return /[\u0980-\u09FF]/.test(query);
}

/**
 * Search the compact index. Exact matches first, then prefix, suffix,
 * contains, Bangla matches, inflected-form resolution, then fuzzy
 * suggestions. Empty / blank queries return [].
 *
 * The query is never silently changed: a fuzzy or inflected hit carries
 * its kind + detail so the UI can say "showing results for X" honestly.
 */
export function searchDictionaryIndex(
  query: string,
  index: readonly SearchIndexEntry[],
  options: SearchOptions = {},
): SearchResult[] {
  const q = query.trim().toLowerCase();
  if (q === '') return [];
  const limit = options.limit ?? DEFAULT_LIMIT;
  const maxFuzzy = options.maxFuzzyDistance ?? 2;

  const exact: SearchResult[] = [];
  const prefix: SearchResult[] = [];
  const suffix: SearchResult[] = [];
  const contains: SearchResult[] = [];
  const bangla: SearchResult[] = [];
  const seen = new Set<string>();

  for (const entry of index) {
    const w = entry.w.toLowerCase();
    if (w === q) {
      exact.push({ entry, kind: 'exact' });
      seen.add(w);
      continue;
    }
    // Bangla query: match against the Bangla meaning variants.
    if (isBanglaQuery(query)) {
      const variants = entry.bn.split(';').map((v) => v.trim());
      if (variants.some((v) => v === query.trim() || v.startsWith(query.trim()))) {
        bangla.push({ entry, kind: 'bangla' });
        seen.add(w);
      }
      continue;
    }
    if (w.startsWith(q)) {
      prefix.push({ entry, kind: 'prefix' });
      seen.add(w);
    } else if (w.endsWith(q)) {
      suffix.push({ entry, kind: 'suffix' });
      seen.add(w);
    } else if (w.includes(q)) {
      contains.push({ entry, kind: 'contains' });
      seen.add(w);
    }
  }

  const ordered = [...exact, ...prefix, ...suffix, ...contains, ...bangla];
  if (ordered.length >= limit) return ordered.slice(0, limit);

  // Inflected form: "running" -> base "run" (explicit, labelled).
  if (exact.length === 0) {
    const base = resolveInflectedForm(q, index);
    if (base && !seen.has(base.w.toLowerCase())) {
      ordered.push({
        entry: base,
        kind: 'inflected',
        detail: base.w,
      });
      seen.add(base.w.toLowerCase());
    }
  }

  // Fuzzy: closest words by edit distance, only when the direct
  // buckets are thin — these are SUGGESTIONS, never silent rewrites.
  // Ties break by index position (frequency order — see header).
  if (ordered.length < 5) {
    const order = new Map(index.map((e, i) => [e, i]));
    const fuzzy: { entry: SearchIndexEntry; distance: number }[] = [];
    for (const entry of index) {
      const w = entry.w.toLowerCase();
      if (seen.has(w)) continue;
      if (Math.abs(w.length - q.length) > maxFuzzy) continue;
      const d = levenshtein(q, w);
      if (d > 0 && d <= maxFuzzy) fuzzy.push({ entry, distance: d });
    }
    fuzzy.sort(
      (a, b) =>
        a.distance - b.distance ||
        (order.get(a.entry) ?? 0) - (order.get(b.entry) ?? 0),
    );
    for (const f of fuzzy.slice(0, 5)) {
      ordered.push({ entry: f.entry, kind: 'fuzzy', detail: String(f.distance) });
    }
  }

  return ordered.slice(0, limit);
}

/** Misspelling suggestions for a query: closest index words first.
 *  Ties break by index position (frequency order — see header). */
export function spellingSuggestions(
  query: string,
  index: readonly SearchIndexEntry[],
  count = 5,
): { entry: SearchIndexEntry; distance: number }[] {
  const q = query.trim().toLowerCase();
  if (q === '') return [];
  const order = new Map(index.map((e, i) => [e, i]));
  const scored: { entry: SearchIndexEntry; distance: number }[] = [];
  for (const entry of index) {
    const w = entry.w.toLowerCase();
    if (w === q) continue;
    if (Math.abs(w.length - q.length) > 2) continue;
    const d = levenshtein(q, w);
    if (d > 0 && d <= 2) scored.push({ entry, distance: d });
  }
  scored.sort(
    (a, b) =>
      a.distance - b.distance ||
      (order.get(a.entry) ?? 0) - (order.get(b.entry) ?? 0),
  );
  return scored.slice(0, count);
}

/**
 * Guidance for a query with no direct hit. Never fabricates an entry:
 * every bucket is either a real index word or honestly empty.
 */
export function noResultGuidance(
  query: string,
  index: readonly SearchIndexEntry[],
): NoResultGuidance {
  const q = query.trim().toLowerCase();
  const inflectedBase = q ? resolveInflectedForm(q, index) : undefined;
  const corrections = q ? spellingSuggestions(q, index, 5) : [];
  const related: SearchIndexEntry[] = [];
  if (q.length >= 2) {
    for (const entry of index) {
      const w = entry.w.toLowerCase();
      if (w.includes(q) || q.includes(w)) related.push(entry);
      if (related.length >= 8) break;
    }
  }
  return {
    altSpellings: [], // No alt-spelling data exists yet — honestly empty.
    inflectedBase,
    related,
    corrections,
  };
}
