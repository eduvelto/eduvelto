// Eduvelto — server-rendered HTML evidence for ImagePadNoCropTool
// (pi7 image-tools build, 5 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (image input + aspect + pad style + zoom-out slider +
// format) in bn AND en, and that the empty state shows no download
// link or bogus result. Pad layout math is covered by the
// imagePadNoCrop logic tests; this file covers the UI wiring only.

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
    import('../ImagePadNoCropTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ImagePadNoCropTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ImagePadNoCropTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ImagePadNoCropTool rendered HTML', () => {
  it('renders the form in Bangla with image input, aspects, styles and zoom-out', async () => {
    const html = await renderTool('bn');
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Pad Image (No Crop)');
    expect(html).toContain('ছবির ফাইল');
    expect(html).toContain('id="pad-file"');
    expect(html).toContain('লক্ষ্য অনুপাত');
    expect(html).toContain('বর্গ ১:১ (ইনস্টাগ্রাম)');
    expect(html).toContain('৪:৫ (ইনস্টাগ্রাম পোর্ট্রেট)');
    expect(html).toContain('১৬:৯ (চওড়া)');
    expect(html).toContain('৯:১৬ (স্টোরি/রিল)');
    expect(html).toContain('প্যাডিংয়ের ধরন');
    expect(html).toContain('ঝাপসা ছবি (ব্যাকগ্রাউন্ড)');
    expect(html).toContain('অতিরিক্ত প্যাডিং (জুম আউট)');
    expect(html).toContain('id="pad-extra"');
    expect(html).toContain('পুরো ছবিটাই থাকবে');
    expect(html).toContain('প্যাডিং দিন');
  });

  it('empty state shows no preview canvas, download link or result', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('<canvas');
    expect(html).not.toContain('padded.jpg');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ডাউনলোড করুন');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Pad Image (No Crop)');
    expect(html).toContain('Image file');
    expect(html).toContain('Target aspect');
    expect(html).toContain('Square 1:1 (Instagram)');
    expect(html).toContain('16:9 (wide)');
    expect(html).toContain('9:16 (story/reel)');
    expect(html).toContain('Padding style');
    expect(html).toContain('Blurred photo background');
    expect(html).toContain('Extra padding (zoom out)');
    expect(html).toContain('The whole photo stays');
    expect(html).toContain('Add padding');
    expect(html).not.toContain('ছবিতে প্যাডিং দিন');
  });
});
