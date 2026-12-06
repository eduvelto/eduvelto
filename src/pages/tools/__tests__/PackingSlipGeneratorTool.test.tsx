// Eduvelto — server-rendered HTML evidence for
// PackingSlipGeneratorTool (Business batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (input + options panel + run button) in bn AND en, and
// that the empty state shows no download link and no bogus result.
// The document logic is covered by the lib tests; this file covers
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
    import('../PackingSlipGeneratorTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PackingSlipGeneratorTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PackingSlipGeneratorTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PackingSlipGeneratorTool rendered HTML', () => {
  it('renders the input and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Packing Slip Generator');
    expect(html).toContain('পার্সেলের জন্য প্যাকিং স্লিপ ছাপান');
    expect(html).toContain('id="shop-name"');
    expect(html).toContain('id="packing-items"');
    expect(html).toContain('id="order-number"');
    expect(html).toContain('id="ship-date"');
    expect(html).toContain('প্যাকিং স্লিপ বানান');
    expect(html).toContain('এটা কি শিপিং লেবেল বানায়?');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('প্যাকিং স্লিপ তৈরি হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Packing Slip Generator');
    expect(html).toContain('Print a packing slip for a parcel');
    expect(html).toContain('Make the packing slip');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('প্যাকিং স্লিপ বানান');
  });
});
