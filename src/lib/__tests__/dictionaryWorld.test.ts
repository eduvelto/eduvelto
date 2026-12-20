// Eduvelto — World Dictionary tests (Master Spec, Worker B3, 30 Nov 2026).
//
// Covers the data model, the search engine (exact / partial / fuzzy /
// inflected-form / no-result), the translator, Word of the Day,
// My Vocabulary (spaced repetition + quiz), history, and the
// status-labelling rule: an unreviewed entry NEVER renders a
// "verified" badge.
//
// Pure node tests (no jsdom — same pattern as dictionary.test.ts):
// the badge check renders VerificationBadge with renderToString.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import {
  DICTIONARY_WORDS,
  dictionaryWordBySlug,
} from '../dictionary';
import SEARCH_INDEX from '../dictionary/search-index.json';
import VERIFICATION_BATCH_01 from '../dictionary/verification-batch-01.json';
import VERIFICATION_BATCH_02 from '../dictionary/verification-batch-02.json';
import VERIFICATION_BATCH_03 from '../dictionary/verification-batch-03.json';
import VERIFICATION_BATCH_04 from '../dictionary/verification-batch-04.json';
import VERIFICATION_BATCH_05 from '../dictionary/verification-batch-05.json';
import VERIFICATION_BATCH_07 from '../dictionary/verification-batch-07.json';
import SYNONYMS_BATCH_01 from '../dictionary/synonyms-batch-01.json';
import SYNONYMS_BATCH_02 from '../dictionary/synonyms-batch-02.json';
import CEFR_BATCH_01 from '../dictionary/cefr-batch-01.json';
import CEFR_BATCH_02 from '../dictionary/cefr-batch-02.json';
import CEFR_BATCH_03 from '../dictionary/cefr-batch-03.json';
import {
  CEFR_LEVELS,
  CEFR_LEVEL_COUNTS,
  CEFR_RECORD_COUNT,
  cefrRecordFor,
  type CefrLevel,
  type CefrRecord,
} from '../dictionaryCefr';
import IDIOMS_STARTER from '../dictionary/idioms-starter.json';
import {
  DICTIONARY_LANGUAGES,
  DICTIONARY_SEED_COUNT,
  DICTIONARY_TABS,
  SPECIALIZED_DICTIONARIES,
  VERIFICATION_STATUS_LABEL,
  VERIFIED_BATCH_01_COUNT,
  VERIFIED_BATCH_02_COUNT,
  VERIFIED_BATCH_03_COUNT,
  VERIFIED_BATCH_04_COUNT,
  VERIFIED_BATCH_05_COUNT,
  VERIFIED_BATCH_06_COUNT,
  VERIFIED_BATCH_07_COUNT,
  VERIFIED_COUNT,
  verificationRecordFor,
  verificationStatusFor,
  worldEntryFromSeed,
} from '../dictionaryWorld';
import {
  levenshtein,
  noResultGuidance,
  resolveInflectedForm,
  searchDictionaryIndex,
  spellingSuggestions,
  type SearchIndexEntry,
} from '../dictionarySearch';
import {
  isPairLive,
  translatePhrase,
  translateWord,
} from '../dictionaryTranslator';
import {
  isoDateForOffset,
  wordOfDayIndex,
  wordOfDayIndexForDate,
} from '../dictionaryWordOfDay';
import {
  buildMeaningQuiz,
  dueVocabCards,
  emptyVocabStore,
  newVocabCard,
  removeVocabWord,
  reviewVocabCard,
  saveVocabWord,
  toggleVocabLearned,
} from '../dictionaryVocab';
import { recordHistoryEntry } from '../dictionaryHistory';
import {
  synonymRecordFor,
  VERIFIED_SYNONYM_COUNT,
} from '../dictionarySynonyms';
import {
  ACADEMIC_STARTER_WORDS,
  ACADEMIC_WORD_GROUPS,
} from '../dictionaryAcademic';
import {
  DICTIONARY_POS_LABELS as PATHS_POS_LABELS,
  dictionaryPosLabel as pathsPosLabel,
  dictionarySlug as pathsSlug,
  dictionaryWordPath as pathsWordPath,
} from '../dictionaryPaths';
import {
  DICTIONARY_POS_LABELS,
  dictionarySlug,
  dictionaryWordPath,
} from '../dictionary';

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

const INDEX = SEARCH_INDEX as unknown as readonly SearchIndexEntry[];

type Lang = 'bn' | 'en';

function setupWindow(lang: Lang) {
  (globalThis as unknown as { window: unknown }).window = {
    location: { pathname: `/${lang}`, search: '', href: `https://eduvelto.com/${lang}` },
    localStorage: { getItem: () => null, setItem: () => {} },
    history: { replaceState: () => {} },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
  };
}

afterEach(() => {
  delete (globalThis as unknown as { window?: unknown }).window;
  delete (globalThis as unknown as { document?: unknown }).document;
});

async function renderBadge(lang: Lang, status: 'unreviewed' | 'verified' | 'flagged'): Promise<string> {
  setupWindow(lang);
  vi.resetModules();
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { VerificationBadge } = await import('../../components/dictionary/VerificationBadge');
  return renderToString(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(VerificationBadge, { status }),
    ),
  );
}

describe('data model (36-field entry + verification status)', () => {
  it('adapts a seed entry without inventing fields', () => {
    const seed = dictionaryWordBySlug('book');
    expect(seed).toBeDefined();
    const entry = worldEntryFromSeed(seed!);
    expect(entry.headword).toBe('book');
    expect(entry.slug).toBe('book');
    expect(entry.meanings).toHaveLength(1);
    expect(entry.meanings[0].def).toBe(seed!.def);
    expect(entry.meanings[0].bn).toBe(seed!.bn);
    expect(entry.ipa).toBe(seed!.ipa);
    // No field the seed does not carry is ever filled in.
    expect(entry.etymology).toBeUndefined();
    expect(entry.synonyms).toBeUndefined();
    expect(entry.antonyms).toBeUndefined();
    expect(entry.syllables).toBeUndefined();
    expect(entry.frequency).toBeUndefined();
    expect(entry.sources.length).toBeGreaterThanOrEqual(1);
  });

  it('defaults every seed word to unreviewed unless a batch record exists', () => {
    const verifiedWords = new Set([
      ...(VERIFICATION_BATCH_01 as unknown as { w: string }[]).map((r) => r.w),
      ...(VERIFICATION_BATCH_02 as unknown as { w: string }[]).map((r) => r.w),
    ]);
    for (const word of DICTIONARY_WORDS.slice(0, 200)) {
      const status = verificationStatusFor(word.w);
      if (verifiedWords.has(word.w)) expect(status).toBe('verified');
      else expect(status).toBe('unreviewed');
    }
  });

  it('verification batch count matches the overlay file exactly', () => {
    expect(VERIFIED_BATCH_01_COUNT).toBe(
      (VERIFICATION_BATCH_01 as unknown[]).length,
    );
    for (const record of VERIFICATION_BATCH_01 as unknown as {
      w: string;
      status: string;
      source: string;
      checked: string[];
      checkedAt: string;
    }[]) {
      expect(record.status).toBe('verified');
      expect(record.source.length).toBeGreaterThan(0);
      expect(record.checked).toContain('definition');
      expect(record.checked).toContain('bangla-meaning');
      expect(record.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(verificationRecordFor(record.w)?.w).toBe(record.w);
    }
  });

  it('verification batch 02 covers seed words 17–100 with no overlap', () => {
    // Batch 02 (30 Nov 2026) verified the next 84 seed words, so the
    // honest verified total becomes 16 + 84 = 100 (before batch 03).
    expect(VERIFIED_BATCH_02_COUNT).toBe(
      (VERIFICATION_BATCH_02 as unknown[]).length,
    );
    expect(VERIFIED_BATCH_02_COUNT).toBe(84);
    expect(VERIFIED_COUNT).toBe(
      VERIFIED_BATCH_01_COUNT +
        VERIFIED_BATCH_02_COUNT +
        VERIFIED_BATCH_03_COUNT +
        VERIFIED_BATCH_04_COUNT +
        VERIFIED_BATCH_05_COUNT +
        VERIFIED_BATCH_06_COUNT +
        VERIFIED_BATCH_07_COUNT,
    );
    expect(VERIFIED_COUNT).toBe(498);
    const batch01Words = new Set(
      (VERIFICATION_BATCH_01 as unknown as { w: string }[]).map((r) => r.w),
    );
    const batch02Words = (VERIFICATION_BATCH_02 as unknown as {
      w: string;
      status: string;
      source: string;
      checked: string[];
      checkedAt: string;
    }[]).map((r) => r.w);
    expect(new Set(batch02Words).size).toBe(batch02Words.length);
    for (const word of batch02Words) {
      expect(batch01Words.has(word)).toBe(false);
    }
    // Batch 02 is the seed's positions 17–100, in file order.
    expect(batch02Words).toEqual(
      DICTIONARY_WORDS.slice(16, 100).map((e) => e.w),
    );
    for (const record of VERIFICATION_BATCH_02 as unknown as {
      w: string;
      status: string;
      source: string;
      checked: string[];
      checkedAt: string;
    }[]) {
      expect(record.status).toBe('verified');
      expect(record.source.length).toBeGreaterThan(0);
      expect(record.checked).toContain('definition');
      expect(record.checked).toContain('bangla-meaning');
      expect(record.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(verificationRecordFor(record.w)?.w).toBe(record.w);
      expect(verificationStatusFor(record.w)).toBe('verified');
    }
  });

  it('verification batch 03 covers batch-02 words, 2-source bar, no overlap', () => {
    // Batch 03 (1 Dec 2026) verified 304 batch-02 words under the
    // 2-source bar (Oxford 5000 headword + Open English WordNet 2025 +
    // English Wiktionary agreeing). Batch 04 (1 Dec 2026) verified 9
    // batch-03 NGSL words under the same bar. Batch 05 (1 Dec 2026)
    // verified 28 batch-04 NAWL words under the same bar. Batch 06
    // (1 Dec 2026) verified 34 batch-05 COCA words under the same bar.
    // Batch 07 (1 Dec 2026) verified 23 batch-06 BNC words under the
    // same bar.
    // Honest verified total becomes 16 + 84 + 304 + 9 + 28 + 34 + 23 = 498.
    // Every record
    // names the dictionaries that agreed, so the claim is auditable
    // (owner rule, 1 Dec 2026).
    expect(VERIFIED_BATCH_03_COUNT).toBe(
      (VERIFICATION_BATCH_03 as unknown[]).length,
    );
    expect(VERIFIED_BATCH_03_COUNT).toBe(304);
    expect(VERIFIED_BATCH_04_COUNT).toBe(
      (VERIFICATION_BATCH_04 as unknown[]).length,
    );
    expect(VERIFIED_BATCH_04_COUNT).toBe(9);
    expect(VERIFIED_BATCH_05_COUNT).toBe(
      (VERIFICATION_BATCH_05 as unknown[]).length,
    );
    expect(VERIFIED_BATCH_05_COUNT).toBe(28);
    expect(VERIFIED_BATCH_07_COUNT).toBe(
      (VERIFICATION_BATCH_07 as unknown[]).length,
    );
    expect(VERIFIED_BATCH_07_COUNT).toBe(23);
    const earlierWords = new Set([
      ...(VERIFICATION_BATCH_01 as unknown as { w: string }[]).map((r) => r.w),
      ...(VERIFICATION_BATCH_02 as unknown as { w: string }[]).map((r) => r.w),
    ]);
    const batch03Words = (
      VERIFICATION_BATCH_03 as unknown as { w: string }[]
    ).map((r) => r.w);
    expect(new Set(batch03Words).size).toBe(batch03Words.length);
    for (const word of batch03Words) {
      expect(earlierWords.has(word)).toBe(false);
    }
    for (const record of VERIFICATION_BATCH_03 as unknown as {
      w: string;
      status: string;
      sources?: string[];
      source: string;
      checked: string[];
      checkedAt: string;
    }[]) {
      expect(record.status).toBe('verified');
      expect(record.source.length).toBeGreaterThan(0);
      // Auditability: at least 2 independent dictionaries agreed.
      expect(Array.isArray(record.sources)).toBe(true);
      expect((record.sources ?? []).length).toBeGreaterThanOrEqual(2);
      expect(record.checked).toContain('definition');
      expect(record.checked).toContain('bangla-meaning');
      expect(record.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(verificationRecordFor(record.w)?.w).toBe(record.w);
      expect(verificationStatusFor(record.w)).toBe('verified');
      expect(
        verificationRecordFor(record.w)?.sources?.length,
      ).toBeGreaterThanOrEqual(2);
    }
  });

  it('has 12 tabs, 20 specialized dictionaries, 11 languages (EN+BN live)', () => {
    expect(DICTIONARY_TABS).toHaveLength(12);
    expect(new Set(DICTIONARY_TABS.map((t) => t.id)).size).toBe(12);
    expect(SPECIALIZED_DICTIONARIES).toHaveLength(20);
    expect(DICTIONARY_LANGUAGES).toHaveLength(11);
    const live = DICTIONARY_LANGUAGES.filter((l) => l.status === 'live').map((l) => l.code);
    expect(live).toEqual(['en', 'bn']);
    expect(DICTIONARY_SEED_COUNT).toBe(6865);
  });

  it('the history tab does not shadow the word page for "history"', () => {
    const historyTab = DICTIONARY_TABS.find((t) => t.id === 'history');
    expect(historyTab?.path).not.toBe('/dictionary/history');
    expect(dictionaryWordBySlug('history')).toBeDefined();
  });

  it('the moved tabs do not shadow the word pages for "academic", "specialized", "submit" (batch 03)', () => {
    const academicTab = DICTIONARY_TABS.find((t) => t.id === 'academic');
    expect(academicTab?.path).toBe('/dictionary/academic-dictionary');
    const specializedTab = DICTIONARY_TABS.find((t) => t.id === 'specialized');
    expect(specializedTab?.path).toBe('/dictionary/specialized-dictionaries');
    for (const word of ['academic', 'specialized', 'submit']) {
      expect(dictionaryWordBySlug(word)).toBeDefined();
    }
  });
});

describe('status labelling — unreviewed NEVER renders "verified"', () => {
  it('the unreviewed label contains no "Verified" text', () => {
    const label = VERIFICATION_STATUS_LABEL.unreviewed;
    expect(label.en).not.toContain('Verified');
    expect(label.bn).not.toContain('যাচাইকৃত');
    // AdSense fix (1 Dec 2026): the "AI-খসড়া" self-label is reworded
    // to neutral human-verification-in-progress wording.
    expect(label.en).toBe('Human verification in progress');
    expect(label.bn).toBe('মানুষের যাচাই চলছে');
  });

  it('renders the unreviewed badge without "Verified" (bn + en)', async () => {
    for (const lang of ['bn', 'en'] as const) {
      const html = await renderBadge(lang, 'unreviewed');
      expect(html).not.toContain('Verified');
      expect(html).not.toContain('যাচাইকৃত');
    }
  });

  it('renders the verified badge only for verified status', async () => {
    const html = await renderBadge('en', 'verified');
    expect(html).toContain('Verified');
    const flagged = await renderBadge('en', 'flagged');
    expect(flagged).not.toContain('Verified');
  });
});

describe('compact search index', () => {
  it('holds 6,795 entries with unique slugs, matching the seed', () => {
    expect(INDEX).toHaveLength(6865);
    expect(new Set(INDEX.map((e) => e.slug)).size).toBe(6865);
    const seedWords = new Set(DICTIONARY_WORDS.map((e) => e.w));
    for (const entry of INDEX) {
      expect(seedWords.has(entry.w)).toBe(true);
      expect(entry.bn.length).toBeGreaterThan(0);
    }
  });
});

describe('search engine', () => {
  it('exact matches come first', () => {
    const results = searchDictionaryIndex('book', INDEX);
    expect(results[0].entry.w).toBe('book');
    expect(results[0].kind).toBe('exact');
  });

  it('prefix matches follow exact, then contains', () => {
    const results = searchDictionaryIndex('bo', INDEX);
    expect(results.length).toBeGreaterThan(1);
    expect(results[0].kind).toBe('prefix');
    // The search is case-insensitive, so capitalised headwords (Bob,
    // batch 06) match too — compare lowercased.
    expect(
      results.every(
        (r) =>
          r.entry.w.toLowerCase().startsWith('bo') ||
          r.entry.w.toLowerCase().includes('bo'),
      ),
    ).toBe(true);
  });

  it('suffix and contains matches work', () => {
    const results = searchDictionaryIndex('ing', INDEX);
    expect(results.some((r) => r.kind === 'suffix' || r.kind === 'contains')).toBe(true);
  });

  it('Bangla queries match the Bangla field', () => {
    const results = searchDictionaryIndex('বই', INDEX);
    expect(results.some((r) => r.entry.w === 'book' && r.kind === 'bangla')).toBe(true);
  });

  it('inflected forms resolve to the base word, labelled (never silently changed)', () => {
    // 'runs' (3rd person) is not a headword, so it resolves to 'run'.
    // ('running' IS a headword since batch 02, so it matches exactly.)
    expect(resolveInflectedForm('runs', INDEX)?.w).toBe('run');
    expect(resolveInflectedForm('books', INDEX)?.w).toBe('book');
    expect(resolveInflectedForm('went', INDEX)?.w).toBe('go');
    expect(resolveInflectedForm('children', INDEX)?.w).toBe('child');
    const results = searchDictionaryIndex('runs', INDEX);
    const inflected = results.find((r) => r.kind === 'inflected');
    expect(inflected?.entry.w).toBe('run');
    expect(inflected?.detail).toBe('run');
  });

  it('misspellings yield fuzzy suggestions, not silent rewrites', () => {
    expect(levenshtein('bok', 'book')).toBe(1);
    const suggestions = spellingSuggestions('bok', INDEX);
    expect(suggestions[0].entry.w).toBe('book');
    expect(suggestions[0].distance).toBe(1);
    const results = searchDictionaryIndex('bok', INDEX);
    expect(results.some((r) => r.kind === 'fuzzy' && r.entry.w === 'book')).toBe(true);
  });

  it('blank queries return nothing; unknown words return nothing', () => {
    expect(searchDictionaryIndex('', INDEX)).toEqual([]);
    expect(searchDictionaryIndex('   ', INDEX)).toEqual([]);
    expect(searchDictionaryIndex('zzzzz', INDEX)).toEqual([]);
  });

  it('no-result guidance never fabricates an entry', () => {
    const guidance = noResultGuidance('zzzzz', INDEX);
    expect(guidance.inflectedBase).toBeUndefined();
    expect(guidance.related).toEqual([]);
    expect(guidance.corrections).toEqual([]);
    expect(guidance.altSpellings).toEqual([]);
    const near = noResultGuidance('runing', INDEX);
    expect(near.inflectedBase?.w).toBe('run');
  });
});

describe('translator (EN↔BN live)', () => {
  const entries = DICTIONARY_WORDS;

  it('translates EN→BN with all recorded variants', () => {
    const result = translateWord('book', 'en-bn', entries);
    expect(result.found).toBe(true);
    expect(result.translations).toContain('বই');
    expect(result.slug).toBe('book');
    expect(result.example).toBeTruthy();
  });

  it('translates BN→EN', () => {
    const result = translateWord('বই', 'bn-en', entries);
    expect(result.found).toBe(true);
    expect(result.translations).toContain('book');
  });

  it('marks untranslated words instead of guessing', () => {
    const result = translatePhrase('book zzzzz', 'en-bn', entries);
    expect(result.complete).toBe(false);
    expect(result.untranslated).toEqual(['zzzzz']);
    expect(result.words[0].found).toBe(true);
  });

  it('only EN↔BN is live; other pairs are coming', () => {
    expect(isPairLive('en', 'bn')).toBe(true);
    expect(isPairLive('bn', 'en')).toBe(true);
    expect(isPairLive('en', 'ar')).toBe(false);
    expect(isPairLive('en', 'hi')).toBe(false);
    expect(isPairLive('en', 'en')).toBe(false);
  });
});

describe('word of the day', () => {
  it('is deterministic per date and inside the pool', () => {
    const d = new Date(2026, 10, 30);
    const a = wordOfDayIndexForDate(d, 1000);
    const b = wordOfDayIndexForDate(new Date(2026, 10, 30), 1000);
    expect(a).toBe(b);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(1000);
    expect(wordOfDayIndex(0, 1000)).toBeGreaterThanOrEqual(0);
  });

  it('yesterday and today differ (in the pool)', () => {
    const today = wordOfDayIndexForDate(new Date(2026, 10, 30), 1000);
    const yesterday = wordOfDayIndexForDate(new Date(2026, 10, 29), 1000);
    expect(today).not.toBe(yesterday);
    expect(isoDateForOffset(0, new Date(2026, 10, 30))).toBe('2026-11-30');
    expect(isoDateForOffset(-1, new Date(2026, 10, 30))).toBe('2026-11-29');
  });
});

describe('my vocabulary (local store + spaced repetition)', () => {
  it('saves, toggles learned, and removes words', () => {
    let store = emptyVocabStore();
    store = saveVocabWord(store, 'book');
    expect(store.cards.book).toBeDefined();
    expect(store.cards.book.learned).toBe(false);
    store = toggleVocabLearned(store, 'book');
    expect(store.cards.book.learned).toBe(true);
    store = removeVocabWord(store, 'book');
    expect(store.cards.book).toBeUndefined();
  });

  it('failed recall resets the card; easy recall grows the interval', () => {
    const card = newVocabCard('book', '2026-11-30');
    const failed = reviewVocabCard(card, 0, '2026-11-30');
    expect(failed.repetitions).toBe(0);
    expect(failed.intervalDays).toBe(1);
    expect(failed.nextReview).toBe('2026-12-01');
    const first = reviewVocabCard(card, 5, '2026-11-30');
    expect(first.repetitions).toBe(1);
    expect(first.intervalDays).toBe(1);
    const second = reviewVocabCard(first, 5, '2026-12-01');
    expect(second.intervalDays).toBe(6);
    const third = reviewVocabCard(second, 5, '2026-12-07');
    expect(third.intervalDays).toBeGreaterThan(6);
  });

  it('due cards are only those due on or before today', () => {
    let store = emptyVocabStore();
    store = saveVocabWord(store, 'book', '2026-11-30');
    store = saveVocabWord(store, 'water', '2026-11-30');
    const reviewed = reviewVocabCard(store.cards.water, 5, '2026-11-30');
    store = { ...store, cards: { ...store.cards, water: { ...reviewed, nextReview: '2026-12-20' } } };
    const due = dueVocabCards(store, '2026-11-30');
    expect(due.map((c) => c.word)).toEqual(['book']);
  });

  it('quiz options come from real entries and always include the answer', () => {
    const questions = buildMeaningQuiz(DICTIONARY_WORDS.slice(0, 10), 5);
    expect(questions).toHaveLength(5);
    for (const q of questions) {
      expect(q.options).toHaveLength(4);
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(4);
    }
  });
});

describe('word history', () => {
  it('records newest-first, de-duplicated, capped at 100', () => {
    let history = recordHistoryEntry([], 'book', '2026-11-30T00:00:00.000Z');
    history = recordHistoryEntry(history, 'water', '2026-11-30T00:01:00.000Z');
    history = recordHistoryEntry(history, 'book', '2026-11-30T00:02:00.000Z');
    expect(history.map((h) => h.word)).toEqual(['book', 'water']);
    let long = history;
    for (let i = 0; i < 150; i++) long = recordHistoryEntry(long, `word${i}`);
    expect(long.length).toBe(100);
  });
});

describe('split-safe paths (no whole-DB load)', () => {
  it('dictionaryPaths slug/path/labels match B2 canonicals exactly', () => {
    for (const word of DICTIONARY_WORDS.slice(0, 100)) {
      expect(pathsSlug(word.w)).toBe(dictionarySlug(word.w));
      expect(pathsWordPath(word.w)).toBe(dictionaryWordPath(word.w));
    }
    expect(pathsSlug('Word Of The Day')).toBe('word-of-the-day');
    expect(pathsSlug("  don't ")).toBe('dont');
    expect(pathsWordPath('book')).toBe('/dictionary/book');
    expect(PATHS_POS_LABELS).toEqual(DICTIONARY_POS_LABELS);
    for (const pos of Object.keys(DICTIONARY_POS_LABELS)) {
      expect(pathsPosLabel(pos, 'bn')).toBe(DICTIONARY_POS_LABELS[pos].bn);
      expect(pathsPosLabel(pos, 'en')).toBe(DICTIONARY_POS_LABELS[pos].en);
    }
    expect(pathsPosLabel('unknown-pos', 'en')).toBe('unknown-pos');
  });
});

describe('synonyms & academic starters', () => {
  it('synonym records exist only in the verified overlay', () => {
    // Merged count (batch 01 + batch 02, 7 Dec 2026, item H):
    // 427 + 1,751 = 2,178 records.
    expect(VERIFIED_SYNONYM_COUNT).toBe(2180);
    // +2 verified in batch 155 (whichever/thou, 19 Dec 2026).
    expect(VERIFIED_SYNONYM_COUNT).toBe(
      (SYNONYMS_BATCH_01 as unknown[]).length +
        (SYNONYMS_BATCH_02 as unknown[]).length +
        2,
    );
    // 'the' has no WordNet entry at all, so it can never gain a record.
    expect(synonymRecordFor('the')).toBeUndefined();
    // Step 1 build (30 Nov 2026, WordNet + Wiktionary 2-source):
    // 427 records — 335 words with verified synonyms, 168 with verified
    // antonyms, 573 words honestly empty. Counts updated 20 Dec 2026
    // after the core-draft apply corrected wrong-sense synonyms/antonyms:
    // 326 with synonyms, 164 with antonyms. Phrase synonyms (e.g.
    // 'day off') are allowed by the item regex below.
    const batch = SYNONYMS_BATCH_01 as unknown as {
      w: string;
      synonyms: string[];
      antonyms: string[];
      source: string;
      checkedAt: string;
    }[];
    expect(batch.filter((r) => r.synonyms.length > 0).length).toBe(326);
    expect(batch.filter((r) => r.antonyms.length > 0).length).toBe(164);
    // 44 records honestly have neither after the 20 Dec 2026 correction
    // (wrong-sense synonyms removed, no true synonym/antonym).
    expect(batch.filter((r) => r.synonyms.length + r.antonyms.length === 0).length).toBe(44);
    for (const record of batch) {
      expect(record.source.length).toBeGreaterThan(0);
      expect(record.source).toContain('WordNet');
      expect(record.source).toContain('Wiktionary');
      expect(record.checkedAt).toBe('2026-11-30');
      expect(record.synonyms.length).toBeLessThanOrEqual(8);
      expect(record.antonyms.length).toBeLessThanOrEqual(4);
      expect(synonymRecordFor(record.w)?.w).toBe(record.w);
      for (const x of [...record.synonyms, ...record.antonyms]) {
        expect(x).toMatch(/^[a-z][a-z -]*$/);
        expect(x.toLowerCase()).not.toBe(record.w.toLowerCase());
      }
      expect(new Set(record.synonyms).size).toBe(record.synonyms.length);
      expect(new Set(record.antonyms).size).toBe(record.antonyms.length);
    }
  });

  it('synonyms batch 02 (7 Dec 2026, item H): 1,751 records for batches 02–06', () => {
    // Same 2-source rule (WordNet + Wiktionary, forward + reverse);
    // 2,083 verified synonym pairs + 526 antonym pairs;
    // 4,044 words honestly empty.
    const batch = SYNONYMS_BATCH_02 as unknown as {
      w: string;
      synonyms: string[];
      antonyms: string[];
      source: string;
      checkedAt: string;
    }[];
    expect(batch).toHaveLength(1751);
    expect(batch.filter((r) => r.synonyms.length > 0).length).toBe(1397);
    expect(batch.filter((r) => r.antonyms.length > 0).length).toBe(498); // 503 -> 498, 20 Dec 2026 core-draft apply
    expect(batch.filter((r) => r.synonyms.length + r.antonyms.length === 0).length).toBe(31);
    expect(new Set(batch.map((r) => r.w)).size).toBe(1751);
    const seed = new Set(DICTIONARY_WORDS.map((e) => e.w));
    for (const record of batch) {
      expect(seed.has(record.w)).toBe(true);
      expect(record.source).toContain('WordNet');
      expect(record.source).toContain('Wiktionary');
      expect(record.checkedAt).toBe('2026-12-07');
      expect(record.synonyms.length).toBeLessThanOrEqual(8);
      expect(record.antonyms.length).toBeLessThanOrEqual(4);
      expect(synonymRecordFor(record.w)?.w).toBe(record.w);
      for (const x of [...record.synonyms, ...record.antonyms]) {
        expect(x).toMatch(/^[a-z][a-z -]*$/);
        expect(x.toLowerCase()).not.toBe(record.w.toLowerCase());
      }
      expect(new Set(record.synonyms).size).toBe(record.synonyms.length);
      expect(new Set(record.antonyms).size).toBe(record.antonyms.length);
    }
    // Spot-check: 'Asian' gains 'asiatic' (WordNet + Wiktionary).
    expect(synonymRecordFor('asian')?.synonyms).toContain('asiatic');
  });

  it('every academic starter word is really in the seed pool', () => {
    const seed = new Set(DICTIONARY_WORDS.map((e) => e.w));
    expect(ACADEMIC_STARTER_WORDS.length).toBeGreaterThan(50);
    for (const word of ACADEMIC_STARTER_WORDS) {
      expect(seed.has(word)).toBe(true);
    }
    expect(ACADEMIC_WORD_GROUPS.length).toBe(6);
  });

  it('idiom starter set is complete and original', () => {
    const idioms = IDIOMS_STARTER as unknown as {
      idiom: string;
      meaning: string;
      bn: string;
      example: string;
    }[];
    expect(idioms.length).toBe(12);
    for (const idiom of idioms) {
      expect(idiom.idiom.length).toBeGreaterThan(0);
      expect(idiom.meaning.length).toBeGreaterThan(0);
      expect(idiom.bn.length).toBeGreaterThan(0);
      expect(idiom.example.length).toBeGreaterThan(0);
    }
    expect(new Set(idioms.map((i) => i.idiom)).size).toBe(12);
  });
});

describe('CEFR levels (Step 2)', () => {
  it('overlay counts match the 2-source build (1 Dec 2026)', () => {
    // Oxford 5000 + CEFR-J 1.5 + Octanove C1/C2; a level is recorded
    // only when two lists agree, or by Oxford precedence on conflict.
    // 929 of 1,000 words carry a level; 71 honestly stay blank.
    // Merged totals (batch 01 + batch 02, 7 Dec 2026, item H):
    // 929 + 3,079 = 4,008 records; + batch 03 (19 Dec 2026, 5 A1
    // records) = 4,013 records, A1 816 -> 821.
    expect(CEFR_RECORD_COUNT).toBe(4013);
    expect(CEFR_LEVEL_COUNTS).toEqual({ A1: 821, A2: 722, B1: 624, B2: 1087, C1: 759, C2: 0 });
    const batch = CEFR_BATCH_01 as unknown as CefrRecord[];
    expect(batch.length).toBe(929);
    expect(batch.filter((r) => r.status === 'verified').length).toBe(671);
    expect(batch.filter((r) => r.status === 'oxford-precedence').length).toBe(258);
    expect(new Set(batch.map((r) => r.w)).size).toBe(929);
    const seed = new Set(DICTIONARY_WORDS.map((e) => e.w));
    for (const record of batch) {
      expect(seed.has(record.w)).toBe(true);
      expect(CEFR_LEVELS).toContain(record.level);
      expect(record.checkedAt).toBe('2026-12-01');
      expect(Object.keys(record.sources).sort()).toEqual(['cefrj', 'octanove', 'oxford']);
      const present = Object.values(record.sources).filter((v): v is CefrLevel => v !== null);
      expect(present.length).toBeGreaterThanOrEqual(2);
      if (record.status === 'verified') {
        expect(present.filter((v) => v === record.level).length).toBeGreaterThanOrEqual(2);
      } else {
        // Oxford precedence: the lists disagree, Oxford's level wins,
        // and the record says so.
        expect(record.sources.oxford).toBe(record.level);
        expect(record.note).toContain('Oxford precedence');
      }
      expect(cefrRecordFor(record.w)?.level).toBe(record.level);
    }
  });

  it('batch 02 overlay (7 Dec 2026, item H): 3,079 records for batches 02–06', () => {
    // Same rule and sources as batch 01 (Oxford + CEFR-J + Octanove);
    // Oxford from the OUP wordlist page snapshot, CEFR-J + Octanove
    // from the Hugging Face merged wordlist split by level.
    // 3,079 of 5,795 words carry a level; 2,716 honestly stay blank.
    const batch = CEFR_BATCH_02 as unknown as CefrRecord[];
    expect(batch.length).toBe(3079);
    expect(batch.filter((r) => r.status === 'verified').length).toBe(1086);
    expect(batch.filter((r) => r.status === 'oxford-precedence').length).toBe(1993);
    expect(new Set(batch.map((r) => r.w)).size).toBe(3079);
    const seed = new Set(DICTIONARY_WORDS.map((e) => e.w));
    for (const record of batch) {
      expect(seed.has(record.w)).toBe(true);
      expect(CEFR_LEVELS).toContain(record.level);
      expect(record.checkedAt).toBe('2026-12-07');
      expect(Object.keys(record.sources).sort()).toEqual(['cefrj', 'octanove', 'oxford']);
      const present = Object.values(record.sources).filter((v): v is CefrLevel => v !== null);
      expect(present.length).toBeGreaterThanOrEqual(2);
      if (record.status === 'verified') {
        expect(present.filter((v) => v === record.level).length).toBeGreaterThanOrEqual(2);
      } else {
        expect(record.sources.oxford).toBe(record.level);
        expect(record.note).toContain('Oxford precedence');
      }
      expect(cefrRecordFor(record.w)?.level).toBe(record.level);
    }
    // No C2 record can ever be earned (only Octanove lists C2) —
    // C2 stays blank by the rule, not by omission.
    expect(batch.filter((r) => r.level === 'C2').length).toBe(0);
    // Spot-checks from the batch-02 build.
    expect(cefrRecordFor('abandon')).toMatchObject({ level: 'B2', status: 'oxford-precedence' });
    expect(cefrRecordFor('mango')).toBeUndefined();
  });

  it('batch 03 overlay (19 Dec 2026): 5 A1 records, Oxford 3000 + CEFR-J agree', () => {
    const batch = CEFR_BATCH_03 as unknown as CefrRecord[];
    expect(batch.length).toBe(5);
    expect(batch.map((r) => r.w).sort()).toEqual(['I', 'a', 'its', 'the', 'would']);
    const seed = new Set(DICTIONARY_WORDS.map((e) => e.w));
    for (const record of batch) {
      // Seed casing: record w "I" matches seed "I".
      expect(seed.has(record.w)).toBe(true);
      expect(record.level).toBe('A1');
      expect(record.status).toBe('verified');
      expect(record.sources.oxford).toBe('A1');
      expect(record.sources.cefrj).toBe('A1');
      expect(record.checkedAt).toBe('2026-12-19');
      expect(cefrRecordFor(record.w)?.level).toBe('A1');
    }
    expect(cefrRecordFor('the')).toMatchObject({ level: 'A1', status: 'verified' });
  });

  it('spot-checks: verified, precedence, and blank words', () => {
    // Two lists agree.
    expect(cefrRecordFor('time')).toMatchObject({ level: 'A1', status: 'verified' });
    expect(cefrRecordFor('book')).toMatchObject({ level: 'A1', status: 'verified' });
    expect(cefrRecordFor('TIME')?.level).toBe('A1');
    // Oxford + CEFR-J disagree on the same part of speech — Oxford wins.
    expect(cefrRecordFor('elephant')).toMatchObject({ level: 'A1', status: 'oxford-precedence' });
    expect(cefrRecordFor('noon')).toMatchObject({ level: 'C1', status: 'oxford-precedence' });
    // Two lists agree; a third lists a rarer sense higher (note kept).
    expect(cefrRecordFor('plane')).toMatchObject({ level: 'A1', status: 'verified' });
    expect(cefrRecordFor('plane')?.note).toContain('octanove');
    // Blank: only one list covers the word's own part of speech,
    // or no list has that part of speech at all — never guessed.
    // ('the' earned A1 in batch 03, 19 Dec 2026 — see below.)
    expect(cefrRecordFor('can')).toBeUndefined();
    expect(cefrRecordFor('last')).toBeUndefined();
    expect(cefrRecordFor('mango')).toBeUndefined();
    expect(cefrRecordFor('notaword')).toBeUndefined();
  });

  it('renders the CEFR badge text', async () => {
    const { CefrBadge } = await import('../../components/dictionary/VerificationBadge');
    const html = renderToString(React.createElement(CefrBadge, { level: 'B1' }));
    expect(html).toContain('CEFR B1');
  });
});
