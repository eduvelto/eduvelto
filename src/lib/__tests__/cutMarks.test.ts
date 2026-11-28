// Phase 6D — cut-mark comparison: no invented figures. Every
// numeric cut-mark in the table must carry a source + URL; today
// the table is empty because no authority has published one.
import { describe, expect, it } from 'vitest';
import { compareScoreToCutMark, cutMarkComparison, CUT_MARK_TABLE } from '../cutMarks';

describe('cutMarkComparison', () => {
  it('reports not-published for every exam with no sourced figure', () => {
    for (const exam of ['bcs', 'bank', 'primary-teacher', 'ntrca']) {
      const c = cutMarkComparison(exam, 150);
      expect(c.status).toBe('not-published');
      if (c.status === 'not-published') {
        expect(c.reasonBn).toContain('প্রকাশিত হয়নি');
        expect(c.reasonEn).toContain('never published');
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
