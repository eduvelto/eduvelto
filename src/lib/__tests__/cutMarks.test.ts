// Phase 6D — cut-mark comparison: no invented figures. Every
// numeric cut-mark in the table must carry a source + URL; today
// the table is empty because no authority has published one.
import { describe, expect, it } from 'vitest';
import {
  compareScoreToCutMark,
  cutMarkComparison,
  CUT_MARK_TABLE,
  notPublishedReason,
  PASS_MARK_TABLE,
  passMarkFor,
} from '../cutMarks';

describe('cutMarkComparison', () => {
  it('reports not-published for every exam with no sourced figure', () => {
    for (const exam of ['bcs', 'bank', 'primary-teacher', 'ntrca']) {
      const c = cutMarkComparison(exam, 150);
      expect(c.status).toBe('not-published');
      if (c.status === 'not-published') {
        expect(c.reasonBn).toMatch(/প্রকাশিত হয়নি|প্রকাশ করে না/);
        expect(c.reasonEn).toMatch(/never published|does not publish/);
      }
    }
  });

  it('never invents a figure: every numeric mark in the table has a source and a URL', () => {
    for (const [exam, marks] of Object.entries(CUT_MARK_TABLE)) {
      for (const m of marks) {
        expect(typeof m.mark).toBe('number');
        expect(m.source.trim().length).toBeGreaterThan(0);
        expect(m.url.startsWith('https://')).toBe(true);
        expect(m.year.trim().length).toBeGreaterThan(0);
      }
      void exam;
    }
  });

  it('an unknown exam slug is also not-published, never a guess', () => {
    expect(cutMarkComparison('some-new-exam', 50).status).toBe('not-published');
  });

  it('BCS carries the specific on-the-record reason (BPSC refuses to publish)', () => {
    const c = cutMarkComparison('bcs', 150);
    expect(c.status).toBe('not-published');
    if (c.status === 'not-published') {
      expect(c.reasonEn).toContain('does not publish');
      expect(c.reasonEn).toContain('We do not want to publish this score');
    }
    expect(notPublishedReason('bank').bn).toContain('BSCS');
    expect(notPublishedReason('primary-teacher').bn).toContain('উপজেলাভিত্তিক');
    expect(notPublishedReason('unknown-exam').en).toContain('never published');
  });

  it('NTRCA has no cut-off — the fixed 40% pass mark is the honest benchmark', () => {
    const p = passMarkFor('ntrca');
    expect(p).toMatchObject({ mark: 40, total: 100 });
    expect(p?.source).toContain('১৮তম NTRCA');
    expect(passMarkFor('bcs')).toBeNull();
    expect(passMarkFor('bank')).toBeNull();
  });

  it('every pass mark also carries a source and an authority URL', () => {
    for (const pm of Object.values(PASS_MARK_TABLE)) {
      expect(pm.source.trim().length).toBeGreaterThan(0);
      expect(pm.url.startsWith('https://')).toBe(true);
      expect(pm.mark).toBeGreaterThan(0);
      expect(pm.mark).toBeLessThanOrEqual(pm.total);
    }
  });

  it('compareScoreToCutMark: safe zone and need-more, on the same scale', () => {
    const cut = {
      year: '46th',
      mark: 120,
      source: 'BPSC result notice (example — not a real figure)',
      url: 'https://www.bpsc.gov.bd/',
    };
    expect(compareScoreToCutMark(125, cut)).toEqual({
      status: 'safe',
      cutMark: cut,
      margin: 5,
    });
    expect(compareScoreToCutMark(110, cut)).toEqual({
      status: 'need-more',
      cutMark: cut,
      shortBy: 10,
    });
    expect(compareScoreToCutMark(120, cut).status).toBe('safe');
  });
});
