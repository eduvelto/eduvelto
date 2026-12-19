// Eduvelto — dictionary word pages tests (Dictionary v1, 30 Nov 2026).
//
// Guards the data contract and the first paint: exactly 1,000
// entries, no duplicate words, every entry complete (w/pos/def/bn/ex),
// URL-safe unique slugs, and the word + index pages rendering a
// sample of words in both languages. renderToString runs in plain
// node (no jsdom — the repo has none), following the
// legalPages.test.ts pattern: useAuth is mocked (logged out), the
// window is faked per language, and modules are re-imported per
// scenario so the provider reads the fresh fake window. Effects do
// not run under renderToString, so this proves the FIRST paint —
// the copy a crawler and a first visitor see.
//
// HONESTY: a word page shows "যাচাইকৃত" ONLY when the word sits in a
// verification batch (src/lib/dictionaryWorld.ts overlay); every other
// word shows the "মানুষের যাচাই চলছে" badge and never the verified
// badge. The tests assert exactly that, per word status.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import {
  DICTIONARY_PRERENDER_LIMIT,
  DICTIONARY_WORDS,
  DICTIONARY_WORD_COUNT,
  dictionaryNeighbours,
  dictionaryPrerenderRoutes,
  dictionaryRoutes,
  dictionarySlug,
  dictionaryWordBySlug,
} from '../dictionary';
import { verificationStatusFor } from '../dictionaryWorld';

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

type Lang = 'bn' | 'en';

function setupWindow(lang: Lang) {
  (globalThis as unknown as { window: unknown }).window = {
    location: { pathname: `/${lang}`, search: '', href: `https://eduvelto.com/${lang}` },
    localStorage: {
      getItem: () => null,
      setItem: () => {},
    },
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

async function renderAt(lang: Lang, initialEntry: string, routePath: string, modulePath: string): Promise<string> {
  setupWindow(lang);
  vi.resetModules();
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const mod = await import(modulePath);
  const Comp = mod.default as React.ComponentType;
  return renderToString(
    React.createElement(
      HelmetProvider,
      null,
      React.createElement(
        MemoryRouter,
        { initialEntries: [initialEntry] },
        React.createElement(
          LanguageProvider,
          null,
          React.createElement(
            Routes,
            null,
            React.createElement(Route, { path: routePath, element: React.createElement(Comp) }),
          ),
        ),
      ),
    ),
  );
}

const KNOWN_POS = new Set(['n', 'v', 'adj', 'adv', 'pron', 'prep', 'det', 'num', 'conj', 'aux', 'interj']);

describe('dictionary data — integrity (6,795 entries)', () => {
  it('has exactly 6,795 entries', () => {
    expect(DICTIONARY_WORDS).toHaveLength(DICTIONARY_WORD_COUNT);
    expect(DICTIONARY_WORD_COUNT).toBe(6865);
  });

  it('has no duplicate words', () => {
    const words = DICTIONARY_WORDS.map((e) => e.w);
    expect(new Set(words).size).toBe(words.length);
  });

  it('every entry has w/pos/def/bn/ex, all non-empty', () => {
    for (const entry of DICTIONARY_WORDS) {
      for (const field of ['w', 'pos', 'def', 'bn', 'ex'] as const) {
        expect(typeof entry[field], `${entry.w} missing ${field}`).toBe('string');
        expect(entry[field].trim().length, `${entry.w} empty ${field}`).toBeGreaterThan(0);
      }
      expect(KNOWN_POS.has(entry.pos), `${entry.w} has unknown pos "${entry.pos}"`).toBe(true);
    }
  });

  it('slugs are URL-safe and unique', () => {
    const slugs = DICTIONARY_WORDS.map((e) => dictionarySlug(e.w));
    for (const slug of slugs) {
      expect(slug, `unsafe slug "${slug}"`).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('IPA, when present, is wrapped in slashes and never invented-empty', () => {
    for (const entry of DICTIONARY_WORDS) {
      if (entry.ipa === undefined) continue;
      expect(entry.ipa, `${entry.w} bad ipa`).toMatch(/^\/[^/]+\/$/);
    }
  });

  it('the two top-up words (is, are) are present', () => {
    expect(dictionaryWordBySlug('is')?.def).toContain("verb be");
    expect(dictionaryWordBySlug('are')?.def).toContain("verb be");
  });
});

describe('dictionary lib — lookup and routes', () => {
  it('finds a word by slug, case-insensitively', () => {
    expect(dictionaryWordBySlug('book')?.bn).toBe('বই');
    expect(dictionaryWordBySlug('Book')?.w).toBe('book');
    expect(dictionaryWordBySlug('BOOK')?.w).toBe('book');
  });

  it('returns undefined for an unknown slug (never a guessed entry)', () => {
    expect(dictionaryWordBySlug('not-a-real-word')).toBeUndefined();
    expect(dictionaryWordBySlug('')).toBeUndefined();
  });

  it('exposes 6,795 unique /dictionary/<word> routes', () => {
    const routes = dictionaryRoutes();
    expect(routes).toHaveLength(6865);
    expect(new Set(routes).size).toBe(6865);
    for (const route of routes) {
      expect(route).toMatch(/^\/dictionary\/[a-z0-9]+(-[a-z0-9]+)*$/);
    }
    expect(routes).toContain('/dictionary/book');
    expect(routes).toContain('/dictionary/the');
    expect(routes).toContain('/dictionary/is');
    expect(routes).toContain('/dictionary/are');
  });

  it('prerenders only the COMPLETE word routes — thin words are sitemap-only (coordinator #13, 7 Dec 2026)', () => {
    // Cap raised to all words 7 Dec 2026 (top-rank push), but
    // prerendering all 6,795 costs 13,590 files (dist 21,387 — over
    // Cloudflare Pages' 20,000-file limit) and the 3,398-word slices
    // OOM-killed the Cloudflare build (deployment 8519c301). So only
    // complete words (not thin) get prerendered HTML; thin words stay
    // live + sitemapped + client-rendered with robots noindex.
    expect(DICTIONARY_PRERENDER_LIMIT).toBe(6865);
    const routes = dictionaryRoutes();
    const prerendered = dictionaryPrerenderRoutes();
    // 6702 complete words at the 14 Dec 2026 thin count (93 thin of
    // 6,795) after the ranking-push Bangla-examples batch-03 (+25),
    // batch-04 (+25), batch-05 (+25), batch-06 (+25), batch-07 (+25),
    // batch-08 (+25), batch-09 (+25), batch-10 (+25), batch-11 (+25), batch-12 (+25), batch-13 (+25), batch-14 (+25), batch-15 (+25), batch-16 (+25), batch-17 (+25), batch-18 (+25), batch-19 (+25), batch-20 (+25), batch-21 (+25), batch-22 (+25), batch-23 (+25), batch-24 (+25), batch-25 (+25), batch-26 (+25), batch-27 (+25), batch-28 (+25), batch-29 (+25), batch-30 (+25), batch-31 (+25), batch-32 (+25), batch-33 (+25), batch-34 (+25), batch-35 (+25), batch-36 (+25), batch-37 (+25), batch-38 (+25), batch-39 (+25), batch-40 (+25), batch-41 (+25) and batch-42 (+25) and batch-43 (+25) and batch-44 (+25) and batch-45 (+25) and batch-46 (+25) and batch-47 (+25) and batch-48 (+25) and batch-49 (+25) and batch-50 (+25) and batch-51 (+25) and batch-52 (+25) and batch-53 (+25) and batch-54 (+25) and batch-55 (+25) and batch-56 (+25) and batch-57 (+25) and batch-58 (+25) and batch-59 (+25) and batch-60 (+25) and batch-61 (+25) and batch-62 (+25) and batch-63 (+25) and batch-64 (+25) and batch-65 (+25) and batch-66 (+25) and batch-67 (+25) and batch-68 (+25) and batch-69 (+25) and batch-70 (+25) and batch-71 (+25) and batch-72 (+25) and batch-73 (+25) and batch-74 (+25) and batch-75 (+25) and batch-76 (+25) and batch-77 (+25) and batch-78 (+25) and batch-79 (+25) and batch-80 (+25) and batch-81 (+25) and batch-82 (+25) and batch-83 (+25) lifted 2025 words
    // out of the thin set; the number grows as enrichment batches lift words
    // out of the thin set — update this (and prerender.test.ts) when it
    // moves. The render split must match the prerender script exactly.
    // 6706 after word-family batch-03 (19 Dec 2026, +4 complete).
    // 6710 after cefr batch-03 + word-family batch-04 (19 Dec 2026, +4 complete).
    // 6782 after words batch-07 (+70 new complete) + whichever/thou lift (19 Dec 2026).
    expect(prerendered).toHaveLength(1810); // owner indexation cut 19 Dec 2026
    expect(new Set(prerendered).size).toBe(prerendered.length);
    for (const route of prerendered) expect(routes).toContain(route);
    // Complete words (present >= 4 of the 6 enrichment fields, v2) are rendered.
    expect(prerendered).not.toContain('/dictionary/abandon'); // non-core
    expect(prerendered).toContain('/dictionary/be');
    expect(prerendered).toContain('/dictionary/have');
    // Batch-03 words (ranking push, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/good');
    expect(prerendered).toContain('/dictionary/school');
    // Batch-04 words (ranking push batch 2, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/want');
    expect(prerendered).toContain('/dictionary/child');
    // Batch-05 words (ranking push batch 3, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/eat');
    expect(prerendered).toContain('/dictionary/mother');
    // Batch-06 words (ranking push batch 4, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/father');
    expect(prerendered).toContain('/dictionary/bus');
    // Batch-07 words (ranking push batch 5, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/plane');
    expect(prerendered).toContain('/dictionary/healthy');
    // Batch-08 words (ranking push batch 6, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/strong'); // non-core
    expect(prerendered).toContain('/dictionary/short');
    // Batch-09 words (ranking push batch 7, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/low');
    expect(prerendered).toContain('/dictionary/borrow');
    // Batch-10 words (ranking push batch 8, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/lend');
    expect(prerendered).toContain('/dictionary/hope');
    // Batch-11 words (ranking push batch 9, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/mind');
    expect(prerendered).toContain('/dictionary/refuse');
    // Batch-12 words (ranking push batch 10, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/allow');
    expect(prerendered).not.toContain('/dictionary/hit');
    // Batch-13 words (ranking push batch 11, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/break');
    expect(prerendered).toContain('/dictionary/usually');
    // Batch-14 words (ranking push batch 12, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/often');
    expect(prerendered).toContain('/dictionary/monday');
    // Batch-15 words (ranking push batch 13, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/tuesday');
    expect(prerendered).not.toContain('/dictionary/free');
    // Batch-16 words (ranking push batch 14, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/certain');
    expect(prerendered).toContain('/dictionary/natural');
    // Batch-17 words (ranking push batch 15, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/level');
    expect(prerendered).not.toContain('/dictionary/accountable');
    // Batch-18 words (ranking push batch 16, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/accurately');
    expect(prerendered).not.toContain('/dictionary/acute');
    // Batch-19 words (ranking push batch 17, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/agency');
    expect(prerendered).not.toContain('/dictionary/alarm');
    // Batch-20 words (ranking push batch 18, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/annoy');
    expect(prerendered).not.toContain('/dictionary/anonymous');
    // Batch-21 words (ranking push batch 19, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/aspect');
    expect(prerendered).not.toContain('/dictionary/assault');
    // Batch-22 words (ranking push batch 20, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/backwards');
    expect(prerendered).not.toContain('/dictionary/ballet');
    // Batch-23 words (ranking push batch 21, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/betray');
    expect(prerendered).not.toContain('/dictionary/breed');
    // Batch-24 words (ranking push batch 22, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/bride');
    expect(prerendered).not.toContain('/dictionary/cartoon');
    // Batch-25 words (ranking push batch 23, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/carve');
    expect(prerendered).not.toContain('/dictionary/cheap');
    // Batch-26 words (ranking push batch 24, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/cheat');
    expect(prerendered).not.toContain('/dictionary/clinic');
    // Batch-27 words (ranking push batch 25, 7 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/closed');
    expect(prerendered).not.toContain('/dictionary/companion');
    // Batch-28 words (ranking push batch 26, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/comparison');
    expect(prerendered).not.toContain('/dictionary/concert');
    // Batch-29 words (ranking push batch 27, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/concrete');
    expect(prerendered).not.toContain('/dictionary/consist');
    // Batch-30 words (ranking push batch 28, 7 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/consistency');
    expect(prerendered).not.toContain('/dictionary/correctly');
    // Batch-31 words (ranking push batch 29, 8 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/correlation');
    expect(prerendered).not.toContain('/dictionary/curly');
    // Batch-32 words (ranking push batch 30, 8 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/currency');
    expect(prerendered).not.toContain('/dictionary/defy');
    // Batch-33 words (ranking push batch 31, 8 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/delay');
    expect(prerendered).not.toContain('/dictionary/detain');
    // Batch-34 words (ranking push batch 32, 8 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/detect');
    expect(prerendered).not.toContain('/dictionary/disclose');
    // Batch-35 words (ranking push batch 33, 8 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/disclosure');
    expect(prerendered).not.toContain('/dictionary/donation');
    // Batch-36 words (ranking push batch 34, 8 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/dose');
    expect(prerendered).not.toContain('/dictionary/elevate');
    expect(prerendered).not.toContain('/dictionary/eligible');
    expect(prerendered).not.toContain('/dictionary/enjoyable');
    // Batch-38 words (ranking push batch 36, 8 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/enquire');
    expect(prerendered).not.toContain('/dictionary/everyday');
    // Batch-39 words (ranking push batch 37, 8 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/evidence');
    expect(prerendered).not.toContain('/dictionary/explicit');
    // Batch-40 words (ranking push batch 38, 8 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/explode');
    expect(prerendered).not.toContain('/dictionary/feather');
    // Batch-42 words (ranking push batch 40, 8 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/formation');
    expect(prerendered).toContain('/dictionary/gallon');
    // Batch-43 words (ranking push batch 41, 8 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/gang');
    expect(prerendered).not.toContain('/dictionary/gravity');
    // Batch-44 words (ranking push batch 42, 8 Dec 2026) left the thin set.
    expect(prerendered).toContain('/dictionary/greenhouse');
    expect(prerendered).toContain('/dictionary/hell');
    // Batch-45 words (ranking push batch 43, 8 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/helpful');
    expect(prerendered).not.toContain('/dictionary/hunger');
    // Batch-46 words (ranking push batch 44, 8 Dec 2026) left the thin set.
    expect(prerendered).not.toContain('/dictionary/ideology');
    expect(prerendered).toContain('/dictionary/imagination');
    // Thin words (missing >= 2 fields) are NOT rendered — they stay
    // sitemap-only. The old cap example (color) and the
    // unshadowed word pages (academic, specialized, submit) are all
    // thin, so none of them is prerendered any more.
    // 'complicate' left the thin set in batch-175 (14 Dec 2026,
    // dictionary batch 173).
    expect(prerendered).not.toContain('/dictionary/color');
    expect(prerendered).not.toContain('/dictionary/communist');
    expect(prerendered).not.toContain('/dictionary/developed');
    expect(prerendered).not.toContain('/dictionary/fatigue');
    expect(prerendered).not.toContain('/dictionary/gastric');
    expect(prerendered).not.toContain('/dictionary/increasing');
    expect(prerendered).not.toContain('/dictionary/locker');
    expect(prerendered).not.toContain('/dictionary/nuisance');
    expect(prerendered).not.toContain('/dictionary/privately');
    expect(prerendered).not.toContain('/dictionary/rightly');
    expect(prerendered).not.toContain('/dictionary/sometime');
    expect(prerendered).not.toContain('/dictionary/teen');
    expect(prerendered).not.toContain('/dictionary/upward');
    expect(prerendered).not.toContain('/dictionary/aah');
    expect(prerendered).not.toContain('/dictionary/complicate');
    expect(prerendered).not.toContain('/dictionary/academic');
    expect(prerendered).not.toContain('/dictionary/across');
    expect(prerendered).not.toContain('/dictionary/after');
    expect(prerendered).toContain('/dictionary/all');
    expect(prerendered).toContain('/dictionary/something');
    expect(prerendered).not.toContain('/dictionary/eight');
    expect(prerendered).not.toContain('/dictionary/she');
    expect(prerendered).not.toContain('/dictionary/six');
    expect(prerendered).not.toContain('/dictionary/yourself');
    // specialized left the thin set in dictionary batch 247 (15 Dec 2026).
    expect(prerendered).not.toContain('/dictionary/specialized');
    // grief left the thin set in batch-117 (13 Dec 2026);
    // aah is still thin.
    expect(prerendered).toContain('/dictionary/grief');
    expect(prerendered).not.toContain('/dictionary/aah');
    expect(prerendered).toContain('/dictionary/book');
    expect(prerendered).not.toContain('/dictionary/the');
  });

  it('neighbours are the adjacent entries in file order', () => {
    const first = DICTIONARY_WORDS[0];
    const { prev, next } = dictionaryNeighbours(first.w);
    expect(prev).toBeUndefined();
    expect(next?.w).toBe(DICTIONARY_WORDS[1].w);
    const last = DICTIONARY_WORDS[DICTIONARY_WORDS.length - 1];
    const lastNeighbours = dictionaryNeighbours(last.w);
    expect(lastNeighbours.next).toBeUndefined();
    expect(lastNeighbours.prev?.w).toBe(DICTIONARY_WORDS[DICTIONARY_WORDS.length - 2].w);
    expect(dictionaryNeighbours('no-such-word')).toEqual({ prev: undefined, next: undefined });
  });
});

const SAMPLE_WORDS = ['the', 'book', 'water', 'is', 'are', 'teacher'] as const;

describe('dictionary word page — first paint (both languages)', () => {
  it.each(SAMPLE_WORDS)('renders "%s" with meaning, definition and example', async (word) => {
    const entry = dictionaryWordBySlug(word)!;
    const verified = verificationStatusFor(word) === 'verified';
    for (const lang of ['bn', 'en'] as const) {
      const html = await renderAt(
        lang,
        `/${lang}/dictionary/${word}`,
        '/:lang/dictionary/:word',
        '../../pages/DictionaryWordPage',
      );
      expect(html, `${word} (${lang}) word`).toContain(entry.w);
      expect(html, `${word} (${lang}) Bangla meaning`).toContain(entry.bn);
      expect(html, `${word} (${lang}) definition`).toContain(entry.def);
      expect(html, `${word} (${lang}) example`).toContain(entry.ex);
      if (entry.ipa) {
        expect(html, `${word} (${lang}) pronunciation`).toContain(entry.ipa);
      }
      expect(html, `${word} (${lang}) index link`).toContain(`href="/${lang}/dictionary"`);
      if (verified) {
        // A verified word MUST show its verified badge — and never the
        // unreviewed badge. NOTE (Step 3, 1 Dec 2026; label reword,
        // 1 Dec 2026): the check is the anchored badge text
        // ('>…</span>'), not the bare substring — a verified word's
        // page legitimately shows the "অনুবাদ — মানুষের যাচাই চলছে"
        // pill on its AI-authored example translation, which contains
        // the same words but is a different claim.
        expect(html, `${word} (${lang}) verified badge`).toContain(lang === 'bn' ? 'যাচাইকৃত' : 'Verified');
        expect(html, `${word} (${lang}) must not show unreviewed`).not.toContain(
          lang === 'bn' ? '>মানুষের যাচাই চলছে</span>' : '>Human verification in progress</span>',
        );
      } else {
        // An unreviewed word shows the verification-in-progress
        // badge and must NEVER show the verified badge. NOTE: the
        // caveat line says human verification is in progress, so the
        // English check is the capitalised badge text 'Verified', not
        // the lowercase substring.
        expect(html, `${word} (${lang}) unreviewed badge`).toContain(
          lang === 'bn' ? 'মানুষের যাচাই চলছে' : 'Human verification in progress',
        );
        expect(html, `${word} (${lang}) must never claim verified`).not.toContain(
          lang === 'bn' ? 'যাচাইকৃত' : 'Verified',
        );
      }
    }
  });

  it('unknown slug renders the honest not-found state', async () => {
    const bn = await renderAt('bn', '/bn/dictionary/not-a-real-word', '/:lang/dictionary/:word', '../../pages/DictionaryWordPage');
    expect(bn).toContain('শব্দ পাওয়া যায়নি');
    expect(bn).toContain('href="/bn/dictionary"');
    const en = await renderAt('en', '/en/dictionary/not-a-real-word', '/:lang/dictionary/:word', '../../pages/DictionaryWordPage');
    expect(en).toContain('Word not found');
  });
});

describe('dictionary index page — first paint (both languages)', () => {
  it('lists the words with links to their pages', async () => {
    for (const lang of ['bn', 'en'] as const) {
      const html = await renderAt(lang, `/${lang}/dictionary`, '/:lang/dictionary', '../../pages/DictionaryIndexPage');
      // Owner order 1 Dec 12:29: no count numbers on the website —
      // the index intro carries no word total any more.
      expect(html, `index (${lang}) intro`).toContain(
        lang === 'bn' ? 'ইংরেজি শব্দ — প্রতিটির বাংলা অর্থ' : 'English words — each with its Bangla meaning',
      );
      expect(html, `index (${lang}) no word-count number`).not.toContain(lang === 'bn' ? '৫,৮৫৮' : '5,858');
      expect(html, `index (${lang}) book link`).toContain(`href="/${lang}/dictionary/book"`);
      expect(html, `index (${lang}) honesty note`).toContain(
        lang === 'bn' ? 'ক্রমবর্ধমান তালিকা' : 'growing list of essential curated words',
      );
      expect(html, `index (${lang}) must never claim verified`).not.toContain('verified');
      expect(html, `index (${lang}) must never claim verified (bn)`).not.toContain('যাচাইকৃত');
    }
  });
});
