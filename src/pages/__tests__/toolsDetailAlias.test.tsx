// Eduvelto — tool slug alias redirect (6 Dec 2026).
//
// /bn/tools/pdf-resizer must land on the canonical PDF Resizer page
// (/bn/tools/pdf-page-resizer): the owner asked "pdf resizer koi"
// because the tool was not findable under that name. The alias is
// NOT a second tool — no meta entry, no sitemap entry —
// ToolsDetailPage resolves it with <Navigate> before the
// toolBySlug lookup (TOOL_SLUG_ALIASES in toolsMeta.ts).
//
// renderToString in plain node (same pattern as
// toolsDetailAds.test.tsx): <Navigate> is a no-op on the initial
// render in a StaticRouter (its useEffect never runs server-side),
// so the alias render is empty HTML — which still pins the branch:
// without the alias, the same URL renders the "Page not found"
// EmptyState. The resolver itself is unit-tested directly, and the
// real client-side redirect is verified on the dev server
// (Playwright: /bn/tools/pdf-resizer lands on the canonical URL).
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Route, Routes } from 'react-router-dom';
import ToolsDetailPage from '../ToolsDetailPage';
import { TOOL_SLUG_ALIASES, resolveToolSlug } from '../../lib/toolsMeta';

const mockLangState = vi.hoisted(() => ({ lang: 'bn' as 'bn' | 'en' }));

vi.mock('../../i18n/LanguageContext', () => ({
  useLanguage: () => ({
    lang: mockLangState.lang,
    tabLang: mockLangState.lang,
    t: (entry: { bn: string; en: string }) => entry[mockLangState.lang],
    setLanguage: () => {},
  }),
}));

function fakeWindow(): void {
  (globalThis as unknown as { window: unknown }).window = {
    location: { hostname: 'eduvelto.com', search: '', href: 'https://eduvelto.com/' },
    localStorage: {
      getItem: () => null,
      setItem: () => {},
    },
    history: { replaceState: () => {} },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
  };
}

function clearFakeWindow(): void {
  delete (globalThis as unknown as { window?: unknown }).window;
  delete (globalThis as unknown as { document?: unknown }).document;
}

function renderTool(path: string): string {
  fakeWindow();
  try {
    return renderToString(
      <StaticRouter location={path}>
        <Routes>
          <Route path="/:lang/tools/:slug" element={<ToolsDetailPage />} />
        </Routes>
      </StaticRouter>,
    );
  } finally {
    clearFakeWindow();
  }
}

describe('tool slug aliases', () => {
  it('pdf-resizer aliases to the canonical pdf-page-resizer slug', () => {
    expect(TOOL_SLUG_ALIASES).toEqual({
      'pdf-resizer': 'pdf-page-resizer',
      'reverse-text-generator': 'reverse-text',
      'readability-score-calculator': 'readability-score-checker',
      // 22 Dec 2026 short-name aliases (toolListingLinks.test.ts
      // guards the targets + the server-side 301s).
      base64: 'base64-encoder-decoder',
      'number-to-words': 'number-to-words-converter',
      'discount-calculator': 'discount-vat-profit-calculator',
      'text-reverser': 'reverse-text',
      'color-picker': 'color-converter',
      'color-picker-converter': 'color-converter',
      'binary-hex-octal-converter': 'binary-hex-octal-calculator',
      'invoice-maker': 'invoice-generator',
      // Area/perimeter names land on the combined area calculator
      // (registry + functions/[[path]].js TOOL_REDIRECTS agree).
      'area-perimeter-calculator': 'area-calculator',
      'area-and-perimeter-calculator': 'area-calculator',
      'perimeter-calculator': 'area-calculator',
    });
    expect(resolveToolSlug('pdf-resizer')).toBe('pdf-page-resizer');
  });

  it('resolveToolSlug is the identity for canonical and unknown slugs', () => {
    expect(resolveToolSlug('pdf-page-resizer')).toBe('pdf-page-resizer');
    expect(resolveToolSlug('pdf-merger')).toBe('pdf-merger');
    expect(resolveToolSlug('no-such-tool')).toBe('no-such-tool');
  });

  it('/bn/tools/pdf-resizer redirects (renders the Navigate, not the 404)', () => {
    mockLangState.lang = 'bn';
    const html = renderTool('/bn/tools/pdf-resizer');
    // <Navigate> renders null server-side: no 404 EmptyState, no
    // tool content — the client-side effect performs the redirect.
    expect(html).toBe('');
    expect(html).not.toContain('পাতা পাওয়া যায়নি');
  });

  it('/bn/tools/pdf-page-resizer renders the canonical PDF Resizer page', () => {
    mockLangState.lang = 'bn';
    const html = renderTool('/bn/tools/pdf-page-resizer');
    expect(html).toContain('PDF Resizer');
    // Code-split 6 Dec 2026: the tool UI is React.lazy, so SSR
    // renders the loading fallback, not the tool's own step text
    // ('ফাইল দিয়ে শুরু করুন' is tool-UI-only; the live client
    // shows it after hydration — verified by Playwright).
    expect(html).toContain('লোড হচ্ছে…');
    // 22 Dec 2026 empty-card flash fix: the fallback is a skeleton
    // with reserved height, not a lone centred line.
    expect(html).toContain('ev-skeleton');
    expect(html).toContain('min-height:320px');
    expect(html).not.toContain('ফাইল দিয়ে শুরু করুন');
    expect(html).not.toContain('পাতা পাওয়া যায়নি');
  });

  it('/en/tools/pdf-resizer redirects too (language prefix kept)', () => {
    mockLangState.lang = 'en';
    const html = renderTool('/en/tools/pdf-resizer');
    expect(html).toBe('');
    expect(html).not.toContain('Page not found');
  });
});
