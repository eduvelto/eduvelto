// Eduvelto — server-rendered HTML evidence for UnicodeInspectorTool
// (Developer batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the paste
// box, the options panel and the run button render in bn AND en, and
// that the empty state shows no result. The inspection logic is
// covered by the unicodeInspector logic tests; this file covers the
// UI wiring only.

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
    import('../UnicodeInspectorTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { UnicodeInspectorTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(UnicodeInspectorTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('UnicodeInspectorTool rendered HTML', () => {
  it('renders the paste box and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Unicode Character Inspector');
    expect(html).toContain('লেখার প্রতিটি অক্ষরের Unicode কোড পয়েন্ট');
    expect(html).toContain('id="unicode-input"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('দেখানোর নিয়ম');
    expect(html).toContain('শুধু লুকানো অক্ষর দেখান');
    expect(html).toContain('উদাহরণ দিয়ে চেষ্টা করুন');
    expect(html).toContain('পরীক্ষা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('একটি ইমোজি কয়েকটি সারি নেয় কেন?');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('প্রতিটি অক্ষর পরীক্ষা করা হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Unicode Character Inspector');
    expect(html).toContain('See each character in your text');
    expect(html).toContain('Set your options');
    expect(html).toContain('Display options');
    expect(html).toContain('Inspect');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('পরীক্ষা করুন');
  });
});
