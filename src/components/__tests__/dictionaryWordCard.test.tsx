// Eduvelto — tabbed dictionary word card tests (30 Nov 2026).
//
// Pins DictionaryWordCard: the verified word 'time' renders its IPA,
// meaning, example and Save/Favourite/Learned buttons, with the five
// tabs (Dictionary, Examples, Synonyms, Antonyms, Related Words).
// The synonyms/antonyms honest states are client-side tab content —
// the live Playwright probe clicks those tabs; here the tab buttons
// and the default Dictionary tab are asserted.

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

async function renderCard(lang: 'bn' | 'en'): Promise<string> {
  setupWindow(lang);
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { dictionaryWordBySlug } = await import('../../lib/dictionary');
  const { worldEntryFromSeed } = await import('../../lib/dictionaryWorld');
  const { DictionaryWordCard } = await import('../../components/dictionary/DictionaryWordCard');
  const entry = worldEntryFromSeed(dictionaryWordBySlug('time')!);
  return renderToString(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(
        MemoryRouter,
        { initialEntries: [`/${lang}/dictionary/time`] },
        React.createElement(DictionaryWordCard, {
          entry,
          related: [{ w: 'take', bn: 'নেওয়া' }],
        }),
      ),
    ),
  );
}

describe('DictionaryWordCard (30 Nov 2026)', () => {
  it("renders verified 'time' with IPA, meaning, example and actions (bn)", async () => {
    const html = await renderCard('bn');
    expect(html).toContain('time');
    expect(html).toContain('/taɪm/');
    expect(html).toContain('সময়');
    expect(html).toContain('What time is it now?');
    // Owner rule (19 Dec): no public verification-status label.
    expect(html).not.toContain('যাচাইকৃত');
    expect(html).toContain('শুনুন');
    expect(html).toContain('শব্দভাণ্ডারে রাখুন');
    expect(html).toContain('প্রিয় করুন');
    expect(html).toContain('শেখা চিহ্ন দিন');
  });

  it('renders the five tabs (related content shows when that tab opens — verified live)', async () => {
    const html = await renderCard('bn');
    for (const label of ['অভিধান', 'উদাহরণ', 'সমার্থক শব্দ', 'বিপরীত শব্দ', 'সম্পর্কিত শব্দ']) {
      expect(html).toContain(label);
    }
  });

  it('shows the verified CEFR badge but never syllables or UK/US claims (en)', async () => {
    // Step 2 (1 Dec 2026): 'time' carries a 2-source-verified CEFR A1
    // level, so the badge shows. Syllables and UK/US audio still do
    // not exist and must never be claimed.
    const html = await renderCard('en');
    expect(html).toContain('CEFR A1');
    expect(html).not.toContain('Syllables');
    expect(html).not.toContain('UK pronunciation');
    expect(html).not.toContain('US pronunciation');
  });
});
