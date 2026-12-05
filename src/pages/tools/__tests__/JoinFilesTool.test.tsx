// Eduvelto — server-rendered HTML evidence for JoinFilesTool
// (Files batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel + run button) in bn AND en,
// and that the empty state shows no result. The join logic is
// covered by the splitJoinFiles tests; this file covers the UI
// wiring only.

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
    import('../JoinFilesTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { JoinFilesTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(JoinFilesTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('JoinFilesTool rendered HTML', () => {
  it('renders the drop zone and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Join Files');
    expect(html).toContain('ভাগ করা অংশগুলো');
    expect(html).toContain('id="join-files"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('অংশের ক্রম');
    expect(html).toContain('নমুনা অংশ দিয়ে চেষ্টা করুন');
    expect(html).toContain('অংশগুলো জোড়া দিন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('ভাগ করা ZIP বা RAR-এর অংশ');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('সঠিক ক্রমে সাজানো হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Join Files');
    expect(html).toContain('Join numbered parts');
    expect(html).toContain('Set your options');
    expect(html).toContain('Part order');
    expect(html).toContain('Join the parts');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('অংশগুলো জোড়া দিন');
  });
});
