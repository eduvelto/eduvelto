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
    const html = await renderTool('bn') // explicit: site default is English since 17 Dec 2026;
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
    // Held bundle (11 Dec 2026): searchable-PDF opt-in checkbox in
    // the options column, with the honest Bangla-words note.
    expect(html).toContain('PDF-এ লেখার স্তর যোগ করুন (OCR)');
    expect(html).toContain('বাংলা শব্দ লেখার স্তরে আসে না');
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
    const html = await renderTool('bn');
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

  it('v0.2.8 Phase 2/3: presets, OCR, PDF import, TXT/DOCX and library render', async () => {
    const html = await renderTool('bn');
    // Presets (by size, never "detected").
    expect(html).toContain('স্ক্যানের ধরন (আকার অনুযায়ী)');
    expect(html).toContain('আইডি / ড্রাইভিং লাইসেন্স');
    expect(html).toContain('পাসপোর্ট');
    expect(html).toContain('বিজনেস কার্ড');
    expect(html).toContain('রসিদ');
    expect(html).toContain('বই');
    expect(html).not.toContain('শনাক্ত করা হয়েছে');
    // OCR + honest limits + text/Word exports.
    expect(html).toContain('লেখা বের করুন (OCR)');
    expect(html).toContain('সব পাতার লেখা বের করুন');
    expect(html).toContain('হাতের লেখা বা ঝাপসা ছবি ভালো পড়ে না');
    expect(html).toContain('সব লেখা TXT (.txt)');
    expect(html).toContain('Word (.docx)');
    // PDF import.
    expect(html).toContain('PDF ইমপোর্ট করুন');
    // Library panel (Recent / Favorites / Folders + search; SSR
    // shows the loading state — the list loads in an effect).
    expect(html).toContain('লাইব্রেরি');
    expect(html).toContain('সাম্প্রতিক');
    expect(html).toContain('পছন্দের');
    expect(html).toContain('ফোল্ডার');
    expect(html).toContain('নাম দিয়ে খুঁজুন');
    expect(html).toContain('লোড হচ্ছে…');
  });

  it('v0.2.8 Phase 2/3 in English: presets, OCR, import and library render', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Scan preset (by size)');
    expect(html).toContain('ID / Driving Licence');
    expect(html).toContain('Passport');
    expect(html).toContain('Business Card');
    expect(html).toContain('Receipt');
    expect(html).toContain('Book');
    expect(html).toContain('Extract text (OCR)');
    expect(html).toContain('Extract text from all pages');
    expect(html).toContain('handwriting or blurry photos read poorly');
    expect(html).toContain('All text as TXT (.txt)');
    expect(html).toContain('Word (.docx)');
    expect(html).toContain('Import PDF');
    expect(html).toContain('Library');
    expect(html).toContain('Recent');
    expect(html).toContain('Favorites');
    expect(html).toContain('Folders');
    expect(html).toContain('Search by name');
    expect(html).toContain('Loading…');
  });
});
