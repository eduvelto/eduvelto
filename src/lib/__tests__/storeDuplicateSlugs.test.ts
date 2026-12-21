// Store duplicate-slug audit (21 Dec 2026, lane C): GST Unit B vs
// gst-unit-b-…, the two BWDB notes, and CU Unit B vs B1/B2.
//
// Verdicts, pinned here so a future cleanup cannot merge distinct
// products by name similarity alone:
//  - GST Unit B is ONE product (p21). Its established canonical slug
//    gst-admission-question-bank-unit-b stays (sitemap + GST-member
//    301s already point there); the gst-unit-b-… pattern-guess
//    aliases (siblings p91/p92 are gst-unit-a-science-… /
//    gst-unit-c-business-…) 301 to it and are never indexable copies.
//  - BWDB p45 (all 879 posts, four post types) and p48 (Work
//    Assistant only, 468 posts, grade 16, written-model questions)
//    are distinct products with distinct PDFs — both stay live,
//    indexable and sitemapped. No redirect, no noindex.
//  - CU p19 Unit B (Arts & Humanities), p54 Unit B1 (Drama, Fine
//    Arts & Music) and p55 Unit B2 (Arabic, Islamic Studies & Pali)
//    are three distinct admission units — all stay live, indexable
//    and sitemapped. No redirect, no noindex.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isKnownRoute, onRequest } from '../../../functions/[[path]].js';
import { PRERENDER_STATIC_PATHS } from '../../../scripts/prerender.mjs';
import { resolveRouteSeo } from '../seo';
import { storeProductById } from '../store';
import { STORE_LANDING, storeLandingPath } from '../storeLanding';

function mockContext(url: string) {
  return {
    request: { url, headers: { get: () => '' }, cf: {} },
    env: {
      ASSETS: {
        fetch: async (u: URL) =>
          String(u).endsWith('/index.html')
            ? new Response('<html>shell</html>', { status: 200 })
            : new Response('not found', { status: 404 }),
      },
    },
  } as any;
}

const GST_CANONICAL = 'gst-admission-question-bank-unit-b';
const GST_ALIASES = [
  'gst-unit-b-humanities-admission-question-bank',
  'gst-unit-b-admission-question-bank',
] as const;

describe('GST Unit B: one canonical product, pattern aliases 301 to it', () => {
  it('p21 keeps its established canonical slug', () => {
    expect(STORE_LANDING.p21.slug).toBe(GST_CANONICAL);
    // Siblings keep the newer pattern — the mismatch is exactly why
    // the alias below exists; neither sibling is a duplicate of p21.
    expect(STORE_LANDING.p91.slug).toBe('gst-unit-a-science-admission-question-bank');
    expect(STORE_LANDING.p92.slug).toBe('gst-unit-c-business-admission-question-bank');
  });

  it.each(GST_ALIASES)('%s 301s bare/bn/en to the canonical', async (alias) => {
    for (const [src, target] of [
      [`/store/${alias}`, `https://eduvelto.com/en/store/${GST_CANONICAL}`],
      [`/bn/store/${alias}`, `https://eduvelto.com/bn/store/${GST_CANONICAL}`],
      [`/en/store/${alias}`, `https://eduvelto.com/en/store/${GST_CANONICAL}`],
    ] as const) {
      const res = await onRequest(mockContext(`https://eduvelto.com${src}`));
      expect(res.status, src).toBe(301);
      expect(res.headers.get('Location'), src).toBe(target);
    }
  });

  it('a query string is preserved through the alias 301', async () => {
    const res = await onRequest(
      mockContext(`https://eduvelto.com/bn/store/${GST_ALIASES[0]}?x=1`),
    );
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(
      `https://eduvelto.com/bn/store/${GST_CANONICAL}?x=1`,
    );
  });

  it('aliases are not indexable copies: unknown to matcher, no SEO, no prerender, no sitemap', () => {
    const sitemap = readFileSync(
      resolve(__dirname, '../../../public/sitemap.xml'),
      'utf8',
    );
    for (const alias of GST_ALIASES) {
      expect(isKnownRoute(`/bn/store/${alias}`), alias).toBe(false);
      expect(isKnownRoute(`/en/store/${alias}`), alias).toBe(false);
      expect(resolveRouteSeo(`/store/${alias}`, 'bn'), alias).toBeNull();
      expect(resolveRouteSeo(`/store/${alias}`, 'en'), alias).toBeNull();
      expect(PRERENDER_STATIC_PATHS, alias).not.toContain(`/store/${alias}`);
      expect(sitemap, alias).not.toContain(`/store/${alias}`);
    }
    // The canonical itself stays sitemapped.
    expect(sitemap).toContain(`/bn/store/${GST_CANONICAL}`);
  });
});

describe('BWDB two + CU B/B1/B2: distinct products, preserved indexable', () => {
  const DISTINCT = [
    // [id, slug, name fragment proving distinct scope]
    ['p45', 'bwdb-recruitment-note', 'BWDB) Recruitment Note'],
    ['p48', 'bwdb-work-assistant-note', 'BWDB) Work Assistant Recruitment Note'],
    ['p19', 'chittagong-university-admission-question-bank-unit-b', '(Unit B)'],
    ['p54', 'chittagong-university-admission-question-bank-unit-b1', '(Unit B1)'],
    ['p55', 'chittagong-university-admission-question-bank-unit-b2', '(Unit B2)'],
  ] as const;

  it('each keeps its own slug, name and PDF file', () => {
    const slugs = new Set<string>();
    const pdfs = new Set<string>();
    for (const [id, slug, nameFragment] of DISTINCT) {
      const product = storeProductById(id);
      expect(STORE_LANDING[id].slug, id).toBe(slug);
      expect(product.nameEn, id).toContain(nameFragment);
      slugs.add(slug);
      pdfs.add(product.pdfPath);
    }
    expect(slugs.size).toBe(DISTINCT.length);
    expect(pdfs.size).toBe(DISTINCT.length);
  });

  it('each stays a known, indexable, prerendered, sitemapped route (no redirect/noindex)', () => {
    const sitemap = readFileSync(
      resolve(__dirname, '../../../public/sitemap.xml'),
      'utf8',
    );
    for (const [id, slug] of DISTINCT) {
      expect(isKnownRoute(`/bn/store/${slug}`), id).toBe(true);
      expect(isKnownRoute(`/en/store/${slug}`), id).toBe(true);
      for (const lang of ['bn', 'en'] as const) {
        const seo = resolveRouteSeo(`/store/${slug}`, lang);
        expect(seo, `${id} ${lang}`).not.toBeNull();
        expect(seo?.robots ?? '', `${id} ${lang}`).not.toContain('noindex');
        expect(seo?.canonical ?? '', `${id} ${lang}`).toContain(`/store/${slug}`);
      }
      expect(PRERENDER_STATIC_PATHS, id).toContain(
        storeLandingPath(storeProductById(id)),
      );
      expect(sitemap, id).toContain(`/bn/store/${slug}`);
    }
  });
});
