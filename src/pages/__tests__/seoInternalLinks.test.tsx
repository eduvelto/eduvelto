// SEO internal-links audit (22 Dec 2026).
//
// Findings pinned here:
// 1. The sitemap convert-pair pages (/{lang}/convert/<pair>) had no
//    inbound link from any hub — only each other's related-pairs
//    lists. LifeConvertersPage (both /life/converters and the
//    /tools/unit-converter variant) now links every SITEMAP pair
//    (and no noindex registry pair) in the page's own language.
// 2. /creator and /sports are sitemap pages that no hub/footer
//    linked to; the footer Learn column now links both.
// 3. 'creator' was missing from LEGACY_PUBLIC_SEGMENTS, so LangLink
//    never prefixed /creator and the client LegacyRedirect fell
//    back to /en home; the bare URL now resolves to /{lang}/creator.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { CONVERT_PAIRS, SITEMAP_PAIRS } from '../../lib/convertPairs';
import { NEWS_ITEMS } from '../../lib/news';
import { legacyRedirectTarget } from '../../lib/langRouting';
import { langAwareTo } from '../../components/LangLink';

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

function setupWindow(lang: 'bn' | 'en') {
  const store: Record<string, string> = { 'eduvelto-language': lang };
  (globalThis as unknown as { window: unknown }).window = {
    location: { search: '', href: 'https://eduvelto.com/', hostname: 'eduvelto.com' },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
    history: { replaceState: () => undefined },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
    title: 'Eduvelto',
  };
}

async function renderConverters(lang: 'bn' | 'en', variant: 'life' | 'tool'): Promise<string> {
  setupWindow(lang);
  vi.resetModules();
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { default: Page } = await import('../LifeConvertersPage');
  return renderToString(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(MemoryRouter, null, React.createElement(Page, { variant })),
    ),
  );
}

async function renderFooter(lang: 'bn' | 'en'): Promise<string> {
  setupWindow(lang);
  vi.resetModules();
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { default: Footer } = await import('../../components/Footer');
  return renderToString(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(MemoryRouter, null, React.createElement(Footer)),
    ),
  );
}

describe('convert-pair hub links (22 Dec 2026)', () => {
  it('links every sitemap pair, and no noindex pair, from both variants in both languages', async () => {
    const sitemapSlugs = new Set(SITEMAP_PAIRS.map((p) => p.slug));
    const noindexSlugs = CONVERT_PAIRS.map((p) => p.slug).filter((s) => !sitemapSlugs.has(s));
    expect(SITEMAP_PAIRS.length).toBeGreaterThan(0);
    for (const lang of ['bn', 'en'] as const) {
      for (const variant of ['life', 'tool'] as const) {
        const html = await renderConverters(lang, variant);
        for (const slug of sitemapSlugs) {
          expect(html, `${lang}/${variant} missing /${lang}/convert/${slug}`).toContain(
            `href="/${lang}/convert/${slug}"`,
          );
        }
        for (const slug of noindexSlugs) {
          expect(html, `${lang}/${variant} links noindex /${lang}/convert/${slug}`).not.toContain(
            `href="/${lang}/convert/${slug}"`,
          );
        }
      }
    }
  });
});

describe('footer orphan hubs (22 Dec 2026)', () => {
  it('links /creator and /sports in the page language', async () => {
    for (const lang of ['bn', 'en'] as const) {
      const html = await renderFooter(lang);
      expect(html).toContain(`href="/${lang}/creator"`);
      expect(html).toContain(`href="/${lang}/sports"`);
      expect(html).toContain(`href="/${lang}/dictionary"`);
      expect(html).toContain(`href="/${lang}/english-course"`);
    }
  });
});

describe('news hub archive links (22 Dec 2026)', () => {
  it('prerendered hub HTML links every article, not only the first page of cards', async () => {
    for (const lang of ['bn', 'en'] as const) {
      setupWindow(lang);
      vi.resetModules();
      const { LanguageProvider } = await import('../../i18n/LanguageContext');
      const { default: Page } = await import('../NewsHubPage');
      const html = renderToString(
        React.createElement(
          LanguageProvider,
          null,
          React.createElement(MemoryRouter, null, React.createElement(Page)),
        ),
      );
      for (const item of NEWS_ITEMS) {
        expect(html, `${lang} news hub missing /${lang}/news/${item.slug}`).toContain(
          `href="/${lang}/news/${item.slug}"`,
        );
      }
    }
  });
});

describe('creator legacy routing (22 Dec 2026)', () => {
  it('bare /creator resolves to the lang-prefixed page, not home', () => {
    expect(legacyRedirectTarget('/creator')).toBe('/en/creator');
    expect(legacyRedirectTarget('/creator', 'bn')).toBe('/bn/creator');
    expect(langAwareTo('/creator', 'bn')).toBe('/bn/creator');
    expect(langAwareTo('/creator', 'en')).toBe('/en/creator');
  });
});
