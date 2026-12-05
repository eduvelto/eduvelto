// Eduvelto — server-rendered HTML evidence for StripHtmlTagsTool
// (Text batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (paste box + options panel + run button) in bn AND en, and
// that the empty state shows no result or download. The stripping
// logic is covered by the stripHtmlTags logic tests; this file
// covers the UI wiring only.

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
    import('../StripHtmlTagsTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { StripHtmlTagsTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(StripHtmlTagsTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('StripHtmlTagsTool rendered HTML', () => {
  it('renders the paste box and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Strip HTML Tags');
    expect(html).toContain('HTML থেকে সব ট্যাগ সরিয়ে');
    expect(html).toContain('id="strip-html-input"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('লাইন ভাঙা রাখুন');
    expect(html).toContain('এনটিটি ডিকোড করুন');
    expect(html).toContain('ট্যাগ সরান');
    expect(html).toContain('উদাহরণ দিয়ে চেষ্টা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('লিংকের কী হয়?');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('ট্যাগ সরানো হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Strip HTML Tags');
    expect(html).toContain('Remove every HTML tag');
    expect(html).toContain('Set your options');
    expect(html).toContain('Keep line breaks');
    expect(html).toContain('Decode entities');
    expect(html).toContain('Strip tags');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('ট্যাগ সরান');
  });
});
