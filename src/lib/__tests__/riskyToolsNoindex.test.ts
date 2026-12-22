// Risky-tools noindex/delink (owner decision 20 Dec 2026, AdSense
// Step 1 audit section M): 14 tools stay in the registry but are
// noindex, follow + self-canonical, no hreflang, out of the
// sitemap, and delinked from menu/home/footer/tools hub. The 3
// unpublished health tools 302 to the health category hub and are
// not prerendered. Prerender, runtime SEO and the Cloudflare
// Function must agree — the slug lists are mirrored in plain JS
// in scripts/prerender.mjs and functions/[[path]].js, asserted
// here so they can never drift.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  RISKY_TOOL_SLUGS,
  UNPUBLISHED_TOOL_SLUGS,
  UNDER_150_WORD_NOINDEX_PATHS,
  HUB_DELISTED_TOOL_SLUGS,
  isRiskyToolSlug,
  isHubDelistedToolSlug,
} from '../riskyTools';
import { resolveRouteSeo } from '../seo';
import { toolBySlug } from '../toolsMeta';
import { TICKER_TOOL_ITEMS, ANNOUNCEMENT_TICKER_ITEMS } from '../../components/AnnouncementTicker';
import {
  RISKY_TOOL_SLUGS as PRERENDER_RISKY,
  UNPUBLISHED_TOOL_SLUGS as PRERENDER_UNPUBLISHED,
  UNDER_150_WORD_NOINDEX_PATHS as PRERENDER_UNDER_150,
  PRERENDER_EXCLUDED_TOOL_SLUGS,
  getToolPaths,
  isSitemapExcludedThinPath,
} from '../../../scripts/prerender.mjs';
import {
  RISKY_TOOL_SLUGS as FUNCTION_RISKY,
  UNPUBLISHED_TOOL_SLUGS as FUNCTION_UNPUBLISHED,
  UNDER_150_WORD_NOINDEX_PATHS as FUNCTION_UNDER_150,
  isNoindexPath,
  isNoindexFollowPath,
  onRequest,
} from '../../../functions/[[path]].js';

const EXPECTED_RISKY = [
  'daily-horoscope',
  'love-compatibility-calculator',
  'friendship-calculator',
  'numerology-calculator',
  'lucky-number-calculator',
  'destiny-number-calculator',
  'chinese-zodiac-calculator',
  'zodiac-sign-calculator',
  'zalgo-text-generator',
  'invisible-character-generator',
  'ai-text-humanizer',
  'medicine-dosage-calculator',
  'lab-test-result-checker',
  'blood-alcohol-calculator',
];
const EXPECTED_UNPUBLISHED = [
  'medicine-dosage-calculator',
  'lab-test-result-checker',
  'blood-alcohol-calculator',
];
const LIVE_RISKY = EXPECTED_RISKY.filter((s) => !EXPECTED_UNPUBLISHED.includes(s));

function mockContext(url: string, assetHtml?: string) {
  return {
    request: { url, headers: { get: () => '' }, cf: {} },
    env: {
      ASSETS: {
        fetch: async (u: URL) => {
          if (assetHtml && String(u).endsWith('/index.html')) {
            return new Response(assetHtml, {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            });
          }
          return new Response('not found', { status: 404 });
        },
      },
    },
  } as any;
}

describe('risky tool lists (parity across runtime/prerender/Function)', () => {
  it('is exactly the owner-decided 14, with the last 3 unpublished', () => {
    expect([...RISKY_TOOL_SLUGS]).toEqual(EXPECTED_RISKY);
    expect([...UNPUBLISHED_TOOL_SLUGS]).toEqual(EXPECTED_UNPUBLISHED);
    expect(PRERENDER_RISKY).toEqual(EXPECTED_RISKY);
    expect(PRERENDER_UNPUBLISHED).toEqual(EXPECTED_UNPUBLISHED);
    expect(FUNCTION_RISKY).toEqual(EXPECTED_RISKY);
    expect(FUNCTION_UNPUBLISHED).toEqual(EXPECTED_UNPUBLISHED);
  });

  it('tools are NOT deleted from the registry', () => {
    for (const slug of EXPECTED_RISKY) {
      expect(toolBySlug(slug), slug).toBeDefined();
    }
  });

  it('unpublished tools are health-category (redirect target)', () => {
    for (const slug of EXPECTED_UNPUBLISHED) {
      expect(toolBySlug(slug)!.category, slug).toBe('health');
    }
  });

  it('<150-word list is evidence-based empty in all three mirrors', () => {
    // Step 1 audit 20 Dec 2026: non-dictionary 0/61 sampled and
    // local dist 0/1,502 below 150 raw words. A future measured
    // page is added to all three lists together.
    expect([...UNDER_150_WORD_NOINDEX_PATHS]).toEqual([]);
    expect(PRERENDER_UNDER_150).toEqual([]);
    expect(FUNCTION_UNDER_150).toEqual([]);
  });
});

describe('runtime SEO (prerender head comes from the same resolver)', () => {
  it.each(EXPECTED_RISKY)('%s is noindex, follow + self-canonical in bn and en', (slug) => {
    for (const lang of ['bn', 'en'] as const) {
      const seo = resolveRouteSeo(`/tools/${slug}`, lang);
      expect(seo, `${slug} ${lang}`).not.toBeNull();
      expect(seo!.robots).toBe('noindex, follow');
      expect(seo!.canonical).toBe(`https://eduvelto.com/${lang}/tools/${slug}`);
    }
  });

  it('a safe tool stays indexable', () => {
    expect(resolveRouteSeo('/tools/bmi-calculator', 'bn')!.robots).toBeUndefined();
    expect(resolveRouteSeo('/tools/bmi-calculator', 'en')!.robots).toBeUndefined();
  });
});

describe('prerender + sitemap', () => {
  it('all 14 are sitemap-excluded; hub and safe tools are not', () => {
    for (const slug of EXPECTED_RISKY) {
      expect(isSitemapExcludedThinPath(`/tools/${slug}`), slug).toBe(true);
    }
    expect(isSitemapExcludedThinPath('/tools')).toBe(false);
    expect(isSitemapExcludedThinPath('/tools/health-calculators')).toBe(false);
    expect(isSitemapExcludedThinPath('/tools/bmi-calculator')).toBe(false);
  });

  it('unpublished 3 are not prerendered; live 11 still are', () => {
    expect([...PRERENDER_EXCLUDED_TOOL_SLUGS].sort()).toEqual(
      [...EXPECTED_UNPUBLISHED].sort(),
    );
    const source = EXPECTED_RISKY.map((s) => `slug: '${s}'`).join('\n');
    const paths = getToolPaths(source);
    for (const slug of LIVE_RISKY) expect(paths).toContain(`/tools/${slug}`);
    for (const slug of EXPECTED_UNPUBLISHED) {
      expect(paths).not.toContain(`/tools/${slug}`);
    }
  });

  it('committed public/sitemap.xml lists none of the 14', () => {
    const xml = readFileSync(join(process.cwd(), 'public', 'sitemap.xml'), 'utf8');
    for (const slug of EXPECTED_RISKY) {
      expect(xml, slug).not.toContain(`/tools/${slug}<`);
      expect(xml, slug).not.toContain(`/tools/${slug}"`);
    }
    expect(xml).toContain('https://eduvelto.com/bn/tools/health-calculators');
    expect(xml).toContain('https://eduvelto.com/bn/tools/bmi-calculator');
  });
});

describe('Cloudflare Function agreement', () => {
  it('edge noindex, follow for all 14 in bn/en/bare forms', () => {
    for (const slug of EXPECTED_RISKY) {
      for (const path of [`/bn/tools/${slug}`, `/en/tools/${slug}`, `/tools/${slug}`]) {
        expect(isNoindexPath(path), path).toBe(true);
        expect(isNoindexFollowPath(path), path).toBe(true);
      }
    }
    expect(isNoindexPath('/bn/tools/bmi-calculator')).toBe(false);
    expect(isNoindexPath('/bn/tools/health-calculators')).toBe(false);
  });

  it.each(EXPECTED_UNPUBLISHED)(
    '%s 302s to the health category hub (bn/en/bare/slash variants)',
    async (slug) => {
      const cases: Array<[string, string]> = [
        [`https://eduvelto.com/bn/tools/${slug}`, `https://eduvelto.com/bn/tools/health-calculators`],
        [`https://eduvelto.com/en/tools/${slug}`, `https://eduvelto.com/en/tools/health-calculators`],
        [`https://eduvelto.com/tools/${slug}`, `https://eduvelto.com/en/tools/health-calculators`],
        [`https://eduvelto.com/bn/tools/${slug}/`, `https://eduvelto.com/bn/tools/health-calculators`],
        [`https://eduvelto.com/bn//tools/${slug}`, `https://eduvelto.com/bn/tools/health-calculators`],
      ];
      for (const [url, location] of cases) {
        const res = await onRequest(mockContext(url));
        expect(res.status, url).toBe(302);
        expect(res.headers.get('location'), url).toBe(location);
      }
    },
  );

  it('live risky tool serves 200 with X-Robots-Tag noindex, follow and no hreflang', async () => {
    const html =
      '<html lang="bn"><head>' +
      '<link rel="canonical" href="https://eduvelto.com/bn/tools/daily-horoscope" />' +
      '<link rel="alternate" hreflang="bn" href="https://eduvelto.com/bn/tools/daily-horoscope" />' +
      '<link rel="alternate" hreflang="en" href="https://eduvelto.com/en/tools/daily-horoscope" />' +
      '</head><body>horoscope</body></html>';
    const res = await onRequest(
      mockContext('https://eduvelto.com/bn/tools/daily-horoscope', html),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('x-robots-tag')).toBe('noindex, follow');
    const body = await res.text();
    expect(body).not.toContain('hreflang=');
    expect(body).toContain('name="robots" content="noindex, follow"');
    expect(body).toContain(
      'rel="canonical" href="https://eduvelto.com/bn/tools/daily-horoscope"',
    );
  });
});

describe('zodiac noindex (owner decision 22 Dec 2026)', () => {
  it('zodiac-sign-calculator is risky-listed, noindex and delisted from listings', () => {
    // Same astrology family as chinese-zodiac/daily-horoscope.
    // Delisted from listings 22 Dec 2026 (lane E); the owner then
    // decided "noindex koro" the same day, so it joined the risky
    // list: noindex, follow in bn+en, out of the sitemap, direct
    // URL stays live (tool NOT deleted).
    expect([...HUB_DELISTED_TOOL_SLUGS]).toEqual([]);
    expect(isHubDelistedToolSlug('zodiac-sign-calculator')).toBe(true);
    expect(isRiskyToolSlug('zodiac-sign-calculator')).toBe(true);
    expect(toolBySlug('zodiac-sign-calculator')).toBeDefined();
    for (const lang of ['bn', 'en'] as const) {
      expect(resolveRouteSeo('/tools/zodiac-sign-calculator', lang)!.robots).toBe(
        'noindex, follow',
      );
    }
    const hrefs = ANNOUNCEMENT_TICKER_ITEMS.flatMap((i) =>
      i.kind === 'ayat' ? [] : [i.href],
    );
    expect(hrefs).not.toContain('/tools/zodiac-sign-calculator');
    expect(hrefs).not.toContain('/tools/daily-horoscope');
    expect(hrefs).not.toContain('/tools/love-compatibility-calculator');
  });
});

describe('delinking (home ticker)', () => {
  it('no risky tool is linked from the home ticker', () => {
    for (const item of TICKER_TOOL_ITEMS) {
      expect(isRiskyToolSlug(item.href.replace('/tools/', '')), item.href).toBe(false);
    }
    const hrefs = ANNOUNCEMENT_TICKER_ITEMS.flatMap((i) =>
      i.kind === 'ayat' ? [] : [i.href],
    );
    for (const slug of EXPECTED_RISKY) {
      expect(hrefs).not.toContain(`/tools/${slug}`);
    }
  });
});
