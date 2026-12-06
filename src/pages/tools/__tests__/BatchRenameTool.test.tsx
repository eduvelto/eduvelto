// Eduvelto — server-rendered HTML evidence for BatchRenameTool
// (Files batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel + run button) in bn AND en,
// and that the empty state shows no preview. The rename logic is
// covered by the batchRename tests; this file covers the UI wiring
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
    import('../BatchRenameTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { BatchRenameTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(BatchRenameTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('BatchRenameTool rendered HTML', () => {
  it('renders the drop zone and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Batch Rename');
    expect(html).toContain('অনেকগুলো ফাইল একসাথে নতুন নাম দিন');
    expect(html).toContain('id="batch-rename-files"');
    expect(html).toContain('id="rename-pattern"');
    expect(html).toContain('id="rename-order"');
    expect(html).toContain('id="rename-find"');
    expect(html).toContain('id="rename-case"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('নমুনা ফাইল দিয়ে চেষ্টা করুন');
    expect(html).toContain('ফাইলগুলো নতুন নামে সাজান');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('আমার কম্পিউটারের ফাইলের নাম');
  });

  it('empty state shows no preview and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('প্রিভিউ — পুরনো নাম');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Batch Rename');
    expect(html).toContain('Rename many files at once');
    expect(html).toContain('Set your options');
    expect(html).toContain('Rename pattern');
    expect(html).toContain('Rename the files');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('ফাইলগুলো নতুন নামে সাজান');
  });
});
