// Eduvelto — server-rendered HTML evidence for UrlCleanerTool
// (Social batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (links box + options panel + run button) in bn AND en, and
// that the empty state shows no result or download. The cleaning
// logic is covered by the urlCleaner logic tests; this file covers
// the UI wiring only.

import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

async function renderTool(storedLang?: string): Promise<string> {
  const store: Record<string, string> = {};
  if (storedLang) store['eduvelto-language'] = storedLang;
  (globalThis as unknown as { window: unknown }).window = {
    location: { hostname: 'eduvelto.web.app', search: '', href: 'https://eduvelto.web.app/' },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
    history: { replaceState: () => {} },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
  };
  vi.resetModules();
  const [toolMod, ctxMod] = await Promise.all([
    import('../UrlCleanerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { UrlCleanerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(UrlCleanerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('UrlCleanerTool rendered HTML', () => {
  it('renders the links box and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('URL Cleaner');
    expect(html).toContain('লিংক থেকে utm, fbclid, gclid-সহ ট্র্যাকিং কোড সরান');
    expect(html).toContain('id="url-cleaner-input"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('যা সরানো হয়');
    expect(html).toContain('লিংক পরিষ্কার করুন');
    expect(html).toContain('উদাহরণ দিয়ে চেষ্টা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('পরিষ্কার করলে কি লিংক ভেঙে যেতে পারে?');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('টি লিংকের মধ্যে');
    expect(html).not.toContain('কোনো লিংক পাওয়া যায়নি');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('URL Cleaner');
    expect(html).toContain('Remove tracking parameters such as utm_source');
    expect(html).toContain('Set your options');
    expect(html).toContain('Clean links');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('লিংক পরিষ্কার করুন');
  });
});
