// Eduvelto — Bangla example translation card tests (Dictionary Gaps
// Step 3, 1 Dec 2026).
//
// Pins DictionaryWordCard's Dictionary tab: verified word 'time'
// shows its Bangla example translation with the honest "অনুবাদ —
// মানুষের যাচাই চলছে" label. 'elephant' gained a Bangla example in
// bn-examples batch 90, so it now shows the translation + label
// too (the old no-translation assertion predates that batch and
// only passed while tab panels were click-only; since SEO Phase 3,
// 13 Dec 2026, all panels are in the DOM, inactive ones hidden).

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
  it("verified 'time' shows its Bangla translation with the translation label, no verification status (bn)", async () => {
    const html = await renderCard('time', 'bn');
    expect(html).toContain('What time is it now?');
    expect(html).toContain('এখন কয়টা বাজে?');
    expect(html).toContain('অনুবাদ');
    // Owner rule (19 Dec): no public verification-status label.
    expect(html).not.toContain('মানুষের যাচাই চলছে');
  });

  it("verified 'time' shows the English translation label, no verification status (en)", async () => {
    const html = await renderCard('time', 'en');
    expect(html).toContain('এখন কয়টা বাজে?');
    expect(html).toContain('Translation');
    expect(html).not.toContain('human verification in progress');
  });

  it("'elephant' shows its example with translation and label (bn-examples batch 90)", async () => {
    const html = await renderCard('elephant', 'bn');
    expect(html).toContain('The elephant is very strong.');
    expect(html).toContain('অনুবাদ');
    // Owner rule (19 Dec): no public verification-status label.
    expect(html).not.toContain('মানুষের যাচাই চলছে');
  });
});
