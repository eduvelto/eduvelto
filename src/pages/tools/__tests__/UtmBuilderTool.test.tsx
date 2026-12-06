// Eduvelto — server-rendered HTML evidence for UtmBuilderTool
// (Social batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (address + source fields + options panel + run button) in
// bn AND en, and that the empty state shows no result or download.
// The link building logic is covered by the utmBuilder logic tests;
// this file covers the UI wiring only.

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
    import('../UtmBuilderTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { UtmBuilderTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(UtmBuilderTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('UtmBuilderTool rendered HTML', () => {
  it('renders the address fields and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('UTM Builder');
    expect(html).toContain('ক্যাম্পেইন লিংক বানান');
    expect(html).toContain('id="utm-builder-url"');
    expect(html).toContain('id="utm-builder-source"');
    expect(html).toContain('id="utm-builder-medium"');
    expect(html).toContain('id="utm-builder-campaign"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('id="utm-builder-term"');
    expect(html).toContain('id="utm-builder-content"');
    expect(html).toContain('ট্যাগ করা লিংক বানান');
    expect(html).toContain('উদাহরণ দিয়ে চেষ্টা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('কোন ঘরগুলো আবশ্যক?');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('ট্যাগ করা লিংক তৈরি');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('UTM Builder');
    expect(html).toContain('Build a campaign link with utm_source');
    expect(html).toContain('Set your options');
    expect(html).toContain('Build tagged link');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('ট্যাগ করা লিংক বানান');
  });
});
