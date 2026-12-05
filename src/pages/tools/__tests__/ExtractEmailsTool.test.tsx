// Eduvelto — server-rendered HTML evidence for ExtractEmailsTool
// (Text batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (paste box + options panel + run button) in bn AND en, and
// that the empty state shows no result list or download. The
// extraction logic is covered by the extractEmails logic tests;
// this file covers the UI wiring only.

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
    import('../ExtractEmailsTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ExtractEmailsTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ExtractEmailsTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ExtractEmailsTool rendered HTML', () => {
  it('renders the paste box and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Extract Emails');
    expect(html).toContain('লেখার ভেতর থেকে সব ইমেইল ঠিকানা');
    expect(html).toContain('id="extract-emails-input"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('ডুপ্লিকেট সরান');
    expect(html).toContain('id="extract-emails-sort"');
    expect(html).toContain('ইমেইল বের করুন');
    expect(html).toContain('উদাহরণ দিয়ে চেষ্টা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('ঠিকানাগুলো আসলেই কাজ করে কি না কি যাচাই হয়?');
  });

  it('empty state shows no result list and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('ইমেইল ঠিকানা পাওয়া গেছে');
    expect(html).not.toContain('কোনো ইমেইল ঠিকানা পাওয়া যায়নি');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Extract Emails');
    expect(html).toContain('Find every email address');
    expect(html).toContain('Set your options');
    expect(html).toContain('Remove duplicates');
    expect(html).toContain('Extract emails');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('ইমেইল বের করুন');
  });
});
