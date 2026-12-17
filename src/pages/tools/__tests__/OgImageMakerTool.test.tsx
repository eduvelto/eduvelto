// Eduvelto — server-rendered HTML evidence for OgImageMakerTool
// (Social batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (title box + options panel + run button + preview canvas)
// in bn AND en, and that the empty state shows no download. The
// canvas drawing runs only in the browser; the text layout logic is
// covered by the ogImageMaker logic tests. This file covers the UI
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
    import('../OgImageMakerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { OgImageMakerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(OgImageMakerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('OgImageMakerTool rendered HTML', () => {
  it('renders the title box, options panel and preview canvas in Bangla', async () => {
    const html = await renderTool('bn');
    expect(html).toContain('OG Image Maker');
    expect(html).toContain('১২০০ × ৬৩০ পিক্সেলের লিংক প্রিভিউ ছবি বানান');
    expect(html).toContain('id="og-image-maker-title"');
    expect(html).toContain('id="og-image-maker-subtitle"');
    expect(html).toContain('id="og-image-maker-site"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('id="og-image-maker-layout"');
    expect(html).toContain('id="og-image-maker-background"');
    expect(html).toContain('id="og-image-maker-text"');
    expect(html).toContain('id="og-image-maker-accent"');
    expect(html).toContain('ছবি বানান');
    expect(html).toContain('উদাহরণ দিয়ে চেষ্টা করুন');
    expect(html).toContain('<canvas');
    expect(html).toContain('width="1200"');
    expect(html).toContain('height="630"');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('কোন ফন্ট ব্যবহার হয়?');
  });

  it('empty state shows no download and no error', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
    expect(html).not.toContain('Free Download');
    expect(html).not.toContain('ফ্রি ডাউনলোড');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('OG Image Maker');
    expect(html).toContain('Make a 1200 by 630 link preview image');
    expect(html).toContain('Set your options');
    expect(html).toContain('Make the image');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('ছবি বানান');
  });
});
