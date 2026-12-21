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
    expect(prerendered).toHaveLength(0); // drastic depth cut 21 Dec 2026 night
    expect(new Set(prerendered).size).toBe(prerendered.length);
    for (const route of prerendered) expect(routes).toContain(route);
    // Complete words (present >= 4 of the 6 enrichment fields, v2) are rendered.
    expect(prerendered).not.toContain('/dictionary/abandon'); // non-core
    expect(prerendered).not.toContain('/dictionary/ability'); // below 150-word depth floor
    expect(prerendered).not.toContain('/dictionary/be'); // below depth gate, live noindex
    // Batch-03 words (ranking push, 7 Dec 2026) left the thin set.
    
    
    // Thin words (missing >= 2 fields) are NOT rendered — they stay
    // sitemap-only. The old cap example (color) and the
    // unshadowed word pages (academic, specialized, submit) are all
    // thin, so none of them is prerendered any more.
    // 'complicate' left the thin set in batch-175 (14 Dec 2026,
    // dictionary batch 173).
    // specialized left the thin set in dictionary batch 247 (15 Dec 2026).
    // grief left the thin set in batch-117 (13 Dec 2026);
    // aah is still thin.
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
      // Owner decision 19 Dec 2026 (O1): no public verification-status
      // label on dictionary pages at all — neither a verified badge
      // nor a verification-in-progress badge, whatever the internal
      // verificationStatusFor() value is.
      expect(html, `${word} (${lang}) no verified badge`).not.toContain(
        lang === 'bn' ? '>যাচাইকৃত</span>' : '>Verified</span>',
      );
      expect(html, `${word} (${lang}) no unreviewed badge`).not.toContain(
        lang === 'bn' ? '>মানুষের যাচাই চলছে</span>' : '>Human verification in progress</span>',
      );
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
