// Eduvelto — server-rendered HTML evidence for InstagramLineBreaksTool
// (Social batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (caption box + options panel + run button) in bn AND en, and
// that the empty state shows no result or download. The line-break
// logic is covered by the instagramLineBreaks logic tests; this file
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
    import('../InstagramLineBreaksTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { InstagramLineBreaksTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(InstagramLineBreaksTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('InstagramLineBreaksTool rendered HTML', () => {
  it('renders the caption box and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Instagram Line Breaks');
    expect(html).toContain('ক্যাপশন ও বায়োতে ফাঁকা লাইনের ফাঁক ধরে রাখুন');
    expect(html).toContain('id="instagram-line-breaks-input"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('id="instagram-line-breaks-filler"');
    expect(html).toContain('ফাঁকা লাইনে যা বসবে');
    expect(html).toContain('লাইন ব্রেক বসান');
    expect(html).toContain('উদাহরণ দিয়ে চেষ্টা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('অদৃশ্য অক্ষরটি কি কেউ দেখতে পাবে?');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('ফাঁকা লাইনে অদৃশ্য অক্ষর বসানো হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Instagram Line Breaks');
    expect(html).toContain('Keep the blank lines in your Instagram captions');
    expect(html).toContain('Set your options');
    expect(html).toContain('What goes on a blank line');
    expect(html).toContain('Add line breaks');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('লাইন ব্রেক বসান');
  });
});
