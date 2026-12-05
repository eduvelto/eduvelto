// Eduvelto — server-rendered HTML evidence for ExtractZipTool
// (Files batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel + run button) in bn AND en,
// and that the empty state shows no result. The ZIP logic is
// covered by the zipExtract tests; this file covers the UI wiring
// only.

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
    import('../ExtractZipTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ExtractZipTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ExtractZipTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ExtractZipTool rendered HTML', () => {
  it('renders the drop zone and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Extract ZIP');
    expect(html).toContain('ZIP ফাইলের ভেতরে');
    expect(html).toContain('id="extract-zip-file"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('নমুনা ZIP দিয়ে চেষ্টা করুন');
    expect(html).toContain('ভেতরের ফাইল দেখুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('পাসওয়ার্ড দেওয়া ZIP খোলা যায়?');
  });

  it('empty state shows no contents table and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('ফাইল পাওয়া গেছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Extract ZIP');
    expect(html).toContain('See what is inside a ZIP file');
    expect(html).toContain('Set your options');
    expect(html).toContain('List contents');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('ভেতরের ফাইল দেখুন');
  });
});
