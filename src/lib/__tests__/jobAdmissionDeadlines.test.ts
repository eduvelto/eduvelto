// Eduvelto — hub deadline strip tests (23 Dec 2026, Worker 3 fix).
// The strip quotes deadlines from verified news items; these tests
// pin every entry to its news item so a deadline can never drift
// from the verified record, and pin the auto-hide behaviour so a
// closed window is never shown as open.

import { describe, expect, it } from 'vitest';
import {
  HUB_DEADLINES,
  hubDeadlineMillis,
  upcomingHubDeadlines,
} from '../jobAdmissionDeadlines';
import { newsBySlug } from '../news';
import { ADMISSION_STRUCTURE } from '../jobAdmissionPrep';

describe('hub deadlines provenance', () => {
  it('every entry quotes an existing news item of the matching category', () => {
    for (const d of HUB_DEADLINES) {
      const item = newsBySlug(d.newsSlug);
      expect(item, d.newsSlug).toBeDefined();
      expect(item!.categoryEn).toBe(d.hub === 'jobs' ? 'Jobs' : 'Admissions');
    }
  });

  it('source URL and verified date match the news item (or its additional sources)', () => {
    for (const d of HUB_DEADLINES) {
      const item = newsBySlug(d.newsSlug)!;
      const urls = [item.sourceUrl, ...(item.additionalSources ?? []).map((s) => s.url)];
      expect(urls, `${d.newsSlug} source`).toContain(d.sourceUrl);
      expect(d.verifiedDate, `${d.newsSlug} verifiedDate`).toBe(item.verifiedDate);
      // The deadline cannot predate its own verification.
      expect(d.date >= d.verifiedDate, `${d.newsSlug} date`).toBe(true);
    }
  });

  it('recheck flag mirrors the news item uncertainty note', () => {
    for (const d of HUB_DEADLINES) {
      const item = newsBySlug(d.newsSlug)!;
      expect(d.recheck, d.newsSlug).toBe(Boolean(item.uncertaintyBn));
    }
  });

  it('labels and notes are Bangla-first with English twins', () => {
    for (const d of HUB_DEADLINES) {
      expect(d.labelBn.length).toBeGreaterThan(10);
      expect(d.labelEn.length).toBeGreaterThan(10);
      if (d.noteBn) expect(d.noteEn, d.newsSlug).toBeTruthy();
    }
  });
});

describe('upcomingHubDeadlines', () => {
  const dec23 = Date.parse('2026-12-23T09:00:00+06:00');

  it('jobs hub leads with the deadline closing today (23 Dec)', () => {
    const items = upcomingHubDeadlines('jobs', dec23);
    expect(items[0].date).toBe('2026-12-23');
    expect(items.map((d) => d.date)).toEqual([...items.map((d) => d.date)].sort());
  });

  it('admissions hub leads with the nearest admission deadline', () => {
    const items = upcomingHubDeadlines('admissions', dec23);
    expect(items[0].date).toBe('2026-12-26');
    expect(items.every((d) => d.hub === 'admissions')).toBe(true);
  });

  it('past deadlines auto-hide and an exhausted list is empty', () => {
    const feb = Date.parse('2027-02-01T09:00:00+06:00');
    expect(upcomingHubDeadlines('jobs', feb)).toEqual([]);
    expect(upcomingHubDeadlines('admissions', feb)).toEqual([]);
    const jan1 = Date.parse('2027-01-01T09:00:00+06:00');
    expect(upcomingHubDeadlines('jobs', jan1).every((d) => d.date >= '2027-01-01')).toBe(true);
  });

  it('respects the limit', () => {
    expect(upcomingHubDeadlines('jobs', dec23, 3)).toHaveLength(3);
  });

  it('a stated closing time is the closing instant (PMO 8:00 pm Dhaka)', () => {
    const d = HUB_DEADLINES[0];
    expect(d.closeTimeDhaka).toBe('20:00');
    expect(new Date(hubDeadlineMillis(d)).toISOString()).toBe('2026-12-23T14:00:00.000Z');
  });

  it('a date-only deadline closes at end of the Dhaka day, never an invented time', () => {
    const d = HUB_DEADLINES.find((x) => !x.closeTimeDhaka)!;
    expect(new Date(hubDeadlineMillis(d)).toISOString()).toBe(`${d.date}T17:59:59.999Z`);
  });

  it('same-day deadline drops out once its stated closing time passes', () => {
    const before = Date.parse('2026-12-23T19:59:00+06:00');
    const after = Date.parse('2026-12-23T20:01:00+06:00');
    expect(upcomingHubDeadlines('jobs', before)[0].date).toBe('2026-12-23');
    expect(upcomingHubDeadlines('jobs', after).some((d) => d.date === '2026-12-23')).toBe(false);
    expect(upcomingHubDeadlines('jobs', after)[0].date).toBe('2026-12-24');
  });

  it('every stated closing time is also stated in the English note', () => {
    for (const d of HUB_DEADLINES) {
      if (!d.closeTimeDhaka) continue;
      expect(d.noteEn, d.newsSlug).toMatch(/\d{1,2}:\d{2} (am|pm)/);
      expect(d.closeTimeDhaka, d.newsSlug).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
    }
  });
});

describe('admission official sites (23 Dec 2026)', () => {
  it('every unit carries an https official admission site with names', () => {
    for (const inst of ADMISSION_STRUCTURE) {
      for (const unit of inst.units) {
        expect(unit.officialUrl, `${inst.slug}/${unit.slug}`).toMatch(/^https:\/\//);
        expect(unit.officialNameBn.length).toBeGreaterThan(3);
        expect(unit.officialNameEn.length).toBeGreaterThan(3);
      }
    }
  });
});
