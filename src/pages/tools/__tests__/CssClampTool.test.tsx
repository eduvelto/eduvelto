// Eduvelto — server-rendered HTML evidence for CssClampTool
// (Design batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (input + options panel + run button) in bn AND en, and
// that the empty state shows no bogus result. The conversion logic
// is covered by the lib tests; this file covers the UI wiring only.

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
    import('../CssClampTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { CssClampTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(CssClampTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('CssClampTool rendered HTML', () => {
  it('renders the input and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('সবচেয়ে ছোট ও সবচেয়ে বড় সাইজ');
    expect(html).toContain('id="clamp-minpx"');
    expect(html).toContain('CSS প্রপার্টি');
    expect(html).toContain('CSS কপি করুন');
    expect(html).toContain('স্ক্রিন বড় হলে সাইজ কি ছোট হতে পারে?');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
  });

  it('empty state shows no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('clamp() লাইন কপি হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Give a smallest and largest size');
    expect(html).toContain('CSS property');
    expect(html).toContain('Copy CSS');
    expect(html).toContain('Can the size shrink as the screen grows?');
    expect(html).toContain('Set your options');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('CSS কপি করুন');
  });
});
