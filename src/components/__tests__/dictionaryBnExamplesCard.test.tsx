// Eduvelto — Bangla example translation card tests (Dictionary Gaps
// Step 3, 1 Dec 2026).
//
// Pins DictionaryWordCard's Dictionary tab: verified word 'time'
// shows its Bangla example translation with the honest "AI-অনুবাদ,
// যাচাই হয়নি" label; unverified word 'elephant' shows its English
// example and NO translation and NO label. The Examples tab content
// is client-side tab state — verified live with Playwright.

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

describe('DictionaryWordCard Bangla example translation (Step 3, 1 Dec 2026)', () => {
  it("verified 'time' shows its Bangla translation with the AI label (bn)", async () => {
    const html = await renderCard('time', 'bn');
    expect(html).toContain('What time is it now?');
    expect(html).toContain('এখন কয়টা বাজে?');
    expect(html).toContain('AI-অনুবাদ, যাচাই হয়নি');
  });

  it("verified 'time' shows the English AI label (en)", async () => {
    const html = await renderCard('time', 'en');
    expect(html).toContain('এখন কয়টা বাজে?');
    expect(html).toContain('AI translation — not verified');
  });

  it("unverified 'elephant' shows its example and NO translation, NO label (bn)", async () => {
    const html = await renderCard('elephant', 'bn');
    expect(html).toContain('The elephant is very strong.');
    expect(html).not.toContain('AI-অনুবাদ');
    expect(html).not.toContain('AI translation');
  });
});
