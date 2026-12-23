// Eduvelto — Phase 3.1 SEO tests (18 Dec 2026).
//
// Covers: tool guide/FAQ SSR registry, /faq shared content +
// FAQPage schema, clean not-found shell + Function fallback,
// Bangla-only hreflang (also in langRouting/SeoHead tests),
// convert-pair prerender list, the /holidays page data/SEO/schema,
// and the top-tool meta wording. No new tools.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FAQ_CONTENT } from '../faqContent';
import {
  HOLIDAYS_2026,
  HOLIDAYS_2026_SOURCE_URL,
  HOLIDAYS_FAQ,
  holidayOn,
  nextHolidayAfter,
} from '../holidays2026';
import { resolveFallbackSeo, resolveRouteSeo } from '../seo';
import { registerToolContent, registeredToolContent } from '../toolContentRegistry';
import { toolBySlug } from '../toolsMeta';
import { toolMetaFull } from '../toolsMetaDetails';
import { toolGuideBySlug, toolGuideSectionsBySlug } from '../toolsGuides';
import {
  LINK_REWRITE_SEGMENTS,
  PRERENDER_STATIC_PATHS,
  buildNotFoundShell,
  getConvertPairPaths,
} from '../../../scripts/prerender.mjs';
import { isKnownRoute, notFoundResponse } from '../../../functions/[[path]].js';

function faqSchema(seo: ReturnType<typeof resolveRouteSeo>) {
  return (seo?.jsonLd ?? []).find(
    (o): o is Record<string, unknown> =>
      typeof o === 'object' && o !== null && (o as Record<string, unknown>)['@type'] === 'FAQPage',
  );
}

describe('Phase 3.1 — tool content SSR registry', () => {
  it('registered resolvers serve guide, sections and full meta synchronously', () => {
    registerToolContent({ toolMetaFull, toolGuideBySlug, toolGuideSectionsBySlug });
    const content = registeredToolContent('bmi-calculator');
    expect(content).not.toBeNull();
    expect(content!.guideSections?.bn.faq.length).toBeGreaterThan(0);
    expect(content!.guideSections?.en.faq.length).toBeGreaterThan(0);
    expect(content!.fullMeta?.slug).toBe('bmi-calculator');
  });

  it('entry-server registers the registry and preloads faq/holidays/convert', () => {
    const src = readFileSync(join(process.cwd(), 'src/entry-server.tsx'), 'utf8');
    expect(src).toContain('registerToolContent({ toolMetaFull, toolGuideBySlug, toolGuideSectionsBySlug })');
    expect(src).toContain("import('./pages/FaqPage')");
    expect(src).toContain("import('./pages/HolidaysPage')");
    expect(src).toContain("import('./pages/ConvertPairPage')");
  });
});

describe('Phase 3.1 — /faq shared content + FAQPage schema', () => {
  it('schema questions/answers match the shared visible content, bn + en', () => {
    for (const lang of ['bn', 'en'] as const) {
      const seo = resolveRouteSeo(`/${lang}/faq`, lang);
      const schema = faqSchema(seo);
      expect(schema, lang).toBeDefined();
      const entities = schema!.mainEntity as Array<Record<string, unknown>>;
      expect(entities.length).toBe(FAQ_CONTENT.length);
      entities.forEach((entity, i) => {
        expect(entity.name).toBe(lang === 'bn' ? FAQ_CONTENT[i].qBn : FAQ_CONTENT[i].qEn);
        expect((entity.acceptedAnswer as Record<string, unknown>).text).toBe(
          lang === 'bn' ? FAQ_CONTENT[i].aBn : FAQ_CONTENT[i].aEn,
        );
      });
    }
  });

  it('FaqPage renders the shared content (no forked copy)', () => {
    const src = readFileSync(join(process.cwd(), 'src/pages/FaqPage.tsx'), 'utf8');
    expect(src).toContain('FAQ_CONTENT');
  });
});

describe('Phase 3.1 — clean not-found shell + fallback', () => {
  const template = [
    '<!doctype html><html lang="en"><head>',
    '<meta charset="UTF-8" />',
    '<!-- canonical comment -->',
    '<title>Home</title>',
    '<meta name="description" content="home" />',
    '<link rel="canonical" href="https://eduvelto.com/en" />',
    '<link rel="alternate" hreflang="bn" href="https://eduvelto.com/bn" />',
    '<meta property="og:title" content="Home" />',
    '<meta name="twitter:card" content="summary" />',
    '<script type="application/ld+json">{"@type":"WebSite"}</script>',
    '</head><body><div id="root">loader</div>',
    '<script type="module" src="/assets/index.js"></script></body></html>',
  ].join('\n');

  it('buildNotFoundShell has no canonical/hreflang/OG/JSON-LD and is noindex', () => {
    const shell = buildNotFoundShell(template);
    expect(shell).not.toContain('rel="canonical"');
    expect(shell).not.toContain('hreflang=');
    expect(shell).not.toContain('property="og:');
    expect(shell).not.toContain('name="twitter:');
    expect(shell).not.toContain('application/ld+json');
    expect(shell).not.toContain('name="description"');
    expect(shell).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(shell).toContain('<title>Page not found — Eduvelto</title>');
    // The SPA still boots so NotFoundPage renders.
    expect(shell).toContain('/assets/index.js');
  });

  it('client fallback carries no canonical', () => {
    const fb = resolveFallbackSeo('/en/no-such-page', 'en');
    expect(fb!.canonical).toBeUndefined();
    expect(fb!.robots).toBe('noindex, nofollow');
    expect(fb!.jsonLd).toEqual([]);
  });

  it('Function serves the not-found shell, then 404.html, never home', async () => {
    const url = new URL('https://eduvelto.com/en/no-such-page');
    const homeBody = '<html><head><link rel="canonical" href="https://eduvelto.com/en" /></head></html>';
    const cleanBody = '<html><head><meta name="robots" content="noindex" /></head><body>nf</body></html>';
    const mkContext = (bodies: Record<string, string>) => ({
      env: {
        ASSETS: {
          fetch: async (u: URL) => ({
            ok: true,
            text: async () => bodies[u.pathname] ?? homeBody,
          }),
        },
      },
    });
    // Shell present and clean -> served.
    let res = await notFoundResponse(
      mkContext({ '/not-found-shell.html': cleanBody }),
      url,
    );
    expect(res.status).toBe(404);
    expect(await res.text()).toBe(cleanBody);
    // Shell missing (ASSETS returns home shell) -> 404.html wins.
    res = await notFoundResponse(
      mkContext({ '/404.html': cleanBody }),
      url,
    );
    expect(res.status).toBe(404);
    expect(await res.text()).toBe(cleanBody);
    // Both missing/home -> inline page, still no canonical.
    res = await notFoundResponse(mkContext({}), url);
    const body = await res.text();
    expect(res.status).toBe(404);
    expect(body).not.toContain('rel="canonical"');
    expect(body).toContain('noindex');
  });
});

describe('Phase 3.1 — convert pairs prerender', () => {
  it('derives 74 pair paths and prerender joins them to staticPaths', () => {
    const source = readFileSync(join(process.cwd(), 'src/lib/lifeConverters.ts'), 'utf8');
    expect(getConvertPairPaths(source).length).toBe(74);
    const prerender = readFileSync(join(process.cwd(), 'scripts/prerender.mjs'), 'utf8');
    // 23 Dec 2026: opportunity detail paths are derived from the seed
    // and joined after the convert pairs (Worker 6 auto-generation).
    expect(prerender).toContain('...practiceGroupPaths, ...convertPairPaths, ...opportunityPaths]');
    // No second sitemap push for the pairs (count unchanged).
    expect(prerender).not.toContain('for (const pairPath of convertPairPaths)');
  });

  it('long-tail pairs resolve noindex, sitemap pairs stay indexable', () => {
    // 92 non-sitemap pairs (e.g. knot-to-kmh: knot is not a sitemap
    // from-unit) carry robots noindex, follow via RouteSeo/seo.ts;
    // the 152 sitemap pairs (e.g. kmh-to-knot, kg-to-lb) do not.
    // Verified in prerendered dist HTML 20 Dec 2026.
    expect(resolveRouteSeo('/convert/knot-to-kmh', 'bn')?.robots).toBe('noindex, follow');
    expect(resolveRouteSeo('/convert/ms-to-kmh', 'en')?.robots).toBe('noindex, follow');
    expect(resolveRouteSeo('/convert/kmh-to-knot', 'bn')?.robots).toBe('noindex, follow');
    expect(resolveRouteSeo('/convert/kmh-to-mph', 'bn')?.robots).toBeUndefined();
    expect(resolveRouteSeo('/convert/kg-to-lb', 'bn')?.robots).toBeUndefined();
  });
});

describe('Phase 3.1 — /holidays', () => {
  it('list is chronological, unique per date, Mar 20 in both lists', () => {
    const dates = HOLIDAYS_2026.map((h) => h.date);
    expect([...dates].sort()).toEqual(dates);
    expect(new Set(dates).size).toBe(dates.length);
    expect(holidayOn('2026-03-20')?.type).toBe('both');
    expect(holidayOn('2026-05-01')?.nameEn).toContain('Buddha Purnima');
    // Ranges expanded individually.
    for (const d of ['2026-03-19', '2026-03-22', '2026-03-23', '2026-05-26', '2026-05-27', '2026-05-29', '2026-05-30', '2026-05-31']) {
      expect(holidayOn(d), d).toBeDefined();
    }
    expect(HOLIDAYS_2026_SOURCE_URL).toContain('thedailystar.net');
  });

  it('next-holiday logic', () => {
    expect(nextHolidayAfter('2026-12-18')?.holiday.date).toBe('2026-12-25');
    expect(nextHolidayAfter('2026-12-18')?.daysUntil).toBe(7);
    expect(nextHolidayAfter('2026-12-25')).toBeNull();
    expect(holidayOn('2026-12-16')?.nameEn).toBe('Victory Day');
  });

  it('SEO bn+en with FAQPage schema matching the visible FAQ', () => {
    const bn = resolveRouteSeo('/bn/holidays', 'bn');
    expect(bn!.title).toContain('সরকারি ছুটির তালিকা ২০২৬ — আজকে কি সরকারি ছুটি?');
    expect(bn!.canonical).toBe('https://eduvelto.com/bn/holidays');
    const en = resolveRouteSeo('/en/holidays', 'en');
    expect(en!.canonical).toBe('https://eduvelto.com/en/holidays');
    for (const [seo, lang] of [[bn, 'bn'], [en, 'en']] as const) {
      const schema = faqSchema(seo);
      expect(schema, lang).toBeDefined();
      const entities = schema!.mainEntity as Array<Record<string, unknown>>;
      expect(entities.length).toBe(HOLIDAYS_FAQ.length);
      expect(entities[0].name).toBe(lang === 'bn' ? HOLIDAYS_FAQ[0].qBn : HOLIDAYS_FAQ[0].qEn);
    }
  });

  it('route wiring: prerender static, link rewrite, function matcher', () => {
    expect(PRERENDER_STATIC_PATHS).toContain('/holidays');
    expect(LINK_REWRITE_SEGMENTS).toContain('holidays');
    expect(isKnownRoute('/bn/holidays')).toBe(true);
    expect(isKnownRoute('/en/holidays')).toBe(true);
    expect(isKnownRoute('/bn/holidays/nope')).toBe(false);
  });
});

describe('Phase 3.1 — top-tool meta wording', () => {
  it('whatsapp: prefilled message + no-save, both languages', () => {
    const tool = toolBySlug('whatsapp-link-generator')!;
    expect(tool.seoTitleBn).toBeTruthy();
    expect(tool.seoTitleEn).toBeTruthy();
    expect(tool.descriptionEn).toContain('without saving the number');
    expect(tool.descriptionEn).toContain('prefilled message');
    expect(tool.descriptionBn).toContain('সেভ না করেই');
  });

  it('qr: PNG/SVG/logo/no-expiry + related whatsapp', () => {
    const tool = toolBySlug('qr-code-generator')!;
    expect(tool.seoTitleEn).toContain('PNG');
    expect(tool.seoTitleEn).toContain('SVG');
    expect(tool.descriptionEn).toContain('logo');
    expect(tool.descriptionEn).toContain('never expires');
    expect(tool.relatedSlugs).toContain('whatsapp-link-generator');
  });

  it('image compressor: JPG/PNG/WebP formats named', () => {
    const tool = toolBySlug('image-compressor')!;
    expect(tool.descriptionEn).toContain('JPG, PNG or WebP');
    expect(tool.descriptionBn).toContain('JPG, PNG বা WebP');
    // Phase 3.2 (18 Dec 2026): the EN title moved from formats to
    // the India/US exam-form intent (target KB sizes, verified
    // presets); formats stay in both descriptions, bn title kept.
    expect(tool.seoTitleEn).toContain('20KB');
    expect(tool.seoTitleBn).toContain('WebP');
  });

  it('no browser/no-upload claims and no counts in the new meta', () => {
    for (const slug of ['whatsapp-link-generator', 'qr-code-generator', 'image-compressor']) {
      const tool = toolBySlug(slug)!;
      const all = [tool.seoTitleBn, tool.seoTitleEn, tool.descriptionBn, tool.descriptionEn].join(' ');
      expect(all.toLowerCase(), slug).not.toMatch(/browser|no upload|upload হয় না|আপলোড হয় না/);
    }
  });
});
