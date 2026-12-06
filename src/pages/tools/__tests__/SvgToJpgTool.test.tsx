// Eduvelto — server-rendered HTML evidence for SvgToJpgTool
// (Images batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (SVG paste box + options panel + run button) in bn AND en,
// and that the empty state shows no download link and no bogus
// result. Size/quality validation is covered by the svgToJpg logic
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
    import('../SvgToJpgTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { SvgToJpgTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(SvgToJpgTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('SvgToJpgTool rendered HTML', () => {
  it('renders the paste box and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('SVG to JPG');
    expect(html).toContain('SVG লোগো');
    expect(html).toContain('id="svg-jpg-file"');
    expect(html).toContain('id="svg-jpg-code"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('প্রস্থ (পিক্সেল)');
    expect(html).toContain('JPG কোয়ালিটি');
    expect(html).toContain('JPG বানান');
    expect(html).toContain('উদাহরণ বসান');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('স্বচ্ছতা JPG-তে কী হয়?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('JPG তৈরি হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('SVG to JPG');
    expect(html).toContain('Convert an SVG logo');
    expect(html).toContain('Set your options');
    expect(html).toContain('Width (pixels)');
    expect(html).toContain('JPG quality');
    expect(html).toContain('Make JPG');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('JPG বানান');
  });
});
