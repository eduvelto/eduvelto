// Eduvelto — server-rendered HTML evidence for PdfCompressorTool
// (100-Tools Project, Phase 2, Wave 3).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (PDF file input + compress button) in bn AND en, and that
// the empty state shows no download link and no bogus before/after
// sizes. The async compress logic is covered by the pdfCompressor
// logic tests; this file covers the UI wiring only — including the
// target-size section (5 Dec 2026, pi7 model, owner order): it is
// ALWAYS visible at the top with 100/200/300/500 KB + 1 MB preset
// chips and a custom KB/MB input — the old "Custom size" chip hid
// it and users could not find it. The target-enabled state (the
// state a preset chip's click handler sets, rendered here via the
// component's initialTargetEnabled entry point) shows the same
// number field + KB/MB selector. There is no jsdom in this repo, so
// the click itself is not simulated; the engine's honest target-met
// / target-missed states are covered by pdfCompressor.test.ts.

import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

async function renderTool(storedLang?: string, initialTargetEnabled = false, initialFineTune = false): Promise<string> {
  const store: Record<string, string> = {};
  store['eduvelto-language'] = storedLang ?? 'bn';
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
    import('../PdfCompressorTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfCompressorTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    // JSX (not React.createElement): createElement's overloads do not
    // accept props on a component whose props parameter has a default
    // value, while JSX checks the same component fine.
    return renderToString(
      <LanguageProvider>
        <PdfCompressorTool initialTargetEnabled={initialTargetEnabled} initialFineTune={initialFineTune} />
      </LanguageProvider>,
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfCompressorTool rendered HTML', () => {
  it('renders the form in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('পিডিএফ ছোট করুন');
    expect(html).toContain('পিডিএফ ফাইল');
    expect(html).toContain('id="pdf-compress-file"');
    expect(html).toContain('ছোট করুন');
    expect(html).not.toContain('আপলোড হয় না');
    // Option cut (P2-1, 7 Dec 2026): the everyday view is 3 levels +
    // target size. Defaults are Light / Print (quality 85, DPI 300 —
    // owner order 7 Dec 2026; the old Balanced/Web 70/150 is stale).
    expect(html).toContain('কমপ্রেশন লেভেল');
    expect(html).toContain('হালকা');
    expect(html).toContain('মাঝারি');
    expect(html).toContain('শক্তিশালী');
    expect(html).toContain('ফাইন-টিউন');
    // Target size is ALWAYS visible at the top (5 Dec 2026, pi7
    // model): preset chips + the number/unit inputs render in the
    // default state — the old "Custom size" chip that hid them is gone.
    expect(html).not.toContain('কাস্টম সাইজ');
    expect(html).toContain('লক্ষ্য আকার');
    expect(html).toContain('id="pdf-compress-target"');
    expect(html).toContain('লক্ষ্য ছাড়া');
    expect(html).toContain('২০০ KB');
    expect(html).toContain('৫০০ KB');
    expect(html).toContain('লক্ষ্য দিলে টুলটি মান ধাপে ধাপে কমিয়ে');
    // Presets, the Lossless level, the quality/DPI sliders and the
    // advanced options live behind Fine-tune — not in the default view.
    expect(html).not.toContain('প্রিসেট');
    expect(html).not.toContain('id="pdf-compress-quality"');
    expect(html).not.toContain('id="pdf-compress-dpi"');
    expect(html).not.toContain('উন্নত অপশন');
    expect(html).not.toContain('মেটাডেটা মুছুন');
    expect(html).not.toContain('সাদা-কালো');
    expect(html).not.toContain('কোনো ক্ষতি ছাড়া');
  });

  it('renders presets, Lossless, sliders and advanced options with Fine-tune open', async () => {
    const html = await renderTool(undefined, false, true);
    expect(html).toContain('প্রিসেট');
    expect(html).toContain('id="pdf-compress-quality"');
    expect(html).toContain('id="pdf-compress-dpi"');
    expect(html).toContain('ইমেইল (সবচেয়ে ছোট)');
    expect(html).toContain('ওয়েব');
    expect(html).toContain('প্রিন্ট মান');
    expect(html).toContain('উন্নত অপশন');
    expect(html).toContain('মেটাডেটা মুছুন');
    expect(html).toContain('সাদা-কালো');
    // Defaults are Light / Print (quality 85, DPI 300).
    expect(html).toContain('value="85"');
    expect(html).toContain('value="300"');
    // Lossless level (6 Dec 2026, Alignment 1A): the fourth level chip.
    expect(html).toContain('কোনো ক্ষতি ছাড়া');
    expect(html).toContain('মাঝারি');
  });

  it('shows the target number + unit inputs in the target-enabled state (Bangla)', async () => {
    const html = await renderTool(undefined, true);
    expect(html).toContain('লক্ষ্য আকার');
    expect(html).toContain('id="pdf-compress-target"');
    // Bangla-digit fix (20 Dec 2026): text+decimal so ০-৯ can be typed.
    expect(html).toContain('type="text"');
    expect(html).toContain('inputMode="decimal"');
    expect(html).toContain('placeholder="500"');
    expect(html).toContain('>KB<');
    expect(html).toContain('>MB<');
  });

  it('shows the target number + unit inputs in the target-enabled state (English)', async () => {
    const html = await renderTool('en', true);
    expect(html).toContain('Target size');
    expect(html).toContain('id="pdf-compress-target"');
    // Bangla-digit fix (20 Dec 2026): text+decimal so ০-৯ can be typed.
    expect(html).toContain('type="text"');
    expect(html).toContain('inputMode="decimal"');
    expect(html).toContain('placeholder="500"');
    expect(html).toContain('>KB<');
    expect(html).toContain('>MB<');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('compressed.pdf');
    expect(html).not.toContain('ডাউনলোড করুন');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Compress PDF');
    expect(html).toContain('PDF file');
    expect(html).not.toContain('পিডিএফ ছোট করুন');
    // Option cut (P2-1): presets, sliders and advanced options live
    // behind Fine-tune — the default view is 3 levels + target size.
    expect(html).not.toContain('Presets');
    expect(html).toContain('Compression level');
    expect(html).toContain('Fine-tune');
    expect(html).not.toContain('Image quality');
    expect(html).not.toContain('Max image resolution');
    // Target size is always visible (5 Dec 2026, pi7 model) — the
    // old "Custom size" chip that hid it is gone.
    expect(html).not.toContain('Email (smallest)');
    expect(html).not.toContain('Print quality');
    expect(html).not.toContain('Custom size');
    expect(html).toContain('Target size');
    expect(html).toContain('id="pdf-compress-target"');
    expect(html).toContain('No target');
    expect(html).toContain('200 KB');
    expect(html).not.toContain('Advanced options');
    expect(html).not.toContain('Strip metadata');
    expect(html).not.toContain('grayscale');
    // Lossless level (6 Dec 2026, Alignment 1A) lives behind
    // Fine-tune now (P2-1) — not in the default view.
    expect(html).not.toContain('Lossless');
    expect(html).toContain('Balanced');
  });

  it('shows the drag-and-drop hint, no clear button or progress before a file (17 Dec 2026)', async () => {
    const bn = await renderTool();
    expect(bn).toContain('টেনে এনে ছেড়েও দিতে পারেন');
    expect(bn).not.toContain('সব মুছে আবার শুরু করুন');
    expect(bn).not.toContain('role="progressbar"');
    const en = await renderTool('en');
    expect(en).toContain('drag and drop');
    expect(en).not.toContain('Clear and start again');
  });
});
