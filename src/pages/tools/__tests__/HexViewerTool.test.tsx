// Eduvelto — server-rendered HTML evidence for HexViewerTool
// (Files batch, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel + run button) in bn AND en,
// and that the empty state shows no dump. The dump logic is
// covered by the hexViewer tests; this file covers the UI wiring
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
    import('../HexViewerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { HexViewerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(HexViewerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('HexViewerTool rendered HTML', () => {
  it('renders the drop zone and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Hex Viewer');
    expect(html).toContain('ক্লাসিক হেক্স ডাম্প');
    expect(html).toContain('id="hex-viewer-file"');
    expect(html).toContain('id="hex-start"');
    expect(html).toContain('কোন বাইট থেকে শুরু করবেন');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('নমুনা ফাইল দিয়ে চেষ্টা করুন');
    expect(html).toContain('বাইটগুলো দেখান');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('শুধু ৬৪ KB কেন?');
  });

  it('empty state shows no dump and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('বাইট দেখানো হচ্ছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Hex Viewer');
    expect(html).toContain('Open any file as a classic hex dump');
    expect(html).toContain('Set your options');
    expect(html).toContain('Start at byte');
    expect(html).toContain('Show the bytes');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('বাইটগুলো দেখান');
  });
});
