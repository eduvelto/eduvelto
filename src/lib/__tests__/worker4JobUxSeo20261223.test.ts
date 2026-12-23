// Worker 4 — Job UX/SEO audit (23 Dec 2026).
//
// Pins the fixes from the job-section navigation/search/discovery,
// mobile-overflow, 44px-target, title/meta/canonical/hreflang,
// sitemap and broken-link audit:
//  - public job pages that resolved to the noindex HOME fallback
//    (grade 11–20 post families, model-test hub, per-exam written
//    index) now resolve with their own title/meta/self-canonical
//    and robots noindex, follow (thin/empty today — live for
//    users, never submitted to the sitemap during AdSense review);
//  - an unknown hub tab (the UI redirects it to the hub home) is
//    noindex instead of an indexable self-canonical duplicate;
//  - job grids never force a track wider than a 320px viewport
//    (minmax(min(Npx, 100%), 1fr), not minmax(260–300px, 1fr));
//  - job search/filter controls carry 44px targets;
//  - every internal link on the exam-hub resource card resolves.

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveRouteSeo } from '../seo';
import { GRADE_11_20_POST_FAMILIES } from '../jobGrade1120';
import { JOB_EXAMS } from '../jobExams';
import { PRERENDER_STATIC_PATHS, SITEMAP_EXCLUDE_PATHS } from '../../../scripts/prerender.mjs';

const read = (p: string) => readFileSync(join(process.cwd(), p), 'utf8');

describe('worker4 job SEO — pages that fell back to the home title', () => {
  it('every grade 11–20 post family resolves bn+en, noindex follow, self-canonical', () => {
    expect(GRADE_11_20_POST_FAMILIES.length).toBe(6);
    for (const f of GRADE_11_20_POST_FAMILIES) {
      for (const lang of ['bn', 'en'] as const) {
        const seo = resolveRouteSeo(`/jobs/grade-11-20/posts/${f.slug}`, lang);
        expect(seo, `${lang} ${f.slug}`).not.toBeNull();
        expect(seo!.title.length, seo!.title).toBeLessThanOrEqual(60);
        expect(seo!.description.length, seo!.description).toBeLessThanOrEqual(160);
        expect(seo!.canonical).toBe(`https://eduvelto.com/${lang}/jobs/grade-11-20/posts/${f.slug}`);
        expect(seo!.robots).toBe('noindex, follow');
        // Pattern is not verified for any family — the meta must
        // never present a pattern/marks claim as fact.
        expect(seo!.description).not.toContain('যাচাইকৃত ধরন');
      }
    }
    expect(resolveRouteSeo('/jobs/grade-11-20/posts/not-a-post')).toBeNull();
  });

  it('model-test hub resolves with its own title, noindex follow (zero published)', () => {
    for (const lang of ['bn', 'en'] as const) {
      const seo = resolveRouteSeo('/jobs/model-test', lang);
      expect(seo, lang).not.toBeNull();
      expect(seo!.title.length).toBeLessThanOrEqual(60);
      expect(seo!.description.length).toBeLessThanOrEqual(160);
      expect(seo!.canonical).toBe(`https://eduvelto.com/${lang}/jobs/model-test`);
      expect(seo!.robots).toBe('noindex, follow');
    }
    // A model-test id is Firestore-loaded; unknown ids must not
    // look like a page.
    expect(resolveRouteSeo('/jobs/model-test/not-a-test')).toBeNull();
  });

  it('per-exam written index resolves for real exams only, noindex follow', () => {
    for (const exam of JOB_EXAMS) {
      const seo = resolveRouteSeo(`/jobs/${exam.slug}/written`);
      expect(seo, exam.slug).not.toBeNull();
      expect(seo!.title).toContain('লিখিত');
      expect(seo!.title.length, seo!.title).toBeLessThanOrEqual(60);
      expect(seo!.description.length, seo!.description).toBeLessThanOrEqual(160);
      expect(seo!.robots).toBe('noindex, follow');
    }
    expect(resolveRouteSeo('/jobs/not-an-exam/written')).toBeNull();
  });

  it('unknown hub tab is noindex (UI redirects it to the hub), known tabs stay indexable', () => {
    const unknown = resolveRouteSeo('/jobs/bcs/not-a-tab');
    expect(unknown).not.toBeNull();
    expect(unknown!.robots).toBe('noindex, follow');
    expect(resolveRouteSeo('/jobs/bcs/mocks')!.robots).toBeUndefined();
    expect(resolveRouteSeo('/jobs/bcs')!.robots).toBeUndefined();
  });

  it('recent-repeated description has no mojibake', () => {
    const seo = resolveRouteSeo('/jobs/recent-repeated')!;
    expect(seo.description).toContain('ইংরেজি');
    expect(seo.description).not.toContain('�');
  });

  it('noindexed job pages stay out of the sitemap; prerendered job pages resolve', () => {
    const sitemap = read('public/sitemap.xml');
    for (const p of ['/jobs/circulars', '/jobs/calendar', '/jobs/practice-drafts', '/jobs/model-test']) {
      expect(sitemap).not.toContain(`<loc>https://eduvelto.com/bn${p}</loc>`);
      expect(sitemap).not.toContain(`<loc>https://eduvelto.com/en${p}</loc>`);
    }
    for (const f of GRADE_11_20_POST_FAMILIES) {
      expect(sitemap).not.toContain(`/jobs/grade-11-20/posts/${f.slug}</loc>`);
      expect(PRERENDER_STATIC_PATHS).not.toContain(`/jobs/grade-11-20/posts/${f.slug}`);
    }
    const jobPrerender = PRERENDER_STATIC_PATHS.filter((p: string) => p.startsWith('/jobs'));
    expect(jobPrerender.length).toBeGreaterThan(20);
    for (const p of jobPrerender) {
      expect(resolveRouteSeo(p), p).not.toBeNull();
      const seo = resolveRouteSeo(p)!;
      if (seo.robots?.includes('noindex')) {
        expect(SITEMAP_EXCLUDE_PATHS.has(p), `${p} noindex but sitemapped`).toBe(true);
      }
    }
  });

  it('exam-hub resource-card links all resolve (no broken store/guide links)', () => {
    const hub = read('src/pages/JobHubPage.tsx');
    const block = hub.slice(hub.indexOf('EXAM_RESOURCE_LINKS'), hub.indexOf('TAB_EMPTY'));
    const tos = [...block.matchAll(/to: '([^']+)'/g)].map((m) => m[1]);
    expect(tos.length).toBeGreaterThan(10);
    for (const to of tos) {
      expect(resolveRouteSeo(to), to).not.toBeNull();
    }
  });
});

describe('worker4 job UX — mobile overflow + 44px targets (source guards)', () => {
  const jobFiles = [
    ...readdirSync(join(process.cwd(), 'src/pages'))
      .filter((f) => /^Jobs?.*\.tsx$/.test(f))
      .map((f) => `src/pages/${f}`),
    ...readdirSync(join(process.cwd(), 'src/components'))
      .filter((f) => /^Job.*\.tsx$/.test(f))
      .map((f) => `src/components/${f}`),
  ];

  it('no job grid forces a track wider than a 320px viewport', () => {
    // PageShell pads 16px each side: a 320px phone has 288px of
    // content. minmax(300px, 1fr) overflows it; min(300px, 100%)
    // caps the track at the container.
    for (const f of jobFiles) {
      const src = read(f);
      const bad = [...src.matchAll(/minmax\((\d+)px, 1fr\)/g)].filter((m) => Number(m[1]) > 240);
      expect(bad.map((m) => m[0]), f).toEqual([]);
    }
  });

  it('jobs hub search + clear + mode-again carry 44px targets and wrap', () => {
    const src = read('src/pages/JobsPage.tsx');
    expect(src).toContain("flexWrap: 'wrap'");
    expect(src.match(/minHeight: 44/g)?.length ?? 0).toBeGreaterThanOrEqual(3);
  });

  it('circulars search is 44px and filter chips use the 44px job filter class', () => {
    const src = read('src/pages/JobCircularsPage.tsx');
    expect(src).toContain('minHeight: 44');
    expect(src.match(/ev-job-filter-chip/g)?.length ?? 0).toBeGreaterThanOrEqual(4);
    const css = read('src/index.css');
    expect(css).toContain('.ev-job-filter-chip .ev-chip-btn');
    // Filter state must be announced, not colour-only.
    expect(src.match(/aria-pressed=/g)?.length ?? 0).toBeGreaterThanOrEqual(3);
  });

  it('job nav buttons are at least 44px and cannot overflow their grid', () => {
    const css = read('src/index.css');
    const btn = css.slice(css.indexOf('.ev-job-nav-btn {'), css.indexOf('.ev-job-nav-btn:hover'));
    expect(btn).toContain('min-height: 44px');
    expect(css).toContain('minmax(min(220px, 100%), 1fr)');
  });

  it('category groups keep their real number while searching and use headings', () => {
    const src = read('src/components/JobCards.tsx');
    // Number comes from the unfiltered group list, not the
    // filtered render index (searching must not renumber ১০ → ১).
    expect(src).toContain('originalIndex');
    expect(src).toContain('<h2');
    expect(src).toContain('role="status"');
  });
});
