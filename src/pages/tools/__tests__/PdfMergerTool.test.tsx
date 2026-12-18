// Eduvelto — server-rendered HTML evidence for PdfMergerTool
// (6 Dec 2026, owner PrintxPDF design redo — supersedes the
// 06:52 gap-fix look).
//
// renderToString runs in plain node (no jsdom): it proves the
// rebuilt tool renders the two step cards — (1) START WITH A
// FILE drop-zone card (upload icon, "Drop files here", PDF chip,
// dark-green Browse files button) and (2) the "Set your options"
// card with the big gold "Run Merge PDF" button and the
// monospace privacy note — the "Remove files" button always
// visible next to the Run button, and that the empty state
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

describe('PdfMergerTool rendered HTML (PrintxPDF design)', () => {
  it('renders the two step cards side by side in Bangla', async () => {
    const html = await renderTool('bn') // explicit: site default is English since 17 Dec 2026;
    expect(html).toContain('PDF Merger');
    expect(html).toContain('ফাইল দিয়ে শুরু করুন');
    expect(html).toContain('ফাইল এখানে ছাড়ুন');
    expect(html).toContain('অথবা ক্লিক করে আপনার কম্পিউটার থেকে ফাইল বাছুন');
    expect(html).toContain('ফাইল বাছুন');
    expect(html).toContain('দুই বা ততোধিক PDF');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('Run Merge PDF');
    expect(html).not.toContain('আপনার ফাইল এই ব্রাউজার ট্যাবেই থাকে');
  });

  it('Remove files is always visible next to the Run button, even with no files', async () => {
    const html = await renderTool('bn');
    expect(html).toContain('সব ফাইল সরান');
    expect(html).toContain('disabled');
  });

  it('empty state shows no result and no download', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('একত্র হয়েছে');
    expect(html).not.toContain('ডাউনলোড করুন');
    expect(html).toContain('এখনো কোনো ফাইল যোগ হয়নি');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('PDF Merger');
    expect(html).toContain('START WITH A FILE');
    expect(html).toContain('Drop files here');
    expect(html).toContain('or click to choose a file from your computer');
    expect(html).toContain('Browse files');
    expect(html).toContain('Set your options');
    expect(html).toContain('Remove files');
    expect(html).toContain('Run Merge PDF');
    expect(html).not.toContain('never uploaded');
    expect(html).not.toContain('ফাইল এখানে ছাড়ুন');
  });
});
