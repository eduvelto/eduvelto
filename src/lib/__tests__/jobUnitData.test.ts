// Eduvelto — job exam profile data tests (5 Dec 2026).
//
// Pins the Verified line for the NEW job template:
// - Every profile carries a circular source string (no sourceless
//   numbers).
// - Salary rows: grade 1–20, basic pay positive, 2026 basic above
//   2015 basic where both exist.
// - Trend rows: positive values; yearly rows have one value per
//   year and the scale covers the largest value.
// - The age checker math: completed years decide; exactly at the
//   min/max is eligible; invalid or future dates return null.
// - All 15 job hubs have a profile (stubs included — a stub renders
//   the honest "যাচাই হয়নি" state, never invented figures).

import { describe, expect, it } from 'vitest';
import {
  JOB_UNIT_PROFILES,
  checkJobAge,
  jobAgeAt,
  jobUnitProfile,
} from '../jobUnitData';

describe('jobUnitProfile', () => {
  it('returns the BCS profile and null for unknown keys', () => {
    const bcs = jobUnitProfile('bcs');
    expect(bcs?.postsBn).toContain('২,১৫০');
    expect(bcs?.feeBn).toBe('৳২০০ (কোটা ৳৫০)');
    expect(bcs?.age?.minAge).toBe(21);
    expect(bcs?.age?.maxAge).toBe(32);
    expect(jobUnitProfile('nope')).toBeNull();
  });

  it('covers all 15 job hubs', () => {
    const slugs = [
      'bcs', 'bank', 'primary-teacher', 'ntrca', 'dgfood',
      'bpsc-non-cadre', 'cag', 'bfsa', 'others', 'ministries',
      'defence', 'autonomous', 'private-ngo', 'it-professional',
      'grade-11-20',
    ];
    expect(Object.keys(JOB_UNIT_PROFILES).sort()).toEqual(slugs.sort());
    for (const slug of slugs) {
      expect(jobUnitProfile(slug)?.slug).toBe(slug);
    }
  });

  it('every profile carries a circular source string', () => {
    for (const [key, p] of Object.entries(JOB_UNIT_PROFILES)) {
      expect(p.circularSourceBn.length, `${key} circularSourceBn`).toBeGreaterThan(10);
      expect(p.circularSourceEn.length, `${key} circularSourceEn`).toBeGreaterThan(10);
    }
  });

  it('every salary row has a sane grade and positive basic pay', () => {
    for (const [key, p] of Object.entries(JOB_UNIT_PROFILES)) {
      for (const row of p.salary?.rows ?? []) {
        expect(row.grade, `${key} grade`).toBeGreaterThanOrEqual(1);
        expect(row.grade, `${key} grade`).toBeLessThanOrEqual(20);
        expect(row.basic2015, `${key} basic2015`).toBeGreaterThan(0);
        if (row.basic2026 !== undefined) {
          expect(row.basic2026, `${key} basic2026 > 2015`).toBeGreaterThan(row.basic2015);
        }
        if (row.maxBasic2015 !== undefined) {
          expect(row.maxBasic2015, `${key} max > basic`).toBeGreaterThan(row.basic2015);
        }
      }
      if (p.salary) {
        expect(p.salary.sourceBn.length, `${key} salary source`).toBeGreaterThan(10);
      }
    }
  });

  it('trend rows are positive and the scale covers the largest value', () => {
    for (const [key, p] of Object.entries(JOB_UNIT_PROFILES)) {
      const trend = p.trend;
      if (!trend) continue;
      if (trend.kind === 'yearly') {
        expect(trend.years?.length, `${key} years`).toBeGreaterThan(0);
      }
      for (const row of trend.rows) {
        for (const v of row.values) {
          expect(v, `${key} trend value`).toBeGreaterThan(0);
          expect(v, `${key} trend value <= scale`).toBeLessThanOrEqual(trend.scale);
        }
        if (trend.kind === 'yearly') {
          expect(row.values.length, `${key} yearly values`).toBe(trend.years!.length);
        }
      }
      expect(trend.sourceBn.length, `${key} trend source`).toBeGreaterThan(10);
    }
  });

  it('BPSC non-cadre written split sums to 200 (Policy 2023)', () => {
    const p = jobUnitProfile('bpsc-non-cadre')!;
    const trend = p.trend!;
    expect(trend.kind).toBe('pattern');
    expect(trend.rows.map((r) => r.values[0])).toEqual([50, 50, 40, 60]);
    expect(trend.rows.reduce((a, r) => a + r.values[0], 0)).toBe(200);
    expect(p.circularSourceEn).toContain('Policy 2023');
    expect(p.prep?.preliEn.join(' ')).toContain('exceed 1,000');
    expect(p.prep?.vivaEn.join(' ')).toContain('100 marks for grade 9');
  });

  it('CAG and defence carry general guidance, no invented marks split', () => {
    const cag = jobUnitProfile('cag')!;
    expect(cag.trend).toBeUndefined();
    expect(cag.circularSourceEn).toContain('29 Oct 2026');
    expect(cag.prep?.preliEn.join(' ')).toContain('General guidance');
    expect(cag.prep?.preliEn.join(' ')).toContain('20 wpm');
    const defence = jobUnitProfile('defence')!;
    expect(defence.trend).toBeUndefined();
    expect(defence.prep?.writtenEn.join(' ')).toContain('45 marks');
    expect(defence.prep?.writtenEn.join(' ')).toContain('not stated in the circular');
    expect(defence.prep?.vivaEn.join(' ')).toContain('15 marks');
  });

  it('BFSA, autonomous and private-NGO carry general guidance, no invented marks split', () => {
    const bfsa = jobUnitProfile('bfsa')!;
    expect(bfsa.trend).toBeUndefined();
    expect(bfsa.circularSourceEn).toContain('30 Apr 2025');
    expect(bfsa.prep?.preliEn.join(' ')).toContain('General guidance');
    expect(bfsa.prep?.preliEn.join(' ')).toContain('no marks split is written here');
    expect(bfsa.prep?.writtenEn.join(' ')).toContain('Food Safety Act, 2013');
    const autonomous = jobUnitProfile('autonomous')!;
    expect(autonomous.trend).toBeUndefined();
    expect(autonomous.circularSourceEn).toContain('25 Nov 2026');
    expect(autonomous.prep?.preliEn.join(' ')).toContain('BWDB example');
    expect(autonomous.prep?.preliEn.join(' ')).toContain('no marks split is written here');
    const ngo = jobUnitProfile('private-ngo')!;
    expect(ngo.trend).toBeUndefined();
    // No single private-sector age window — the calculator must not
    // present the government 18–32 window as if it applied here.
    expect(ngo.age).toBeUndefined();
    expect(ngo.circularSourceEn).toContain('careers.brac.net');
    expect(ngo.prep?.preliEn.join(' ')).toContain('no marks are written here');
  });

  it('others and it-professional carry general guidance, no invented marks split', () => {
    const others = jobUnitProfile('others')!;
    expect(others.trend).toBeUndefined();
    expect(others.circularSourceEn).toContain('Act No. 2 of 2026');
    expect(others.age?.maxAge).toBe(32);
    expect(others.prep?.preliEn.join(' ')).toContain('General guidance');
    expect(others.prep?.preliEn.join(' ')).toContain('no marks are written');
    expect(others.prep?.writtenEn.join(' ')).toContain('negative marking differs by exam');
    const it = jobUnitProfile('it-professional')!;
    expect(it.trend).toBeUndefined();
    // Scope still pending (owner decision 13.8): no syllabus claimed,
    // and no single age window presented as universal.
    expect(it.age).toBeUndefined();
    expect(it.statusEn).toContain('Scope awaiting a decision');
    expect(it.circularSourceEn).toContain('5 Oct 2026');
    expect(it.circularSourceEn).toContain('erecruitment.bcc.gov.bd');
    expect(it.prep?.preliEn.join(' ')).toContain('no syllabus or marks split is written here');
    expect(it.prep?.writtenEn.join(' ')).toContain('not a syllabus');
  });

  it('every one of the 15 hubs now carries bn+en prep content', () => {
    for (const [slug, p] of Object.entries(JOB_UNIT_PROFILES)) {
      expect(p.prep, slug).toBeDefined();
      expect(p.prep!.preliBn.length, `${slug} preliBn`).toBeGreaterThan(0);
      expect(p.prep!.preliEn.length, `${slug} preliEn`).toBeGreaterThan(0);
      expect(p.prep!.writtenBn.length, `${slug} writtenBn`).toBeGreaterThan(0);
      expect(p.prep!.writtenEn.length, `${slug} writtenEn`).toBeGreaterThan(0);
      expect(p.prep!.vivaBn.length, `${slug} vivaBn`).toBeGreaterThan(0);
      expect(p.prep!.vivaEn.length, `${slug} vivaEn`).toBeGreaterThan(0);
    }
  });

  it('BCS yearly trend has 5 values per subject (43rd–47th)', () => {
    const trend = jobUnitProfile('bcs')!.trend!;
    expect(trend.kind).toBe('yearly');
    expect(trend.years).toEqual(['৪৩তম', '৪৪তম', '৪৫তম', '৪৬তম', '৪৭তম']);
    const english = trend.rows.find((r) => r.subjectEn === 'English')!;
    expect(english.values).toEqual([35, 32, 34, 31, 35]);
  });

  it('BCS hub carries the official 50th syllabus split, no stale count claims', () => {
    const bcs = jobUnitProfile('bcs')!;
    expect(bcs.circularSourceEn).toContain('50th BCS preliminary syllabus (9 Dec 2025');
    const preliEn = bcs.prep!.preliEn.join(' ');
    expect(preliEn).toContain('Bangla 30, English 30, Bangladesh Affairs 25');
    expect(preliEn).toContain('Mathematical Reasoning 20');
    expect(preliEn).toContain('ancient and medieval 5, modern period (1800–present) 10');
    expect(preliEn).toContain('national issues and Liberation War history 6');
    // Removed public count/statistic claims from the old prep copy.
    expect(preliEn).not.toContain('19.9%');
    expect(preliEn).not.toContain('literature 220');
    expect(bcs.prep!.preliBn.join(' ')).not.toContain('১৯.৯%');
    // Viva dispute stays unresolved — no viva mark invented.
    expect(bcs.prep!.vivaNoteEn).toContain('Sources disagree');
  });

  it('Bank hub distinguishes Officer vs Senior Officer patterns', () => {
    const bank = jobUnitProfile('bank')!;
    const preliEn = bank.prep!.preliEn.join(' ');
    expect(preliEn).toContain('Officer (General): Bangla 25, English 25');
    expect(preliEn).toContain('Circular 115/2025');
    expect(preliEn).toContain('Assistant Director (AD)');
    expect(preliEn).toContain('negative marking differs by exam');
    expect(bank.trend!.caveatEn).toContain('Officer (General) split differs');
    expect(bank.prep!.writtenEn.join(' ')).toContain('Notice 348/2026');
  });

  it('Primary hub cites the 2025 Rules and holds topic counts', () => {
    const primary = jobUnitProfile('primary-teacher')!;
    expect(primary.trend!.rows.map((r) => r.values[0])).toEqual([25, 25, 20, 20]);
    expect(primary.trend!.rows.reduce((a, r) => a + r.values[0], 0)).toBe(90);
    expect(primary.trend!.sourceEn).toContain('Recruitment Rules 2025 (28 Aug 2025)');
    expect(primary.trend!.caveatEn).toContain('no topic-wise split');
    const preliEn = primary.prep!.preliEn.join(' ');
    expect(preliEn).toContain('not an official topic syllabus');
    expect(preliEn).not.toContain('percentage 3');
    expect(preliEn).not.toContain('(2 each)');
    // −0.25 provenance: exam notice/admit card, not the Rules.
    expect(primary.prep!.writtenEn.join(' ')).toContain('not in the Rules');
    expect(primary.prep!.writtenEn.join(' ')).toContain('Jan 2026 exam notice');
  });

  it('NTRCA hub carries the official 18th preliminary topic syllabus, 19th held', () => {
    const ntrca = jobUnitProfile('ntrca')!;
    const preliEn = ntrca.prep!.preliEn.join(' ');
    expect(preliEn).toContain('official syllabus, 18th');
    expect(preliEn).toContain('sandhi, karak');
    expect(preliEn).toContain('right forms of verb');
    expect(preliEn).toContain('No separate 19th syllabus has been published');
    expect(ntrca.prep!.writtenEn.join(' ')).toContain('300-series');
    expect(ntrca.prep!.writtenEn.join(' ')).toContain('400-series');
  });

  it('BPSC non-cadre written sub-splits sum to their subject totals', () => {
    const p = jobUnitProfile('bpsc-non-cadre')!;
    const writtenEn = p.prep!.writtenEn.join(' ');
    // Bangla 15+5+10+5+15=50, English 15+10+10+15=50,
    // GK 15+15+10=40, Math/Mental 15+15+10+20=60 (Policy 2023).
    expect(writtenEn).toContain('essay 15, summary/precis 5, letter writing 10');
    expect(writtenEn).toContain('Bangladesh Affairs 15, International Affairs 15, Science & Technology 10');
    expect(writtenEn).toContain('arithmetic 15, algebra 15, geometry 10, mental ability 20');
    expect(writtenEn).toContain('do not assume the 50-mark splits');
  });

  it('Defence hub adds the SI 2026 example and drops the false 18–32 window', () => {
    const defence = jobUnitProfile('defence')!;
    // General 32-year window expressly excludes defence/law enforcement.
    expect(defence.age).toBeUndefined();
    expect(defence.circularSourceEn).toContain('3 Dec 2026');
    const writtenEn = defence.prep!.writtenEn.join(' ');
    expect(writtenEn).toContain('250 marks in total');
    expect(writtenEn).toContain('Psychology 50 (1 hour)');
    expect(defence.prep!.preliEn.join(' ')).toContain('does not state the number of vacancies');
    expect(defence.prep!.vivaEn.join(' ')).toContain('intelligence and oral test: 50 marks');
  });
});

describe('jobAgeAt', () => {
  it('counts completed years and remaining months', () => {
    expect(jobAgeAt(new Date('2000-06-15T00:00:00'), new Date('2025-11-01T00:00:00'))).toEqual({
      years: 25,
      months: 4,
    });
    // Birthday not yet reached this year.
    expect(jobAgeAt(new Date('2000-12-15T00:00:00'), new Date('2025-11-01T00:00:00'))).toEqual({
      years: 24,
      months: 10,
    });
  });

  it('rejects invalid and future dates', () => {
    expect(jobAgeAt(new Date('invalid'), new Date('2025-11-01T00:00:00'))).toBeNull();
    expect(jobAgeAt(new Date('2030-01-01T00:00:00'), new Date('2025-11-01T00:00:00'))).toBeNull();
  });
});

describe('checkJobAge', () => {
  const rule = { minAge: 21, maxAge: 32, sourceBn: 'x', sourceEn: 'x' };
  const asOf = new Date('2025-11-01T00:00:00');

  it('eligible inside the window, too young below, too old above', () => {
    expect(checkJobAge(rule, new Date('2000-01-01T00:00:00'), asOf)?.verdict).toBe('eligible');
    expect(checkJobAge(rule, new Date('2010-01-01T00:00:00'), asOf)?.verdict).toBe('too-young');
    expect(checkJobAge(rule, new Date('1990-01-01T00:00:00'), asOf)?.verdict).toBe('too-old');
  });

  it('exactly at the min and max ages is eligible (completed years decide)', () => {
    expect(checkJobAge(rule, new Date('2004-11-01T00:00:00'), asOf)?.verdict).toBe('eligible');
    expect(checkJobAge(rule, new Date('1993-11-01T00:00:00'), asOf)?.verdict).toBe('eligible');
    // 32 years 11 months is still 32.
    expect(checkJobAge(rule, new Date('1992-12-01T00:00:00'), asOf)?.verdict).toBe('eligible');
    // 33 completed years is too old.
    expect(checkJobAge(rule, new Date('1992-10-31T00:00:00'), asOf)?.verdict).toBe('too-old');
  });

  it('returns null for an invalid birth date', () => {
    expect(checkJobAge(rule, new Date('invalid'), asOf)).toBeNull();
  });
});

describe('job hubs depth2 (24 Dec 2026): common-posts rules + army/navy examples', () => {
  it('ministries and grade-11-20 carry the 2019 common-posts splits, no topic syllabus invented', () => {
    for (const slug of ['ministries', 'grade-11-20']) {
      const p = jobUnitProfile(slug)!;
      const en = p.prep!.writtenEn.join(' ');
      expect(en).toContain('Bangla 20, English 20, Mathematics 15, GK 15');
      expect(en).toContain('Bangla 20, English 20, Mathematics 20, GK 10');
      expect(en).toContain('pass 50%');
      expect(p.prep!.writtenBn.join(' ')).toContain('কমন পদ');
    }
    expect(jobUnitProfile('ministries')!.prep!.writtenEn.join(' ')).toContain('no topic-wise syllabus');
  });

  it('defence adds Army Soldier and Navy Sailor stages/subjects with no invented marks', () => {
    const d = jobUnitProfile('defence')!;
    const preli = d.prep!.preliEn.join(' ');
    expect(preli).toContain('Army Soldier');
    expect(preli).toContain('Navy Sailor');
    expect(preli).toContain('no stage-wise marks');
    expect(preli).toContain('Air Force pattern is not verified yet');
    expect(d.circularSourceEn).toContain('25 Nov 2026');
    expect(d.prep!.writtenBn.join(' ')).toContain('নাবিক');
  });
});
