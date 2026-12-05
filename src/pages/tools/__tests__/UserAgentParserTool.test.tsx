// Eduvelto — server-rendered HTML evidence for UserAgentParserTool
// (Developer batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the paste
// box, the options panel and the run button render in bn AND en, and
// that the empty state shows no result. The parsing logic is covered
// by the userAgentParser logic tests; this file covers the UI wiring
// only. navigator is not available in this render, so "My browser"
// stays a button the user presses in the browser.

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
    import('../UserAgentParserTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { UserAgentParserTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(UserAgentParserTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('UserAgentParserTool rendered HTML', () => {
  it('renders the paste box and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('User Agent Parser');
    expect(html).toContain('একটি user agent স্ট্রিং পড়ে');
    expect(html).toContain('id="ua-input"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('যা দেখাবে');
    expect(html).toContain('আমার ব্রাউজার');
    expect(html).toContain('উদাহরণ দিয়ে চেষ্টা করুন');
    expect(html).toContain('পড়ুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('Windows 10 নাকি 11 লেখা থাকে কেন?');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('পড়া হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('User Agent Parser');
    expect(html).toContain('Read a user agent string');
    expect(html).toContain('Set your options');
    expect(html).toContain('What to show');
    expect(html).toContain('My browser');
    expect(html).toContain('Parse');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('পড়ুন');
  });
});
