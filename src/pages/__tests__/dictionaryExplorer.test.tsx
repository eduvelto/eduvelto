// Eduvelto — dictionary Explorer word-family wiring tests (1 Dec 2026,
// AdSense fix).
//
// Pins that the Explorer page renders the REAL verified word-family
// overlay (Step 4) — head word + verified forms, linked to their word
// pages when the form is itself a dictionary word — and that the old
// "will appear here when recorded" note is gone.

import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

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

async function renderExplorer(lang: 'bn' | 'en'): Promise<string> {
  setupWindow(lang);
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { default: Page } = await import('../dictionary/DictionaryExplorerPage');
  return renderToString(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(
        MemoryRouter,
        { initialEntries: [`/${lang}/dictionary/explorer`] },
        React.createElement(
          Routes,
          null,
          React.createElement(Route, {
            path: '/:lang/dictionary/explorer',
            element: React.createElement(Page),
          }),
        ),
      ),
    ),
  );
}

describe('DictionaryExplorerPage — verified word families', () => {
  it('renders the verified word families section with real forms (bn)', async () => {
    const html = await renderExplorer('bn');
    expect(html).toContain('শব্দ-পরিবার');
    expect(html).not.toContain('শব্দ-পরিবার (যাচাইকৃত)');
    // Spot-checks from the Step 4 overlay (dictionaryWordFamily.test.ts
    // pins the full 26-word / 34-form set).
    expect(html).toContain('/bn/dictionary/time');
    expect(html).toContain('timely');
    expect(html).toContain('knowable');
    expect(html).toContain('knower');
    expect(html).toContain('daily');
    // The old "will appear here when recorded" note is gone.
    expect(html).not.toContain('এখানে দেখানো হবে');
  });

  it('renders the verified word families section (en)', async () => {
    const html = await renderExplorer('en');
    expect(html).toContain('Word families');
    expect(html).not.toContain('Word families (verified)');
    expect(html).toContain('/en/dictionary/time');
    expect(html).toContain('timely');
    expect(html).not.toContain('will appear here when it is recorded');
  });
});
