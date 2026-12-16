// Eduvelto — server-rendered HTML evidence for ImageToWordTool
// (pi7 image-tools build, 5 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (multi-image file input + build button) in bn AND en, and
// that the empty state shows no download link or bogus result. The
// async docx build is covered by the imageToWord logic tests; this
// file covers the UI wiring only.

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
    import('../ImageToWordTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ImageToWordTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ImageToWordTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ImageToWordTool rendered HTML', () => {
  it('renders the form in Bangla with a multi-file input and build button', async () => {
    const html = await renderTool();
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Image to Word');
    expect(html).toContain('ছবির ফাইল (একাধিক চলবে)');
    expect(html).toContain('id="img-word-files"');
    expect(html).toContain('multiple');
    expect(html).toContain('Word ফাইল বানান');
    expect(html).toContain('আলাদা পাতায়');
    expect(html).not.toContain('আপলোড হয় না');
  });

  it('empty state shows no download link or result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('images.docx');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ডাউনলোড করুন');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Image to Word');
    expect(html).toContain('Image files (several allowed)');
    expect(html).toContain('Build Word file');
    expect(html).toContain('on its own page');
    expect(html).not.toContain('ছবি থেকে Word');
  });
});
