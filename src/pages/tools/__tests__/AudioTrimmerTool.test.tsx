// Eduvelto — server-rendered HTML evidence for AudioTrimmerTool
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
    import('../AudioTrimmerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { AudioTrimmerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(AudioTrimmerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('AudioTrimmerTool rendered HTML', () => {
  it('renders the input and options panel in Bangla', async () => {
    const html = await renderTool('bn') // explicit: site default is English since 17 Dec 2026;
    expect(html).toContain('Audio Trimmer');
    expect(html).toContain('অডিও ফাইলের একটি অংশ শুরু ও শেষের সময় দিয়ে কেটে নিন');
    expect(html).toContain('id="audio-trim-file"');
    expect(html).toContain('id="audio-trim-start"');
    expect(html).toContain('id="audio-trim-end"');
    expect(html).toContain('id="audio-trim-fade-in"');
    expect(html).toContain('id="audio-trim-fade-out"');
    expect(html).toContain('অডিও কেটে WAV ডাউনলোড করুন');
    // Below-the-fold sections live in toolsMeta + the shared shell
    // now, not in this component (6 Dec 2026 content alignment).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('কাটা অংশের দৈর্ঘ্য');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Audio Trimmer');
    expect(html).toContain('Cut a section out of an audio file by start and end time');
    expect(html).toContain('Trim the audio and download the WAV');
    expect(html).not.toContain('অডিও কেটে WAV ডাউনলোড করুন');
  });
});
