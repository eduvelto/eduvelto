// Eduvelto — server-rendered HTML evidence for TextRepeaterTool
// (Text batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (paste box + options panel + run button) in bn AND en, and
// that the empty state shows no result or download. The repeat
// logic is covered by the textRepeater logic tests; this file covers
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
    import('../TextRepeaterTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { TextRepeaterTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(TextRepeaterTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('TextRepeaterTool rendered HTML', () => {
  it('renders the paste box and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Text Repeater');
    expect(html).toContain('একই লেখা যতবার চান ততবার');
    expect(html).toContain('id="text-repeater-input"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('id="text-repeater-count"');
    expect(html).toContain('id="text-repeater-separator"');
    expect(html).toContain('কপির সংখ্যা');
    expect(html).toContain('লেখা বারবার করুন');
    expect(html).toContain('উদাহরণ দিয়ে চেষ্টা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('সর্বোচ্চ কত?');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('বার লেখা হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
    expect(html).not.toContain('id="text-repeater-custom"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Text Repeater');
    expect(html).toContain('Repeat a word, line or paragraph');
    expect(html).toContain('Set your options');
    expect(html).toContain('Number of copies');
    expect(html).toContain('Repeat text');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('লেখা বারবার করুন');
  });
});
