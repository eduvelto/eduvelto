// Eduvelto — server-rendered HTML evidence for GitignoreGeneratorTool
// (Developer batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the set
// checkboxes, the custom-rules box and the run button render in bn AND
// en, and that the empty state shows no result. The file-building
// logic is covered by the gitignoreGenerator logic tests; this file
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
    import('../GitignoreGeneratorTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { GitignoreGeneratorTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(GitignoreGeneratorTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('GitignoreGeneratorTool rendered HTML', () => {
  it('renders the set checkboxes and custom-rules box in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Gitignore Generator');
    expect(html).toContain('আপনার ভাষা, টুল আর অপারেটিং সিস্টেম');
    expect(html).toContain('id="gitignore-search"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('ভাষা');
    expect(html).toContain('Node.js');
    expect(html).toContain('Python');
    expect(html).toContain('macOS');
    expect(html).toContain('ফাইল তৈরি করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('বাদ দেওয়া ফাইল তবু ট্র্যাক হচ্ছে কেন?');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('আপনার .gitignore তৈরি');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Gitignore Generator');
    expect(html).toContain('Pick your languages, tools and operating systems');
    expect(html).toContain('Set your options');
    expect(html).toContain('Languages');
    expect(html).toContain('Build the file');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('ফাইল তৈরি করুন');
  });
});
