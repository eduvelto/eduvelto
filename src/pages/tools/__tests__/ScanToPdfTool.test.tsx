// Eduvelto — server-rendered HTML evidence for ScanToPdfTool
// (PDF batch 4, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (camera panel + photo drop zone + options panel + run
// button) in bn AND en, and that the empty state shows no filmstrip
// and no result. Camera capture and assembly are browser-only and
// covered by the scanToPdf logic tests; this file covers UI wiring.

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
    import('../ScanToPdfTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ScanToPdfTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ScanToPdfTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ScanToPdfTool rendered HTML', () => {
  it('renders the camera panel, photo drop zone and options panel in Bangla', async () => {
    const html = await renderTool();
    // The hero headline is the English display name in both locales
    // (unified-shell display-name rule in toolUi.tsx); the Bangla
    // title "ডক স্ক্যানার" lives in toolsMeta and the page shell.
    expect(html).toContain('Doc Scanner');
    expect(html).toContain('ফোনের ক্যামেরা বা ওয়েবক্যাম দিয়ে পাতার পর পাতা ছবি তুলুন');
    expect(html).toContain('ক্যামেরা শুরু করুন');
    expect(html).toContain('id="scan-pdf-files"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('ছবির আকারের মতো');
    expect(html).toContain('সবগুলো সাদা-কালো');
    expect(html).toContain('সবগুলো অটো এনহ্যান্স');
    expect(html).toContain('সবগুলো ৯০° ঘোরান');
    expect(html).toContain('PDF হিসেবে সংরক্ষণ করুন');
    // v2 Phase 1: the tilted-page note now promises smart crop, and the
    // file picker accepts several photos at once.
    expect(html).toContain('স্মার্ট ক্রপ নিজে থেকে সোজা করে দেয়');
    expect(html).toContain('multiple');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('বাঁকা বা কোণাকুণি পাতা কি সোজা হবে?');
  });

  it('empty state shows no filmstrip and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('পাতা 1');
    expect(html).not.toContain('পাতার PDF তৈরি হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Doc Scanner');
    expect(html).toContain('Turn your phone camera or webcam into a scanner');
    expect(html).toContain('Start camera');
    expect(html).toContain('Set your options');
    expect(html).toContain('Fit image');
    expect(html).toContain('All B&amp;W');
    expect(html).toContain('All Auto Enhance');
    expect(html).toContain('Rotate all 90°');
    expect(html).toContain('Save as PDF');
    expect(html).toContain('smart crop straightens them automatically');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('ফোনের ক্যামেরা বা ওয়েবক্যাম দিয়ে পাতার পর পাতা ছবি তুলুন');
  });
});
