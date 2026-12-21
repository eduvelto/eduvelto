// Eduvelto — tool-hub links point at the canonical lang-prefixed URL
// (27 Nov 2026 SEO pass).
//
// Bare /tools/:slug links hit <LegacyRedirect /> (client-side redirect
// to /:lang/tools/:slug) — a redirect hop for crawlers and users alike.
// The Tools hub, the Life hub's All Free Tools section and the detail
// page's related-tools cards must link straight at /:lang/tools/:slug.
// Renders both hubs with renderToString in plain node (no jsdom), the
// same pattern as the LabTestResultCheckerTool test.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { StaticRouter } from 'react-router-dom/server';
import ToolsHubPage, { toolMatchesHubQuery } from '../ToolsHubPage';
import LifeHubPage from '../LifeHubPage';
import { TOOLS_META } from '../../lib/toolsMeta';
import { RISKY_TOOL_SLUGS, isRiskyToolSlug } from '../../lib/riskyTools';

vi.mock('../../i18n/LanguageContext', () => ({
  useLanguage: () => ({
    lang: 'bn',
    tabLang: 'bn',
    t: (entry: { bn: string; en: string }) => entry.bn,
    setLanguage: () => {},
  }),
}));

function renderPage(path: string, element: React.ReactElement): string {
  return renderToString(<StaticRouter location={path}>{element}</StaticRouter>);
}

describe('tool-hub links point at the canonical lang-prefixed URL', () => {
  it('ToolsHubPage links every tool as /bn/tools/:slug (never bare /tools/:slug)', () => {
    const html = renderPage('/bn/tools', <ToolsHubPage />);
    expect(html).toContain('href="/bn/tools/bmi-calculator"');
    expect(html).not.toContain('href="/tools/');
    // Stage A (20 Dec 2026): the 13 risky tools are delinked from the
    // hub by owner decision — every OTHER tool must be linked, and no
    // risky tool may be.
    const risky = new Set(RISKY_TOOL_SLUGS);
    for (const tool of TOOLS_META) {
      if (risky.has(tool.slug)) {
        expect(html, `risky tool still hub-linked: ${tool.slug}`).not.toContain(`href="/bn/tools/${tool.slug}"`);
      } else {
        expect(html, `missing hub link for ${tool.slug}`).toContain(`href="/bn/tools/${tool.slug}"`);
      }
    }
  });

  // 13 Dec 2026: hub cards are titled in English on /bn too, but the
  // search only matched the current language — "binary", "bkash" and
  // "gst" returned an empty directory on the Bangla hub. Search must
  // match both languages (and slug words) in either hub language.
  it('hub search finds binary / bkash / gst tools by English name on /bn and by Bangla name on /en', () => {
    const bySlug = (slug: string) => {
      const tool = TOOLS_META.find((t) => t.slug === slug);
      if (!tool) throw new Error(`missing tool ${slug}`);
      return tool;
    };
    const binary = bySlug('binary-hex-octal-calculator');
    const bkash = bySlug('bkash-nagad-calculator');
    const gst = bySlug('gst-calculator');
    for (const lang of ['bn', 'en']) {
      expect(toolMatchesHubQuery(binary, lang, 'binary'), `${lang} binary`).toBe(true);
      expect(toolMatchesHubQuery(binary, lang, 'বাইনারি'), `${lang} বাইনারি`).toBe(true);
      expect(toolMatchesHubQuery(bkash, lang, 'bkash'), `${lang} bkash`).toBe(true);
      expect(toolMatchesHubQuery(bkash, lang, 'বিকাশ'), `${lang} বিকাশ`).toBe(true);
      expect(toolMatchesHubQuery(gst, lang, 'gst'), `${lang} gst`).toBe(true);
      expect(toolMatchesHubQuery(gst, lang, 'জিএসটি'), `${lang} জিএসটি`).toBe(true);
    }
    // Multi-word / hyphenated slug-style queries match too.
    expect(toolMatchesHubQuery(binary, 'bn', 'binary hex')).toBe(true);
    expect(toolMatchesHubQuery(bkash, 'bn', 'bkash-nagad')).toBe(true);
    expect(toolMatchesHubQuery(gst, 'bn', 'gst vat')).toBe(true);
    // Empty query matches everything; unrelated query matches nothing.
    expect(toolMatchesHubQuery(gst, 'bn', '')).toBe(true);
    expect(toolMatchesHubQuery(gst, 'bn', 'binary')).toBe(false);
  });

  it("LifeHubPage's All Free Tools section links every non-risky tool as /bn/tools/:slug and no risky tool", () => {
    const html = renderPage('/bn/life', <LifeHubPage />);
    expect(html).toContain('সব ফ্রি টুলস');
    expect(html).not.toContain('href="/tools/');
    for (const tool of TOOLS_META) {
      if (isRiskyToolSlug(tool.slug)) {
        expect(html, `risky life link for ${tool.slug}`).not.toContain(`href="/bn/tools/${tool.slug}"`);
      } else {
        expect(html, `missing life link for ${tool.slug}`).toContain(`href="/bn/tools/${tool.slug}"`);
      }
    }
  });
});
