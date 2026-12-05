// Eduvelto — server-rendered HTML evidence for ExtractNumbersTool
// (Text batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (paste box + options panel + run button) in bn AND en, and
// that the empty state shows no result list or download. The
// extraction logic is covered by the extractNumbers logic tests;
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
    import('../ExtractNumbersTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ExtractNumbersTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ExtractNumbersTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ExtractNumbersTool rendered HTML', () => {
  it('renders the paste box and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Extract Numbers');
    expect(html).toContain('লেখার ভেতর থেকে সব সংখ্যা');
    expect(html).toContain('id="extract-numbers-input"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('ডুপ্লিকেট সরান');
    expect(html).toContain('মান অনুযায়ী সাজান');
    expect(html).toContain('হাজার বিভাজক');
    expect(html).toContain('সংখ্যা বের করুন');
    expect(html).toContain('উদাহরণ দিয়ে চেষ্টা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('ফোন নম্বর কি পাওয়া যায়?');
  });

  it('empty state shows no result list and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('সংখ্যা পাওয়া গেছে');
    expect(html).not.toContain('কোনো সংখ্যা পাওয়া যায়নি');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Extract Numbers');
    expect(html).toContain('Find every number');
    expect(html).toContain('Set your options');
    expect(html).toContain('Remove duplicates');
    expect(html).toContain('Sort by value');
    expect(html).toContain('Extract numbers');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('সংখ্যা বের করুন');
  });
});
