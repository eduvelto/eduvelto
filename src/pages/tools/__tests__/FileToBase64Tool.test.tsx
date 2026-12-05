// Eduvelto — server-rendered HTML evidence for FileToBase64Tool
// (Files batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel + run button) in bn AND en,
// and that the empty state shows no output. The encoding logic is
// covered by the fileToBase64 tests; this file covers the UI wiring
// only.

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
    import('../FileToBase64Tool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { FileToBase64Tool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(FileToBase64Tool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('FileToBase64Tool rendered HTML', () => {
  it('renders the drop zone and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('File to Base64');
    expect(html).toContain('যেকোনো ফাইলকে Base64 লেখায় বদলান');
    expect(html).toContain('id="file-to-base64-file"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('আউটপুটের ধরন');
    expect(html).toContain('শুধু Base64 লেখা');
    expect(html).toContain('নমুনা ফাইল দিয়ে চেষ্টা করুন');
    expect(html).toContain('Base64-এ রূপান্তর করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('ফলাফল ফাইলের চেয়ে বড় কেন?');
  });

  it('empty state shows no output and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('এনকোড হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('File to Base64');
    expect(html).toContain('Turn any file into Base64 text');
    expect(html).toContain('Set your options');
    expect(html).toContain('Output format');
    expect(html).toContain('Plain Base64');
    expect(html).toContain('Encode to Base64');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('Base64-এ রূপান্তর করুন');
  });
});
