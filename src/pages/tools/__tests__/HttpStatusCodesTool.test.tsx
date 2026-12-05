// Eduvelto — server-rendered HTML evidence for HttpStatusCodesTool
// (Developer batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the full
// table renders (filter box + class panel + search button) in bn AND
// en. The filtering logic is covered by the httpStatusCodes logic
// tests; this file covers the UI wiring only.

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
    import('../HttpStatusCodesTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { HttpStatusCodesTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(HttpStatusCodesTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('HttpStatusCodesTool rendered HTML', () => {
  it('renders the filter box, class panel and full table in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('HTTP Status Codes');
    expect(html).toContain('১০০ থেকে ৫১১ পর্যন্ত');
    expect(html).toContain('id="status-filter"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('সব শ্রেণি');
    expect(html).toContain('4xx — ক্লায়েন্টের ভুল');
    expect(html).toContain('খুঁজুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('401 আর 403-এর পার্থক্য কী?');
  });

  it('shows the whole table straight away, from 200 to 511', async () => {
    const html = await renderTool();
    expect(html).toContain('200');
    expect(html).toContain('404');
    expect(html).toContain('Not Found');
    expect(html).toContain('511');
    expect(html).toContain('Network Authentication Required');
    expect(html).toContain('63টি কোড দেখানো হচ্ছে');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('HTTP Status Codes');
    expect(html).toContain('A searchable list of standard HTTP status codes');
    expect(html).toContain('Set your options');
    expect(html).toContain('All classes');
    expect(html).toContain('Search');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('খুঁজুন');
  });
});
