// Eduvelto — server-rendered HTML evidence for CensorPhotoTool
// (pi7 image-tools build, 5 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (image input + mode + block size + censor button) in bn AND
// en, that the honest "not face detection" copy is present, and that
// the empty state shows no download link or bogus result. Region /
// strength validation is covered by the censorPhoto logic tests; this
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
    import('../CensorPhotoTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { CensorPhotoTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(CensorPhotoTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('CensorPhotoTool rendered HTML', () => {
  it('renders the form in Bangla with the honest no-face-detection copy', async () => {
    const html = await renderTool('bn');
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Censor Photo');
    expect(html).toContain('ছবির ফাইল');
    expect(html).toContain('id="censor-file"');
    expect(html).toContain('ঢাকার ধরন');
    expect(html).toContain('পিক্সেলেট (ব্লক)');
    expect(html).toContain('ঝাপসা (ব্লার)');
    expect(html).toContain('ব্লকের আকার (পিক্সেল)');
    expect(html).toContain('id="censor-block"');
    expect(html).toContain('ঢেকে দিন');
    // Mandatory honest copy: hand-chosen region, not face detection.
    expect(html).toContain('মুখ শনাক্ত করে না');
    expect(html).toContain('নিজে থেকে খুঁজে পায় না');
  });

  it('empty state shows no sliders, preview canvas, download link or result', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('id="censor-x"');
    expect(html).not.toContain('<canvas');
    expect(html).not.toContain('censored.jpg');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ডাউনলোড করুন');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Censor Photo');
    expect(html).toContain('Image file');
    expect(html).toContain('Censor method');
    expect(html).toContain('Pixelate (blocks)');
    expect(html).toContain('Blur');
    expect(html).toContain('Block size (pixels)');
    expect(html).toContain('Censor it');
    expect(html).toContain('not face detection');
    expect(html).toContain('does not find faces automatically');
    expect(html).not.toContain('ছবির অংশ ঢাকুন');
  });
});
