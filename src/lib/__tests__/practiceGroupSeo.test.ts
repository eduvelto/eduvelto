// Practice-group SEO table invariants (Question SEO Phase B, 4 Dec 2026).
//
// The table in src/lib/practiceGroupSeo.ts is GENERATED from
// practice-group-meta.json (never hand-edited) — one entry per live
// practice group, with a unique bn+en title/description each. These
// tests pin the invariants the generator already asserts, so a
// regeneration that breaks them fails here before anything ships:
// no question counts anywhere, no verification labels, no board-question
// claims, descriptions within search-result length.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  PRACTICE_GROUPS,
  PRACTICE_GROUP_SLUGS,
  practiceGroupBySlug,
  practiceGroupPath,
} from '../practiceGroupSeo';

const BANNED = ['যাচাইকৃত', 'Verified', 'বোর্ড প্রশ্ন', 'টি প্রশ্ন'];

describe('practiceGroupSeo table', () => {
  it('has unique slugs and resolves every group by slug', () => {
    expect(new Set(PRACTICE_GROUP_SLUGS).size).toBe(PRACTICE_GROUP_SLUGS.length);
    expect(PRACTICE_GROUP_SLUGS).toHaveLength(PRACTICE_GROUPS.length);
    for (const g of PRACTICE_GROUPS) {
      expect(PRACTICE_GROUP_SLUGS).toContain(g.slug);
      expect(practiceGroupBySlug(g.slug)).toBe(g);
    }
    expect(practiceGroupBySlug('no-such-group')).toBeUndefined();
  });

  it('has unique titles and descriptions per language, all within 160 chars', () => {
    for (const [titleKey, descKey] of [
      ['titleBn', 'descriptionBn'],
      ['titleEn', 'descriptionEn'],
    ] as const) {
      const titles = PRACTICE_GROUPS.map((g) => g[titleKey]);
      expect(new Set(titles).size).toBe(titles.length);
      const descriptions = PRACTICE_GROUPS.map((g) => g[descKey]);
      expect(new Set(descriptions).size).toBe(descriptions.length);
      for (const g of PRACTICE_GROUPS) {
        expect(g[titleKey].trim().length).toBeGreaterThan(0);
        expect(g[descKey].trim().length).toBeGreaterThan(0);
        expect(g[descKey].length).toBeLessThanOrEqual(160);
      }
    }
  });

  it('carries no banned phrases and no question-count field', () => {
    for (const g of PRACTICE_GROUPS) {
      // The table carries NO count field at all — a count must never
      // leak into a title, description or JSON-LD (owner no-numbers
      // rule, 1 Dec 2026).
      expect(g).not.toHaveProperty('count');
      expect(g).not.toHaveProperty('questionCount');
      for (const text of [g.titleBn, g.titleEn, g.descriptionBn, g.descriptionEn]) {
        for (const banned of BANNED) expect(text).not.toContain(banned);
      }
    }
  });

  it('covers every bank group exactly once', () => {
    for (const bank of ['job', 'admission'] as const) {
      const groups = PRACTICE_GROUPS.filter((g) => g.bank === bank);
      expect(groups.length).toBeGreaterThan(0);
      expect(new Set(groups.map((g) => g.slug)).size).toBe(groups.length);
    }
  });

  it('practiceGroupPath builds the pretty group URL per bank and language', () => {
    expect(practiceGroupPath('job-bcs-bangla', 'job', 'bn')).toBe('/bn/jobs/practice-drafts/job-bcs-bangla');
    expect(practiceGroupPath('job-bcs-bangla', 'job', 'en')).toBe('/en/jobs/practice-drafts/job-bcs-bangla');
    expect(practiceGroupPath('admission-du-bangla', 'admission', 'bn')).toBe(
      '/bn/admissions/practice-drafts/admission-du-bangla',
    );
    expect(practiceGroupPath('admission-du-bangla', 'admission', 'en')).toBe(
      '/en/admissions/practice-drafts/admission-du-bangla',
    );
    // Every table entry's helper URL matches its own bank.
    for (const g of PRACTICE_GROUPS) {
      const hub = g.bank === 'job' ? 'jobs' : 'admissions';
      expect(practiceGroupPath(g.slug, g.bank, 'bn')).toBe(`/bn/${hub}/practice-drafts/${g.slug}`);
    }
  });

  it('matches the worktree practice manifest when one is present', () => {
    // The manifest is generated at deploy time, not committed — but
    // when it exists in the worktree it is the live bank, so every
    // manifest group must have exactly one table entry.
    const manifestPath = join(process.cwd(), 'public', 'practice-questions', 'manifest.json');
    if (!existsSync(manifestPath)) return;
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
      groups: Array<{ slug: string; bank: 'job' | 'admission'; exam: string }>;
    };
    expect(Array.isArray(manifest.groups)).toBe(true);
    const manifestSlugs = manifest.groups.map((g) => g.slug);
    expect(new Set(manifestSlugs).size).toBe(manifestSlugs.length);
    for (const g of manifest.groups) {
      const entry = practiceGroupBySlug(g.slug);
      expect(entry).toBeDefined();
      expect(entry!.bank).toBe(g.bank);
      expect(entry!.exam).toBe(g.exam);
    }
    // Reverse direction only when the manifest is current (same group
    // count as the table). The committed manifest can lag the table
    // between batch deploys (4 Dec 2026: 105 committed vs 132 live
    // after PYQ Batch 1) — step 0 regenerates the table from the
    // fresh manifest at apply time, so the counts agree there.
    if (manifest.groups.length === PRACTICE_GROUPS.length) {
      for (const g of PRACTICE_GROUPS) {
        expect(manifestSlugs).toContain(g.slug);
      }
    }
  });
});
