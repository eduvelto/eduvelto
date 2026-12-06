// Eduvelto — server-rendered HTML evidence for ThreadSplitterTool
// (Social batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (text box + options panel + run button) in bn AND en, and
// that the empty state shows no result or download. The splitting
// logic is covered by the threadSplitter logic tests; this file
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
    import('../ThreadSplitterTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ThreadSplitterTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ThreadSplitterTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ThreadSplitterTool rendered HTML', () => {
  it('renders the text box and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Thread Splitter');
    expect(html).toContain('লম্বা লেখা নম্বর দেওয়া থ্রেডে ভাগ করুন');
    expect(html).toContain('id="thread-splitter-input"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('id="thread-splitter-platform"');
    expect(html).toContain('id="thread-splitter-numbering"');
    expect(html).toContain('নম্বর দেওয়ার ধরন');
    expect(html).toContain('থ্রেডে ভাগ করুন');
    expect(html).toContain('উদাহরণ দিয়ে চেষ্টা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('এটি কি আমার হয়ে থ্রেড পোস্ট করে দেবে?');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('টি পোস্টে ভাগ হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
    expect(html).not.toContain('id="thread-splitter-custom-limit"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Thread Splitter');
    expect(html).toContain('Split a long post into a numbered thread');
    expect(html).toContain('Set your options');
    expect(html).toContain('Numbering style');
    expect(html).toContain('Split into a thread');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('থ্রেডে ভাগ করুন');
  });
});
