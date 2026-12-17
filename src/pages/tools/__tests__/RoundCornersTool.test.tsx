// Eduvelto — server-rendered HTML evidence for RoundCornersTool
// (Images batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel + run button) in bn AND en, and
// that the empty state shows no download link and no bogus result.
// The corner pixel math is covered by the imageRoundCorners logic
// tests; this file covers the UI wiring only.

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
    import('../RoundCornersTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { RoundCornersTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(RoundCornersTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('RoundCornersTool rendered HTML', () => {
  it('renders the drop zone and options panel side by side in Bangla', async () => {
    const html = await renderTool('bn');
    expect(html).toContain('Round Corners');
    expect(html).toContain('ছবির কোণাগুলো');
    expect(html).toContain('id="round-corners-files"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('কোণার ব্যাসার্ধ');
    expect(html).toContain('মাপের একক');
    expect(html).toContain('আউটপুট ফরম্যাট');
    expect(html).toContain('কোণা গোল করুন');
    expect(html).toContain('নমুনা ছবি দিয়ে চেষ্টা করুন');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('JPG কেন দেওয়া হয় না?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('-rounded.png');
    expect(html).not.toContain('কোণা গোল করা হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Round Corners');
    expect(html).toContain('Give images rounded corners');
    expect(html).toContain('Set your options');
    expect(html).toContain('Corner radius');
    expect(html).toContain('Radius unit');
    expect(html).toContain('Round the corners');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('কোণা গোল করুন');
  });
});
