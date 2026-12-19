// Eduvelto — dictionary word page verification badge (30 Nov 2026,
// render-check fix).
//
// The 30 Nov live render check found word pages showed NO verification
// status at all: /bn/dictionary/apple rendered word/meaning/example
// with no "যাচাইকৃত" / "মানুষের যাচাই চলছে" label. The hub already
// states some entries are verified and the rest are unreviewed — the word
// page must say the same about itself. These tests pin it: a
// verified word ('the', batch 01)
// renders the green "যাচাইকৃত" badge + its check source; an
// unreviewed word ('apple') renders the amber "মানুষের যাচাই চলছে"
// badge and NEVER the word "যাচাইকৃত".
//
// renderToString in plain node (no jsdom), same pattern as
// aliasHubEditorialBadge.test.tsx: window/document are faked per
// render, modules are reset, and the real LanguageProvider + page
// are dynamically imported so they share one fresh module graph.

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

async function renderWordPage(word: string, lang: 'bn' | 'en'): Promise<string> {
  setupWindow(lang);
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { default: Page } = await import('../DictionaryWordPage');
  return renderToString(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(
        MemoryRouter,
        { initialEntries: [`/${lang}/dictionary/${word}`] },
        React.createElement(
          Routes,
          null,
          React.createElement(Route, {
            path: '/:lang/dictionary/:word',
            element: React.createElement(Page),
          }),
        ),
      ),
    ),
  );
}

describe('dictionary word page has no verification badge/label (owner decision 19 Dec 2026)', () => {
  it('apple shows no verification badge or label in Bangla', async () => {
    const html = await renderWordPage('apple', 'bn');
    expect(html).toContain('apple');
    expect(html).not.toContain('যাচাইকৃত');
    expect(html).not.toContain('মানুষের যাচাই চলছে');
  });

  it('the shows no verification badge or label in English', async () => {
    const html = await renderWordPage('the', 'en');
    expect(html).not.toContain('Verified');
    expect(html).not.toContain('Unreviewed');
    expect(html).not.toContain('Human verification');
  });
});
