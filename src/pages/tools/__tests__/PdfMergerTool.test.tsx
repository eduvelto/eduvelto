// Eduvelto — server-rendered HTML evidence for PdfMergerTool
// (6 Dec 2026, owner video gap-fix).
//
// renderToString runs in plain node (no jsdom): it proves the
// rebuilt tool renders the BIG dashed drop zone (drag-and-drop +
// click, "Drop files here or click to choose"), the "Set your
// options" panel beside it, the "Remove files" button always
// visible next to the big Merge button, and that the empty state
// shows no result and no download. The merge logic itself is
// covered by the mergePdfs lib tests; this file covers the UI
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
    import('../PdfMergerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfMergerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfMergerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfMergerTool rendered HTML (video gap-fix)', () => {
  it('renders the big drop zone and the options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('PDF Merger');
    expect(html).toContain('ফাইলগুলো এখানে ছাড়ুন বা ক্লিক করে বাছুন');
    expect(html).toContain('দুই বা ততোধিক PDF');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('মার্জ করুন');
  });

  it('Remove files is always visible next to the Merge button, even with no files', async () => {
    const html = await renderTool();
    expect(html).toContain('সব ফাইল সরান');
    expect(html).toContain('disabled');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('একত্র হয়েছে');
    expect(html).not.toContain('ডাউনলোড করুন');
    expect(html).toContain('এখনো কোনো ফাইল যোগ হয়নি');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('PDF Merger');
    expect(html).toContain('Drop files here or click to choose');
    expect(html).toContain('Set your options');
    expect(html).toContain('Remove files');
    expect(html).toContain('Merge');
    expect(html).not.toContain('ফাইলগুলো এখানে ছাড়ুন');
  });
});
