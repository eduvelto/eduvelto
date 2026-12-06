// Eduvelto — server-rendered HTML evidence for AudioVolumeBoosterTool
// (Media batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (input + options panel + run button) in bn AND en, and
// that the empty state shows no download link and no bogus result.
// The conversion logic is covered by the lib tests; this file covers
// the UI wiring only.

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
    import('../AudioVolumeBoosterTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { AudioVolumeBoosterTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(AudioVolumeBoosterTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('AudioVolumeBoosterTool rendered HTML', () => {
  it('renders the input and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Audio Volume Booster');
    expect(html).toContain('অডিওর ভলিউম ১২ dB পর্যন্ত বাড়ান বা কমান');
    expect(html).toContain('id="audio-volume-file"');
    expect(html).toContain('id="audio-volume-db"');
    expect(html).toContain('id="audio-volume-db-number"');
    expect(html).toContain('id="audio-volume-normalize"');
    expect(html).toContain('ভলিউম বদলে WAV ডাউনলোড করুন');
    // Below-the-fold sections live in toolsMeta + the shared shell
    // now, not in this component (6 Dec 2026 content alignment).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('সবচেয়ে জোরালো পিক আগে ছিল');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Audio Volume Booster');
    expect(html).toContain('Raise or lower the volume of an audio file by up to 12 dB');
    expect(html).toContain('Change the volume and download the WAV');
    expect(html).not.toContain('ভলিউম বদলে WAV ডাউনলোড করুন');
  });
});
