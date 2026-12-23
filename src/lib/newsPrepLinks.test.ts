import { describe, expect, it } from 'vitest';
import { NEWS_ITEMS } from './news';
import { newsPrepLinks } from './newsPrepLinks';

describe('newsPrepLinks', () => {
  it('every admission story carries preparation links', () => {
    const admission = NEWS_ITEMS.filter((n) => n.categoryEn === 'Admissions');
    expect(admission.length).toBeGreaterThan(0);
    for (const n of admission) {
      expect(newsPrepLinks(n.slug, n.categoryEn).length, n.slug).toBeGreaterThan(0);
    }
  });

  it('every job story carries job-preparation links', () => {
    const jobs = NEWS_ITEMS.filter((n) => n.categoryEn === 'Jobs');
    expect(jobs.length).toBeGreaterThan(0);
    for (const n of jobs) {
      const links = newsPrepLinks(n.slug, n.categoryEn);
      expect(links.length, n.slug).toBeGreaterThan(0);
      expect(links.some((l) => l.to === '/jobs/circulars'), n.slug).toBe(true);
      expect(links.every((l) => l.to.startsWith('/jobs')), n.slug).toBe(true);
    }
  });

  it('job stories link their own exam hub only when the slug names it', () => {
    expect(newsPrepLinks('bpsc-non-cadre-circulars-97-156-2026', 'Jobs')[0].to).toBe('/jobs/bpsc-non-cadre');
    expect(newsPrepLinks('bangladesh-bank-assistant-director-recruitment-2026', 'Jobs')[0].to).toBe('/jobs/bank');
    expect(newsPrepLinks('ntrca-ninth-teacher-recruitment-exam-december', 'Jobs')[0].to).toBe('/jobs/ntrca');
    // A generic recruitment story must not guess an exam/grade hub.
    expect(newsPrepLinks('bepza-recruitment-332-posts-2026', 'Jobs')[0].to).toBe('/jobs');
  });

  it('other categories carry none', () => {
    for (const n of NEWS_ITEMS.filter((x) => x.categoryEn !== 'Admissions' && x.categoryEn !== 'Jobs')) {
      expect(newsPrepLinks(n.slug, n.categoryEn)).toEqual([]);
    }
  });

  it('CUET news links the CUET question bank', () => {
    const links = newsPrepLinks('cuet-admission-test-23-january-2027', 'Admissions');
    expect(links[0].to).toBe('/store/cuet-admission-question-bank');
  });
});
