// Eduvelto — practice-drafts sitemap/edge drift guard (19 Dec 2026).
//
// The sitemap + prerender derive practice-group paths from
// src/lib/practiceGroupSeo.ts (scripts/prerender.mjs
// getPracticeGroupPaths), while the Cloudflare Pages Function
// (functions/[[path]].js) serves those routes only for its own closed
// JOB/ADMISSION_PRACTICE_GROUP_SLUGS sets. If the two drift, the
// sitemap advertises URLs the edge 404s (or real pages stay
// unserved). Verified in sync live on 19 Dec 2026 (133 group URLs);
// this test pins the invariant so a future group addition must update
// both sides. Top-20 titles/meta and sitemap lastmod are untouched.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PRACTICE_GROUPS } from '../practiceGroupSeo';

function edgeSlugs(name: string): Set<string> {
  const source = readFileSync(
    join(process.cwd(), 'functions', '[[path]].js'),
    'utf8',
  );
  const block = source.match(new RegExp(`${name} = new Set\\(\\[([\\s\\S]*?)\\]\\)`));
  expect(block, `${name} not found in functions/[[path]].js`).not.toBeNull();
  return new Set([...(block?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]));
}

describe('practice-drafts sitemap/edge slug sync (19 Dec 2026)', () => {
  it('job group slugs match the edge matcher set exactly', () => {
    const fromSeo = new Set(
      PRACTICE_GROUPS.filter((g) => g.bank === 'job').map((g) => g.slug),
    );
    expect(edgeSlugs('JOB_PRACTICE_GROUP_SLUGS')).toEqual(fromSeo);
  });

  it('admission group slugs match the edge matcher set exactly', () => {
    const fromSeo = new Set(
      PRACTICE_GROUPS.filter((g) => g.bank === 'admission').map((g) => g.slug),
    );
    expect(edgeSlugs('ADMISSION_PRACTICE_GROUP_SLUGS')).toEqual(fromSeo);
  });

  it('no duplicate practice-group slugs', () => {
    const slugs = PRACTICE_GROUPS.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
