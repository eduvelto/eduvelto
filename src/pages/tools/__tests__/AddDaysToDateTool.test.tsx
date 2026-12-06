// Eduvelto — server-rendered HTML evidence for AddDaysToDateTool
// (Calc batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (input + options panel + run button) in bn AND en, and
// that the empty state shows no result. The date logic is covered
// by the lib tests; this file covers the UI wiring only.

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
    import('../AddDaysToDateTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { AddDaysToDateTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(AddDaysToDateTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('AddDaysToDateTool rendered HTML', () => {
  it('renders the input and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Add Days to a Date');
    expect(html).toContain('কোনো তারিখের আগে বা পরে দিন');
    expect(html).toContain('id="start-date"');
    expect(html).toContain('id="amount"');
    expect(html).toContain('name="date-unit"');
    expect(html).toContain('কর্মদিবস');
    expect(html).toContain('তারিখ বের করুন');
    expect(html).toContain('সরকারি ছুটি কি বাদ যায়?');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
  });

  it('empty state shows no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফলাফলের তারিখ');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Add Days to a Date');
    expect(html).toContain('Add or subtract days, business days, weeks, months or years');
    expect(html).toContain('Find the date');
    expect(html).toContain('Business days');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('তারিখ বের করুন');
  });
});
