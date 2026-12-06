// Eduvelto — server-rendered HTML evidence for SplitFileTool
// (Files batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel + run button) in bn AND en,
// and that the empty state shows no parts list. The split logic is
// covered by the splitJoinFiles tests; this file covers the UI
// wiring only.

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
    import('../SplitFileTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { SplitFileTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(SplitFileTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('SplitFileTool rendered HTML', () => {
  it('renders the drop zone and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Split File');
    expect(html).toContain('বড় ফাইলকে আপনার পছন্দের মাপের অংশে ভাগ করুন');
    expect(html).toContain('id="split-file-file"');
    expect(html).toContain('id="split-part-size"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('ভাগ করার নিয়ম');
    expect(html).toContain('নমুনা ফাইল দিয়ে চেষ্টা করুন');
    expect(html).toContain('ফাইল ভাগ করুন');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('অংশগুলো আবার জোড়া দেব কীভাবে?');
  });

  it('empty state shows no parts list and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('অংশে ভাগ হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Split File');
    expect(html).toContain('Split a large file into numbered parts');
    expect(html).toContain('Set your options');
    expect(html).toContain('Part size (MB)');
    expect(html).toContain('Split the file');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('ফাইল ভাগ করুন');
  });
});
