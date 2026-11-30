// Eduvelto — Word Family card tests (Dictionary Gaps Step 4, 1 Dec 2026).
//
// Pins DictionaryWordCard around the Related Words tab, where the
// verified word-family forms live: the tab button renders, and the
// family forms do NOT leak into the default Dictionary tab (they
// only appear when the Related tab opens — verified live with
// Playwright, same as the synonyms/antonyms tabs).

import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

function setupWindow(lang: 'bn' | 'en') {
  const store: Record<string, string> = { 'eduvelto-language': lang };
  (globalThis as unknown as { window: unknown }).window = {
    location: { search: '', href: 'https://eduvelto.com/', hostname: 'eduvelto.com' },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
    history: { replaceState: () => undefined },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
    title: 'Eduvelto',
  };
}

async function renderCard(word: string, lang: 'bn' | 'en'): Promise<string> {
  setupWindow(lang);
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { dictionaryWordBySlug } = await import('../../lib/dictionary');
  const { worldEntryFromSeed } = await import('../../lib/dictionaryWorld');
  const { DictionaryWordCard } = await import('../../components/dictionary/DictionaryWordCard');
  const entry = worldEntryFromSeed(dictionaryWordBySlug(word)!);
  return renderToString(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(
        MemoryRouter,
        { initialEntries: [`/${lang}/dictionary/${word}`] },
        React.createElement(DictionaryWordCard, { entry, related: [] }),
      ),
    ),
  );
}

describe('DictionaryWordCard word family (Step 4, 1 Dec 2026)', () => {
  it("renders the Related Words tab button (bn)", async () => {
    const html = await renderCard('time', 'bn');
    expect(html).toContain('সম্পর্কিত শব্দ');
  });

  it("family forms do not leak into the default Dictionary tab (bn)", async () => {
    const html = await renderCard('time', 'bn');
    expect(html).toContain('What time is it now?');
    expect(html).not.toContain('timely');
    expect(html).not.toContain('শব্দ-পরিবার');
  });

  it("unverified 'elephant' has no family content anywhere on the card (bn)", async () => {
    const html = await renderCard('elephant', 'bn');
    expect(html).toContain('The elephant is very strong.');
    expect(html).not.toContain('শব্দ-পরিবার');
  });
});
