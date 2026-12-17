// Eduvelto — server-rendered HTML evidence for ImageCircleCropTool
// (pi7 image-tools build, 5 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (image input + shape select + crop button) in bn AND en,
// and that the empty state shows no download link or bogus result.
// Crop/shape math is covered by the imageCircleCrop logic tests;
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
    import('../ImageCircleCropTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ImageCircleCropTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ImageCircleCropTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ImageCircleCropTool rendered HTML', () => {
  it('renders the form in Bangla with image input, shape select and crop button', async () => {
    const html = await renderTool('bn');
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Circle Crop Image');
    expect(html).toContain('ছবির ফাইল');
    expect(html).toContain('id="circle-crop-file"');
    expect(html).toContain('আকৃতি');
    expect(html).toContain('গোল (বৃত্ত)');
    expect(html).toContain('গোল কোণা');
    expect(html).toContain('চারকোনা (সাধারণ ক্রপ)');
    expect(html).toContain('স্বচ্ছ PNG');
    expect(html).toContain('কেটে নিন');
  });

  it('empty state shows no sliders, preview canvas, download link or result', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('id="circle-crop-x"');
    expect(html).not.toContain('<canvas');
    expect(html).not.toContain('circle-crop.png');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ডাউনলোড করুন');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Circle Crop Image');
    expect(html).toContain('Image file');
    expect(html).toContain('Shape');
    expect(html).toContain('Circle');
    expect(html).toContain('Rounded corners');
    expect(html).toContain('Rectangle (plain crop)');
    expect(html).toContain('transparent PNG');
    expect(html).toContain('Crop it');
    expect(html).not.toContain('গোল করে ছবি কাটুন');
  });
});
