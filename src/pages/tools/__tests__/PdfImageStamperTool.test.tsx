// Eduvelto — server-rendered HTML evidence for PdfImageStamperTool
// (PDF batch, final edit quintet, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zones + options panel + run button) in bn AND en,
// and that the empty state shows no download link and no bogus
// result. The async stamp logic is covered by the pdfImageStamper
// logic tests; this file covers the UI wiring only.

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
    import('../PdfImageStamperTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfImageStamperTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfImageStamperTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfImageStamperTool rendered HTML', () => {
  it('renders the drop zones and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Add Image to PDF');
    expect(html).toContain('লোগো, সিল বা স্বাক্ষরের ছবি');
    expect(html).toContain('id="pdf-image-stamp-pdf"');
    expect(html).toContain('id="pdf-image-stamp-image"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('অবস্থান');
    expect(html).toContain('প্রস্থ');
    expect(html).toContain('স্বচ্ছতা');
    expect(html).toContain('নমুনা PDF ও লোগো দিয়ে চেষ্টা করুন');
    expect(html).toContain('ছবি বসান');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('JPG ছবির চারপাশে সাদা বাক্স দেখা যাচ্ছে কেন?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('stamped.pdf');
    expect(html).not.toContain('ছবি বসানো হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Add Image to PDF');
    expect(html).toContain('Place a logo, stamp or scanned signature');
    expect(html).toContain('Set your options');
    expect(html).toContain('Position');
    expect(html).toContain('Opacity');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('লোগো, সিল বা স্বাক্ষরের ছবি');
  });
});
