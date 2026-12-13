// Eduvelto — Word Family card tests (Dictionary Gaps Step 4, 1 Dec 2026).
//
// Pins DictionaryWordCard around the Related Words tab, where the
// verified word-family forms live. Since SEO Phase 3 (13 Dec 2026)
// all five tab panels stay in the DOM (inactive ones hidden) so
// synonyms/antonyms/family/related links are in the prerendered
// HTML — the family forms are present but inside the hidden
// Related panel, never visible in the default Dictionary tab.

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

  it("family forms sit in the hidden Related panel, not the visible Dictionary tab (bn)", async () => {
    const html = await renderCard('time', 'bn');
    expect(html).toContain('What time is it now?');
    // Present for crawlers (Phase 3), inside a hidden tabpanel.
    expect(html).toContain('timely');
    expect(html).toContain('শব্দ-পরিবার');
    expect(html).toMatch(/role="tabpanel"[^>]*hidden/);
  });

  it("'elephant' shows the honest no-family empty state (bn)", async () => {
    const html = await renderCard('elephant', 'bn');
    expect(html).toContain('The elephant is very strong.');
    expect(html).toContain('শব্দ-পরিবার এখনো রেকর্ড হয়নি');
  });
});
