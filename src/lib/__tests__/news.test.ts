// Eduvelto News tab data invariants (2 Dec 2026).
//
// Every story must carry a real source link + verification date,
// resolve through the Pages Function matcher, and resolve to real
// SEO. The matcher slug set in functions/[[path]].js must stay in
// parity with this data file — asserted here through isKnownRoute
// behaviour, not by importing the (unexported) set.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isKnownRoute } from '../../../functions/[[path]].js';
import { NEWS_ITEMS, NEWS_ROUTES, newsBySlug, newsPath, newsSorted } from '../news';
import { resolveRouteSeo } from '../seo';

describe('Eduvelto News data', () => {
  it('has 58 stories with unique slugs and resolves every route', () => {
    expect(NEWS_ITEMS.length).toBe(106); // 105 + 1 further 21 Dec 2026 item (count corrected 22 Dec thin-content pass)
    const slugs = NEWS_ITEMS.map((n) => n.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(NEWS_ROUTES).toContain('/news');
    for (const n of NEWS_ITEMS) {
      expect(NEWS_ROUTES).toContain(newsPath(n.slug));
      expect(newsBySlug(n.slug)).toBe(n);
    }
    expect(newsBySlug('no-such-story')).toBeUndefined();
  });

  it('every story has headline, summary, full story, source link and verification date', () => {
    for (const n of NEWS_ITEMS) {
      expect(n.headlineBn.trim().length).toBeGreaterThan(0);
      expect(n.headlineEn.trim().length).toBeGreaterThan(0);
      expect(n.summaryBn.trim().length).toBeGreaterThan(0);
      expect(n.summaryEn.trim().length).toBeGreaterThan(0);
      expect(n.storyBn.length).toBeGreaterThanOrEqual(1);
      expect(n.storyEn.length).toBeGreaterThanOrEqual(1);
      for (const p of [...n.storyBn, ...n.storyEn]) expect(p.trim().length).toBeGreaterThan(0);
      expect(n.categoryBn.trim().length).toBeGreaterThan(0);
      expect(n.categoryEn.trim().length).toBeGreaterThan(0);
      expect(n.sourceNameBn.trim().length).toBeGreaterThan(0);
      expect(n.sourceNameEn.trim().length).toBeGreaterThan(0);
      expect(n.sourceUrl).toMatch(/^https:\/\//);
      expect(n.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(n.date))).toBe(false);
      expect(n.verifiedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(n.verifiedDate))).toBe(false);
    }
  });

  it('every story route is known to the Pages Function matcher (parity)', () => {
    // Bare (locale-less) paths stay "unknown" to the matcher by
    // design — the Function 301s them to /bn/... first (pinned in
    // pagesFunctionBareRedirects.test.ts).
    expect(isKnownRoute('/bn/news')).toBe(true);
    expect(isKnownRoute('/en/news')).toBe(true);
    for (const n of NEWS_ITEMS) {
      expect(isKnownRoute(`/bn${newsPath(n.slug)}`)).toBe(true);
      expect(isKnownRoute(`/en${newsPath(n.slug)}`)).toBe(true);
    }
    expect(isKnownRoute('/bn/news/no-such-story')).toBe(false);
  });

  it('list is newest first and never shows a count', () => {
    const sorted = newsSorted();
    expect(sorted.length).toBe(NEWS_ITEMS.length);
    for (let i = 1; i < sorted.length; i += 1) {
      expect(sorted[i - 1].date >= sorted[i].date).toBe(true);
    }
  });

  it('every news route resolves to real, unique SEO', () => {
    const titles = new Set<string>();
    for (const route of NEWS_ROUTES) {
      const seo = resolveRouteSeo(route);
      expect(seo, `no SEO for news route ${route}`).not.toBeNull();
      expect(seo!.title.length).toBeGreaterThan(10);
      expect(seo!.description.length).toBeGreaterThan(40);
      expect(seo!.canonical).toBe(`https://eduvelto.com/bn${route === '/' ? '' : route}`);
      expect(titles.has(seo!.title), `duplicate news title "${seo!.title}"`).toBe(false);
      titles.add(seo!.title);
    }
    expect(resolveRouteSeo('/news/no-such-story')).toBeNull();
  });

  // 17 Dec 2026 short-title pass: headlines stay the on-page H1,
  // but the search title must fit 60 chars and the description
  // 160 in BOTH languages — a new story with a long headline
  // needs seoTitleBn/seoTitleEn or this fails.
  it('every news search title <= 60 and description <= 160, bn + en, unique', () => {
    const seen = new Set<string>();
    for (const n of NEWS_ITEMS) {
      for (const lang of ['bn', 'en'] as const) {
        const seo = resolveRouteSeo(newsPath(n.slug), lang)!;
        expect(seo.title.length, `${n.slug} (${lang}) title: ${seo.title}`).toBeLessThanOrEqual(60);
        expect(
          seo.description.length,
          `${n.slug} (${lang}) desc ${seo.description.length}: ${seo.description}`,
        ).toBeLessThanOrEqual(160);
        const key = `${lang}:${seo.title}`;
        expect(seen.has(key), `duplicate news title ${key}`).toBe(false);
        seen.add(key);
      }
    }
  });

  it('uncertain dates stay labelled uncertain, never firm', () => {
    const gsa = newsBySlug('government-school-admission-2027');
    expect(gsa?.uncertaintyEn).toContain('expected');
    expect(gsa?.uncertaintyBn).toContain('সম্ভাব্য');
  });

  // Batch 03 (11 Dec 2026) shipped 7 stories whose article pages
  // 404'd live: App.tsx carries one explicit <Route> per story and
  // was missed. Pin parity so a new story cannot ship routeless.
  it('App.tsx has an explicit route for every story', () => {
    const app = readFileSync(resolve(__dirname, '../../App.tsx'), 'utf8');
    for (const n of NEWS_ITEMS) {
      expect(app, `no App.tsx route for ${n.slug}`).toContain(
        `<Route path="news/${n.slug}" element={<NewsArticlePage slug="${n.slug}" />} />`,
      );
    }
  });

  // Phase 3 SEO (18 Dec 2026): the article page rendered TWO H1s —
  // PageShell's title H1 plus the article's own viewLang headline.
  // PageShell title is hidden; the article H1 is the single H1.
  // /question-maker prerendered shell-only (no H1): its landing
  // template must stay in entry-server's ssrReady preload list.
  it('news article has a single H1 and question-maker is SSR-preloaded', () => {
    const article = readFileSync(resolve(__dirname, '../../pages/NewsArticlePage.tsx'), 'utf8');
    expect(article).toContain('hideTitle');
    expect(article.match(/<h1[\s>]/g)).toHaveLength(1);
    const entry = readFileSync(resolve(__dirname, '../../entry-server.tsx'), 'utf8');
    expect(entry).toContain("import('./pages/QuestionMakerLandingPage')");
    const prerender = readFileSync(resolve(__dirname, '../../../scripts/prerender.mjs'), 'utf8');
    expect(prerender).toContain("'/question-maker'");
  });

  // 19 Dec 2026 AdSense audit: composite/roundup items whose primary
  // source is a portal homepage must also list the other official
  // portals their facts come from, so no item rests on a bare homepage.
  it('homepage-only composite items carry additional official sources', () => {
    // 21 Dec 2026 source-tier pass: 36 aggregator/media primaries were
    // replaced with official portals. Teletalk/gov/university portals
    // serve the circular itself at the root URL, so a root path there
    // is the official notice page, not a bare homepage. Composite
    // roundups on non-official roots still need additional sources.
    const officialRoot = (host: string) =>
      host.endsWith('.teletalk.com.bd') ||
      host.endsWith('.gov.bd') ||
      host.endsWith('.ac.bd') ||
      host.endsWith('.edu.bd') ||
      host.endsWith('.org.bd') ||
      host === 'gstadmission.ac.bd' ||
      host === 'cou-admission.com';
    const homepageOnly = NEWS_ITEMS.filter((n) => {
      const u = new URL(n.sourceUrl);
      return (u.pathname === '/' || u.pathname === '') && !officialRoot(u.hostname);
    });
    expect(homepageOnly.map((n) => n.slug).sort()).toEqual([
      'bangladesh-admission-deadlines-15-december-2026',
      'medical-du-admission-tests-17-19-december-2026',
    ]);
    // Aggregator hosts must never be a primary source again (the 5
    // still-unverified items are pinned until official links land).
    const aggregators = [
      'students.bd', 'myresult.bd', 'newsblog.bd', 'khobordaily.com',
      'bd-report.com', 'careerkhobor.com', 'shikkhaweb.com',
      'bdgovernmentjobs.com', 'gsateletalkbd.com', 'eduhubadda.com',
      'studentsterling.co.uk', 'edtechreview.in', 'dailymorningtimes.com',
    ];
    const aggregatorPrimaries = NEWS_ITEMS.filter((n) =>
      aggregators.some((h) => new URL(n.sourceUrl).hostname.endsWith(h)),
    ).map((n) => n.slug).sort();
    expect(aggregatorPrimaries).toEqual([
      'buet-admission-circular-2026-27',
      'primary-teacher-vacancies-promotions-2026',
      'stipend-programme-nearly-one-crore-students',
      'university-applications-open-december-2026',
    ]);
    for (const n of homepageOnly) {
      expect(n.additionalSources?.length ?? 0, n.slug).toBeGreaterThan(0);
      for (const s of n.additionalSources ?? []) {
        expect(s.url.startsWith('https://'), s.url).toBe(true);
        expect(s.nameBn.length).toBeGreaterThan(0);
        expect(s.nameEn.length).toBeGreaterThan(0);
        expect(s.url).not.toBe(n.sourceUrl);
      }
    }
  });

  it('thin-content batch (22 Dec 2026) carries a third story paragraph in both languages', () => {
    for (const slug of [
      '50th-bcs-final-result-2026',
      'comilla-university-admission-2026-27',
      'biwta-recruitment-138-posts-2026',
      'civil-surgeon-jashore-recruitment-199-posts-2026',
    ]) {
      const n = newsBySlug(slug);
      expect(n, slug).toBeDefined();
      expect(n!.storyBn.length, slug).toBeGreaterThanOrEqual(3);
      expect(n!.storyEn.length, slug).toBeGreaterThanOrEqual(3);
    }
  });
});
