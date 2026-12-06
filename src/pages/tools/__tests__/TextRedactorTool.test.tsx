// Eduvelto — server-rendered HTML evidence for TextRedactorTool
// (Privacy batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (input + options panel + run button) in bn AND en, and
// that the empty state shows no result or alert. The conversion
// logic is covered by the lib tests; this file covers the UI wiring only.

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
    import('../TextRedactorTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { TextRedactorTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(TextRedactorTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('TextRedactorTool rendered HTML', () => {
  it('renders the input and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Text Redactor');
    expect(html).toContain('শেয়ার করার আগে লেখা থেকে ইমেইল');
    expect(html).toContain('id="redactor-input"');
    expect(html).toContain('লুকান');
    expect(html).toContain('সব ফোন নম্বর কি ধরা পড়বে?');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
  });

  it('empty state shows no result and no alert', async () => {
    const html = await renderTool();
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('id="redactor-output"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Text Redactor');
    expect(html).toContain('Hide email addresses, phone numbers, card numbers');
    expect(html).toContain('Redact');
    expect(html).toContain('Will it catch every phone number?');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('লুকান');
  });
});
