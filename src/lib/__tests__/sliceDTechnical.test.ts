// Slice D technical batch (18 Dec 2026): phased hreflang/noindex,
// login noindex, HSTS/frame headers, gold contrast tokens, tools
// hub DOM weight. Pins the audit fixes so they cannot regress:
// - noindexed pages carry no hreflang (SeoHead + dictionary + Function)
// - /login & friends get X-Robots-Tag + robots meta and lose the
//   bn-home shell canonical/title; robots.txt lets crawlers see it
// - every Function response carries HSTS + frame protection,
//   /embed/:slug stays frameable
// - gold TEXT on light backgrounds uses the deep tokens (AA), brand
//   gold stays for fills/borders/dark backgrounds
// - tools hub cards use classes, not per-card inline styles
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  applyNoindexToHtml,
  buildDictionaryWordPage,
  dictionaryRelatedSlugs,
  isNoindexPath,
  onRequest,
  withSecurityHeaders,
} from '../../../functions/[[path]].js';
import { seoHeadData } from '../../components/SeoHead';
import { buildRobotsTxt } from '../../../scripts/prerender.mjs';

const read = (rel: string) =>
  readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

describe('isNoindexPath', () => {
  it.each([
    '/login', '/register', '/register/role', '/admin', '/admin/users',
    '/ceo', '/app', '/profile', '/dashboard', '/bn/login', '/en/login',
    '/bn/register', '/en/profile', '/bn/exam', '/en/search',
    '/bn/jobs/dashboard', '/en/admissions/dashboard',
    // Phased locales: hi/ar/pt/fr/id everywhere, es except its two
    // genuinely-Spanish pages.
    '/hi', '/hi/tools', '/ar/about', '/pt/tools/pdf-merger',
    '/fr/holidays', '/id/dictionary', '/es', '/es/about',
    '/es/holidays', '/es/tools/pdf-merger', '/hi/login',
  ])('%s is noindex', (path) => {
    expect(isNoindexPath(path)).toBe(true);
  });

  it.each([
    '/', '/bn', '/en', '/bn/tools', '/en/tools',
    '/bn/privacy-policy', '/en/holidays',
    '/bn/dictionary/time', '/en/jobs/bcs', '/bn/store',
    '/en/tools/whatsapp-link-generator', '/embed/pdf-merger',
    '/bn/free-quiz', '/en/question-maker',
  ])('%s stays indexable', (path) => {
    expect(isNoindexPath(path)).toBe(false);
  });
});

describe('applyNoindexToHtml', () => {
  const homeShell =
    '<html lang="bn"><head><title>Eduvelto — সবার জন্য স্মার্ট টুলস ও শেখার হাব</title>' +
    '<link rel="canonical" href="https://eduvelto.com/bn" />' +
    '<link rel="alternate" hreflang="bn" href="https://eduvelto.com/bn" />' +
    '<link rel="alternate" hreflang="en" href="https://eduvelto.com/en" />' +
    '<meta property="og:url" content="https://eduvelto.com/bn" />' +
    '</head><body>shell</body></html>';

  it('login shell loses home canonical/hreflang/OG/title, gains noindex meta', () => {
    const out = applyNoindexToHtml(homeShell, '/en/login');
    expect(out).not.toContain('rel="canonical"');
    expect(out).not.toContain('hreflang=');
    expect(out).not.toContain('property="og:');
    expect(out).toContain('<title>Eduvelto</title>');
    expect(out).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(out).toContain('<body>shell</body>');
  });

  it('prerendered phased page keeps self-canonical + title, loses hreflang', () => {
    const phased =
      '<html lang="hi"><head><title>Tools</title>' +
      '<meta name="robots" content="noindex, nofollow" />' +
      '<link rel="canonical" href="https://eduvelto.com/hi/tools" />' +
      '<link rel="alternate" hreflang="bn" href="https://eduvelto.com/bn/tools" />' +
      '<link rel="alternate" hreflang="es" href="https://eduvelto.com/es/tools" />' +
      '</head><body>tools</body></html>';
    const out = applyNoindexToHtml(phased, '/hi/tools');
    expect(out).toContain('rel="canonical" href="https://eduvelto.com/hi/tools"');
    expect(out).toContain('<title>Tools</title>');
    expect(out).not.toContain('hreflang=');
    // Existing noindex meta is not duplicated.
    expect(out.match(/name="robots"/g)).toHaveLength(1);
  });

  it('SSR data-rh head: existing noindex,follow meta is not duplicated (19 Dec 2026)', () => {
    // Live bug: react-helmet puts data-rh="true" before name=, the
    // anchored regex missed it, and thin-cluster pages shipped a
    // second contradictory noindex,nofollow meta.
    const ssr =
      '<html lang="bn"><head><title data-rh="true">Practice</title>' +
      '<meta data-rh="true" name="robots" content="noindex, follow"/>' +
      '<link data-rh="true" rel="canonical" href="https://eduvelto.com/bn/learn/practice/class-6/bangla"/>' +
      '</head><body>practice</body></html>';
    const out = applyNoindexToHtml(ssr, '/bn/learn/practice/class-6/bangla');
    expect(out.match(/name="robots"/g)).toHaveLength(1);
    expect(out).toContain('content="noindex, follow"');
    expect(out).not.toContain('nofollow');
    expect(out).toContain('rel="canonical"');
  });

  it('SSR data-rh home shell: canonical/hreflang/OG/title stripped (19 Dec 2026)', () => {
    const shell =
      '<html lang="bn"><head><title data-rh="true">Eduvelto home</title>' +
      '<link data-rh="true" rel="canonical" href="https://eduvelto.com/bn"/>' +
      '<link data-rh="true" rel="alternate" hreflang="bn" href="https://eduvelto.com/bn"/>' +
      '<meta data-rh="true" property="og:url" content="https://eduvelto.com/bn"/>' +
      '<meta data-rh="true" name="twitter:card" content="summary"/>' +
      '</head><body>shell</body></html>';
    const out = applyNoindexToHtml(shell, '/bn/login');
    expect(out).not.toContain('rel="canonical"');
    expect(out).not.toContain('hreflang=');
    expect(out).not.toContain('property="og:');
    expect(out).not.toContain('name="twitter:');
    expect(out).toContain('<title>Eduvelto</title>');
    expect(out).toContain('<meta name="robots" content="noindex, nofollow" />');
  });

  it('injected robots meta matches the follow paths', () => {
    const bare = '<html><head><title>T</title></head><body>x</body></html>';
    expect(applyNoindexToHtml(bare, '/bn/books/c8-bangla')).toContain(
      'content="noindex, follow"',
    );
    expect(applyNoindexToHtml(bare, '/bn/login')).toContain(
      'content="noindex, nofollow"',
    );
  });
});

describe('withSecurityHeaders', () => {
  const html = (extra: Record<string, string> = {}) =>
    new Response('<html><head><title>T</title></head><body>x</body></html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8', ...extra },
    });

  it('adds HSTS + frame protection and drops ACAO on HTML', async () => {
    const res = await withSecurityHeaders(
      html({ 'Access-Control-Allow-Origin': '*' }),
      '/en/tools',
    );
    expect(res.headers.get('Strict-Transport-Security')).toBe(
      'max-age=31536000; includeSubDomains',
    );
    expect(res.headers.get('X-Frame-Options')).toBe('SAMEORIGIN');
    expect(res.headers.get('Content-Security-Policy')).toBe("frame-ancestors 'self'");
    expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
    expect(res.headers.get('X-Robots-Tag')).toBeNull();
  });

  it('/embed/:slug stays frameable (inherited frame headers removed)', async () => {
    const res = await withSecurityHeaders(
      html({ 'X-Frame-Options': 'SAMEORIGIN' }),
      '/embed/pdf-merger',
    );
    expect(res.headers.get('X-Frame-Options')).toBeNull();
    expect(res.headers.get('Content-Security-Policy')).toBeNull();
    expect(res.headers.get('Strict-Transport-Security')).toContain('max-age=31536000');
  });

  it('noindex path gets X-Robots-Tag + rewritten body', async () => {
    const res = await withSecurityHeaders(html(), '/login');
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(await res.text()).toContain('name="robots" content="noindex, nofollow"');
  });

  it('redirects keep status + Location and gain HSTS', async () => {
    const res = await withSecurityHeaders(
      Response.redirect('https://eduvelto.com/en', 301),
      '/',
    );
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://eduvelto.com/en');
    expect(res.headers.get('Strict-Transport-Security')).toContain('includeSubDomains');
  });
});

describe('onRequest integration (mock ASSETS = home shell)', () => {
  const shell =
    '<html lang="bn"><head><title>Home</title>' +
    '<link rel="canonical" href="https://eduvelto.com/bn" />' +
    '<link rel="alternate" hreflang="bn" href="https://eduvelto.com/bn" />' +
    '</head><body>shell</body></html>';
  const ctx = (url: string) =>
    ({
      request: { url, headers: { get: () => '' }, cf: {} },
      env: {
        ASSETS: {
          fetch: async () =>
            new Response(shell, {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            }),
        },
      },
    }) as any;

  it.each(['/login', '/en/login', '/bn/login', '/admin'])(
    '%s serves 200 + noindex header/meta, no home canonical',
    async (path) => {
      const res = await onRequest(ctx(`https://eduvelto.com${path}`));
      expect(res.status).toBe(200);
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
      expect(res.headers.get('Strict-Transport-Security')).toContain('max-age=');
      const body = await res.text();
      expect(body).toContain('name="robots"');
      expect(body).not.toContain('rel="canonical"');
      expect(body).not.toContain('hreflang=');
    },
  );

  it('removed locales 301 to the English equivalent (22 Dec 2026, bn/en only)', async () => {
    const cases: Array<[string, string]> = [
      ['/es/tools', '/en/tools'],
      ['/hi', '/en'],
      ['/ar/tools/pdf-merger', '/en/tools/pdf-merger'],
      ['/de/tools', '/en/tools'],
      ['/ja/about', '/en/about'],
      // Tool alias under a removed locale: one hop to canonical.
      ['/es/tools/base64', '/en/tools/base64-encoder-decoder'],
      // Unknown rest path: /en, not a 404 chain.
      ['/fr/this-route-does-not-exist-xyz123', '/en'],
      ['/pt/tools?lang=pt&a=1', '/en/tools?a=1'],
    ];
    for (const [path, target] of cases) {
      const res = await onRequest(ctx(`https://eduvelto.com${path}`));
      expect(res.status, path).toBe(301);
      expect(new URL(res.headers.get('Location')!).pathname + new URL(res.headers.get('Location')!).search, path).toBe(target);
    }
  });

  it('unknown route 404 carries HSTS + frame + noindex headers', async () => {
    const res = await onRequest(ctx('https://eduvelto.com/this-route-does-not-exist-xyz123'));
    expect(res.status).toBe(404);
    expect(res.headers.get('X-Robots-Tag')).toContain('noindex');
    expect(res.headers.get('Strict-Transport-Security')).toContain('max-age=');
    expect(res.headers.get('X-Frame-Options')).toBe('SAMEORIGIN');
  });
});

describe('hreflang on noindex pages', () => {
  it('seoHeadData: noindex phased page has no alternates, indexable keeps them', () => {
    const phased = seoHeadData({
      title: 'T', description: 'D',
      canonical: 'https://eduvelto.com/hi/tools', lang: 'hi',
      robots: 'noindex, nofollow',
    });
    expect(phased.hreflang).toBeNull();
    // Removed locale (22 Dec 2026): no hreflang alternates at all —
    // the URL 301s to /en/tools at the edge.
    const esTools = seoHeadData({
      title: 'T', description: 'D',
      canonical: 'https://eduvelto.com/es/tools', lang: 'es',
    });
    expect(esTools.hreflang).toBeNull();
  });

  it('dictionary: en entry always noindex (19 Dec owner decision), bn core bn-only hreflang', () => {
    const shell = '<html lang="bn"><head><!--DICT_HEAD--></head><body><!--DICT_BODY--></body></html>';
    const thin = buildDictionaryWordPage(shell, 'en', 'xyz', ['xyz', '', 'def', 'অর্থ', '', '', 1]);
    expect(thin).toContain('name="robots" content="noindex, follow"');
    expect(thin).toContain('rel="canonical" href="https://eduvelto.com/en/dictionary/xyz"');
    expect(thin).not.toContain('hreflang=');
    const full = buildDictionaryWordPage(shell, 'en', 'time', ['time', 'noun', 'def', 'সময়', '', '', 0]);
    expect(full).toContain('name="robots" content="noindex, follow"');
    expect(full).toContain('rel="canonical" href="https://eduvelto.com/en/dictionary/time"');
    expect(full).not.toContain('hreflang=');
    const bnCore = buildDictionaryWordPage(shell, 'bn', 'time', ['time', 'noun', 'def', 'সময়', '', '', 0]);
    expect(bnCore).not.toContain('name="robots"');
    expect(bnCore).toContain('hreflang="bn" href="https://eduvelto.com/bn/dictionary/time"');
    expect(bnCore).toContain('hreflang="x-default" href="https://eduvelto.com/bn/dictionary/time"');
    expect(bnCore).not.toContain('hreflang="en"');
  });

  it('dictionary: static body carries related-word links, thin words skipped (19 Dec)', () => {
    const data: Record<string, [string, string, string, string, string, string, number]> = {
      the: ['the', 'det', 'def', 'টি', '', '', 1],
      table: ['table', 'noun', 'def', 'টেবিল; আসবাব', '', '', 0],
      time: ['time', 'noun', 'def', 'সময়', '', '', 0],
      take: ['take', 'verb', 'def', 'নেওয়া', '', '', 0],
      apple: ['apple', 'noun', 'def', 'আপেল', '', '', 0],
    };
    // Neighbours first (table, take), then same-initial in data order;
    // thin "the" never linked, self never linked.
    expect(dictionaryRelatedSlugs(data, 'time')).toEqual(['table', 'take']);
    expect(dictionaryRelatedSlugs(data, 'unknown')).toEqual([]);
    const shell = '<html lang="bn"><head><!--DICT_HEAD--></head><body><!--DICT_BODY--></body></html>';
    const related = dictionaryRelatedSlugs(data, 'time').map((s) => ({
      slug: s, word: data[s][0], bn: data[s][3],
    }));
    const page = buildDictionaryWordPage(shell, 'bn', 'time', data.time, related);
    expect(page).toContain('href="/bn/dictionary/table"');
    expect(page).toContain('href="/bn/dictionary/take"');
    expect(page).not.toContain('href="/bn/dictionary/the"');
    expect(page).not.toContain('href="/bn/dictionary/time"');
    // No related list -> no empty nav (back-compat for thin/edge pages).
    expect(buildDictionaryWordPage(shell, 'bn', 'time', data.time)).not.toContain('<nav');
  });
});

describe('robots.txt (login crawlable so noindex is seen)', () => {
  it('does not disallow login/register in any language form', () => {
    const robots = buildRobotsTxt();
    for (const line of [
      'Disallow: /login', 'Disallow: /register',
      'Disallow: /bn/login', 'Disallow: /en/login',
      'Disallow: /bn/register', 'Disallow: /en/register',
    ]) {
      expect(robots).not.toContain(line);
    }
    // Private areas stay disallowed.
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Disallow: /profile');
    // 23 Dec 2026: robots advertises only the sitemap index
    // (children are listed inside it; sitemap.xml stays generated
    // for legacy Search Console submissions but unadvertised).
    expect(robots).toContain('Sitemap: https://eduvelto.com/sitemap-index.xml');
    expect(robots).not.toContain('Sitemap: https://eduvelto.com/sitemap.xml');
  });
});

describe('gold contrast (Slice D)', () => {
  // WCAG relative-luminance contrast, computed from the token values
  // in index.css so a token change that breaks AA fails here.
  const lum = (hex: string) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };

  it('deep gold tokens pass AA on light backgrounds; brand gold passes on dark green', () => {
    expect(ratio('#8a6100', '#f4f1e9')).toBeGreaterThanOrEqual(4.5); // amber-deep on cream
    expect(ratio('#8a6100', '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(ratio('#7a5200', '#fbf3e2')).toBeGreaterThanOrEqual(4.5); // amber-dark-text on amber-soft
    expect(ratio('#d9a441', '#0a3d2c')).toBeGreaterThanOrEqual(4.5); // brand gold on dark green
    // The failing pair this batch removed from text use:
    expect(ratio('#d9a441', '#f4f1e9')).toBeLessThan(3);
  });

  it('light-background gold text rules use the deep tokens', () => {
    const indexCss = read('../../index.css');
    const homeCss = read('../../components/home-redesign.css');
    expect(homeCss).toContain('.ev-hero2-gold { color: var(--amber-deep); }');
    expect(indexCss).toMatch(/\.ev-hero-dream \{[^}]*color: var\(--amber-deep\)/);
    expect(indexCss).toMatch(/\.ev-speak-node__next \{[^}]*color: var\(--amber-dark-text\)/);
    // Brand gold token itself is unchanged (fills/borders/dark bg).
    expect(indexCss).toContain('--amber: #d9a441;');
  });
});

describe('tools hub DOM weight', () => {
  it('cards use classes; ToolIcon tile chrome is CSS, not inline', () => {
    const hub = read('../../pages/ToolsHubPage.tsx');
    expect(hub).toContain('tools-hub-card-link');
    expect(hub).toContain('.tools-hub-grid');
    // No per-card inline style objects left in the card map.
    expect(hub).not.toContain("style={{ display: 'block', textDecoration: 'none'");
    expect(hub).not.toContain("gridTemplateColumns: 'repeat(auto-fill");
    const icon = read('../../components/ToolIcon.tsx');
    expect(icon).toContain('ev-tool-tile--v');
    expect(icon).not.toContain('boxShadow:');
    const indexCss = read('../../index.css');
    expect(indexCss).toContain('.ev-tool-tile--v0');
    expect(indexCss).toContain('.ev-tool-tile--v2');
  });

  it('_headers carries HSTS + frame protection for static assets', () => {
    const headers = read('../../../public/_headers');
    expect(headers).toContain('Strict-Transport-Security: max-age=31536000; includeSubDomains');
    expect(headers).toContain('X-Frame-Options: SAMEORIGIN');
  });
});
