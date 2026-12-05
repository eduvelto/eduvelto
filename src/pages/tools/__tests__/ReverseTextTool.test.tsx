// Eduvelto — server-rendered HTML evidence for ReverseTextTool
// (Text batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (paste box + options panel + run button) in bn AND en, and
// that the empty state shows no result or download. The reversal
// logic is covered by the textReverse logic tests; this file covers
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
    import('../ReverseTextTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ReverseTextTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ReverseTextTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ReverseTextTool rendered HTML', () => {
  it('renders the paste box and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Reverse Text');
    expect(html).toContain('লেখা উল্টো করে সাজান');
    expect(html).toContain('id="reverse-input"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('কী উল্টাবেন');
    expect(html).toContain('অক্ষর উল্টো');
    expect(html).toContain('প্রতিটি শব্দের অক্ষর উল্টো');
    expect(html).toContain('লেখা উল্টান');
    expect(html).toContain('উদাহরণ দিয়ে চেষ্টা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('উল্টো লেখা আর আয়নার লেখা কি এক?');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('লেখা উল্টে গেছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Reverse Text');
    expect(html).toContain('Flip text backwards');
    expect(html).toContain('Set your options');
    expect(html).toContain('What to reverse');
    expect(html).toContain('Reverse text');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('লেখা উল্টান');
  });
});
