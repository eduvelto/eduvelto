// Eduvelto — My Vocabulary store (Master Spec).
//
// Login-gated sync (consistent with the site's login rules) with a
// LOCAL fallback for guests, clearly labelled in the UI. This module
// is the LOCAL store + pure spaced-repetition / quiz logic only —
// Firestore sync lives in dictionaryVocabSync.ts so this module stays
// pure and unit-testable in node (no firebase import here).
//
// Spaced repetition: a small SM-2-style scheduler. `grade` is 0–5
// (0 = forgot completely, 5 = recalled easily). Intervals grow only
// on successful recall; a failed recall resets the card to day 1.

export interface VocabCard {
  word: string;
  /** Custom lists the word belongs to, e.g. ['exam', 'favourites']. */
  lists: string[];
  /** Marked "Learned" by the user. */
  learned: boolean;
  /** SM-2 ease factor (starts 2.5, floor 1.3). */
  ease: number;
  /** Current interval in days. */
  intervalDays: number;
  /** Consecutive successful recalls. */
  repetitions: number;
  /** ISO date the card is next due (YYYY-MM-DD). */
  nextReview: string;
  /** ISO date the word was saved. */
  savedAt: string;
}

export interface VocabStore {
  version: 1;
  cards: Record<string, VocabCard>;
  lists: string[];
}

export const VOCAB_STORAGE_KEY = 'eduvelto-dict-vocab-v1';

export function emptyVocabStore(): VocabStore {
  return { version: 1, cards: {}, lists: [] };
}

export function todayIso(from = new Date()): string {
  const y = from.getFullYear();
  const m = String(from.getMonth() + 1).padStart(2, '0');
  const d = String(from.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d + days);
  return todayIso(date);
}

/** A fresh card for a newly saved word (due today). */
export function newVocabCard(word: string, today = todayIso()): VocabCard {
  return {
    word,
    lists: [],
    learned: false,
    ease: 2.5,
    intervalDays: 0,
    repetitions: 0,
    nextReview: today,
    savedAt: today,
  };
}

/**
 * SM-2-style review step. Grade 0–2 = failed recall (reset);
 * 3–5 = success (interval grows). Returns the updated card.
 * Pure — the caller persists the store.
 */
export function reviewVocabCard(card: VocabCard, grade: number, today = todayIso()): VocabCard {
  const g = Math.max(0, Math.min(5, Math.round(grade)));
  if (g < 3) {
    return { ...card, repetitions: 0, intervalDays: 1, nextReview: addDaysIso(today, 1) };
  }
  const ease = Math.max(1.3, card.ease + (0.1 - (5 - g) * (0.08 + (5 - g) * 0.02)));
  const repetitions = card.repetitions + 1;
  let intervalDays: number;
  if (repetitions === 1) intervalDays = 1;
  else if (repetitions === 2) intervalDays = 6;
  else intervalDays = Math.max(1, Math.round(card.intervalDays * ease));
  return {
    ...card,
    ease,
    repetitions,
    intervalDays,
    nextReview: addDaysIso(today, intervalDays),
  };
}

/** Cards due for review on or before `today`, soonest first. */
export function dueVocabCards(store: VocabStore, today = todayIso()): VocabCard[] {
  return Object.values(store.cards)
    .filter((c) => c.nextReview <= today)
    .sort((a, b) => a.nextReview.localeCompare(b.nextReview) || a.word.localeCompare(b.word));
}

/** Save / remove / toggle helpers (pure — return a new store). */
export function saveVocabWord(store: VocabStore, word: string, today = todayIso()): VocabStore {
  const w = word.trim().toLowerCase();
  if (!w || store.cards[w]) return store;
  return { ...store, cards: { ...store.cards, [w]: newVocabCard(w, today) } };
}

export function removeVocabWord(store: VocabStore, word: string): VocabStore {
  const w = word.trim().toLowerCase();
  if (!store.cards[w]) return store;
  const cards = { ...store.cards };
  delete cards[w];
  return { ...store, cards };
}

export function toggleVocabLearned(store: VocabStore, word: string): VocabStore {
  const w = word.trim().toLowerCase();
  const card = store.cards[w];
  if (!card) return store;
  return { ...store, cards: { ...store.cards, [w]: { ...card, learned: !card.learned } } };
}

export function addVocabToList(store: VocabStore, word: string, list: string): VocabStore {
  const w = word.trim().toLowerCase();
  const name = list.trim();
  const card = store.cards[w];
  if (!card || !name || card.lists.includes(name)) return store;
  return {
    ...store,
    cards: { ...store.cards, [w]: { ...card, lists: [...card.lists, name] } },
    lists: store.lists.includes(name) ? store.lists : [...store.lists, name],
  };
}

/** Remove a word from one custom list (the card itself stays saved). */
export function removeVocabFromList(store: VocabStore, word: string, list: string): VocabStore {
  const w = word.trim().toLowerCase();
  const name = list.trim();
  const card = store.cards[w];
  if (!card || !card.lists.includes(name)) return store;
  return {
    ...store,
    cards: { ...store.cards, [w]: { ...card, lists: card.lists.filter((l) => l !== name) } },
  };
}

/** Load / save the local (guest) store. Safe in node (no window). */
export function loadLocalVocabStore(): VocabStore {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return emptyVocabStore();
    const raw = window.localStorage.getItem(VOCAB_STORAGE_KEY);
    if (!raw) return emptyVocabStore();
    const parsed = JSON.parse(raw) as VocabStore;
    if (parsed.version !== 1 || typeof parsed.cards !== 'object') return emptyVocabStore();
    return parsed;
  } catch {
    return emptyVocabStore();
  }
}

export function saveLocalVocabStore(store: VocabStore): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(VOCAB_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Storage full / unavailable — the page keeps working in memory.
  }
}

// ---------------------------------------------------------------------------
// Quiz builders (from real seed entries — never invented options)
// ---------------------------------------------------------------------------

export interface VocabQuizQuestion {
  word: string;
  /** Correct Bangla meaning. */
  answer: string;
  /** Four options: the answer + 3 distractors from other real entries. */
  options: string[];
}

/** Build a "pick the Bangla meaning" quiz. `entries` are real seed
 *  words ({w, bn}); distractors come from other real entries only.
 *  Deterministic given the inputs (no Math.random — stable for tests
 *  and for re-rendering the same quiz). */
export function buildMeaningQuiz(
  entries: readonly { w: string; bn: string }[],
  count: number,
): VocabQuizQuestion[] {
  const pool = entries.filter((e) => e.w && e.bn);
  if (pool.length < 4) return [];
  const picked = pool.slice(0, Math.min(count, pool.length));
  return picked.map((entry, i) => {
    const correct = entry.bn.split(';')[0].trim();
    const distractors: string[] = [];
    for (let k = 1; distractors.length < 3 && k < pool.length; k++) {
      const other = pool[(i + k) % pool.length].bn.split(';')[0].trim();
      if (other && other !== correct && !distractors.includes(other)) {
        distractors.push(other);
      }
    }
    // Rotate the correct answer's position deterministically.
    const options = [...distractors];
    options.splice(i % 4, 0, correct);
    return { word: entry.w, answer: correct, options: options.slice(0, 4) };
  });
}
