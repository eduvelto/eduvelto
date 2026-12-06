// Eduvelto — server-rendered HTML evidence for PhotoToSketchTool
// (Images batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel + run button) in bn AND en, and
// that the empty state shows no download link and no bogus result.
// The colour-dodge math is covered by the photoToSketch logic tests;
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
    import('../PhotoToSketchTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PhotoToSketchTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PhotoToSketchTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PhotoToSketchTool rendered HTML', () => {
  it('renders the drop zone and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Photo to Sketch');
    expect(html).toContain('ছবিকে পেন্সিলে');
    expect(html).toContain('id="sketch-files"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('লাইনের নরমতা');
    expect(html).toContain('লাইনের গাঢ়ত্ব');
    expect(html).toContain('স্কেচ বানান');
    expect(html).toContain('নমুনা ছবি দিয়ে চেষ্টা করুন');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('এটি কি হাতে আঁকা');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('-sketch.png');
    expect(html).not.toContain('পেন্সিল স্কেচ হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Photo to Sketch');
    expect(html).toContain('Turn a photo into a pencil drawing');
    expect(html).toContain('Set your options');
    expect(html).toContain('Line softness');
    expect(html).toContain('Line darkness');
    expect(html).toContain('Make the sketch');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('স্কেচ বানান');
  });
});
