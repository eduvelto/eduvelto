// Eduvelto — server-rendered HTML evidence for ChmodCalculatorTool
// (Developer batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the tick
// grid, the octal input and the default 644 result render in bn AND
// en. The bit logic is covered by the chmodCalculator logic tests;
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
    import('../ChmodCalculatorTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ChmodCalculatorTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ChmodCalculatorTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ChmodCalculatorTool rendered HTML', () => {
  it('renders the tick grid, octal input and default 644 result in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Chmod Calculator');
    expect(html).toContain('মালিক, গ্রুপ আর অন্যদের');
    expect(html).toContain('id="chmod-octal"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('অনুমতি টিক দিন');
    expect(html).toContain('বিশেষ বিট');
    expect(html).toContain('হিসাব করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('644 আর 755 মানে কী?');
  });

  it('shows the default 644 result with its rwx form and command', async () => {
    const html = await renderTool();
    expect(html).toContain('role="status"');
    expect(html).toContain('644');
    expect(html).toContain('rw-r--r--');
    expect(html).toContain('chmod 644 filename');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Chmod Calculator');
    expect(html).toContain('Tick read, write and execute');
    expect(html).toContain('Set your options');
    expect(html).toContain('Special bits');
    expect(html).toContain('Calculate');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('হিসাব করুন');
  });
});
