// Eduvelto — Nursing admission (BNMC) pattern tests (29 Nov 2026).
// Pins the verified 2025-26 circular figures so a future edit cannot
// silently swap in the OLD (pre-2025-26) pattern: BSc GPA 7.00 /
// Biology 3.00 / Science 30 / GK 20 / GPA SSCx4 + HSCx6 / -0.25.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  NURSING_COURSES,
  NURSING_EXAM,
  NURSING_SOURCES,
  nursingCourseBySlug,
  nursingMockPlan,
  nursingOfficialMarks,
} from '../nursingAdmission';

describe('nursingAdmission — verified BNMC 2025-26 pattern', () => {
  it('has two courses: BSc and Diploma', () => {
    expect(NURSING_COURSES.map((c) => c.slug)).toEqual(['bsc', 'diploma']);
    expect(nursingCourseBySlug('bsc')?.durationYears).toBe(4);
    expect(nursingCourseBySlug('diploma')?.durationYears).toBe(3);
    expect(nursingCourseBySlug('unknown')).toBeNull();
  });

  it('BSc marks sum to 100 with the 2025-26 split (Science 40, GK 15)', () => {
    const marks = nursingOfficialMarks(nursingCourseBySlug('bsc')!);
    expect(marks.reduce((n, m) => n + m.marks, 0)).toBe(100);
    expect(marks.find((m) => m.en === 'Bangla')?.marks).toBe(15);
    expect(marks.find((m) => m.en === 'English')?.marks).toBe(20);
    expect(marks.find((m) => m.en === 'Mathematics')?.marks).toBe(10);
    expect(marks.find((m) => m.en.startsWith('Science'))?.marks).toBe(40);
    expect(marks.find((m) => m.en === 'General Knowledge')?.marks).toBe(15);
  });

  it('Diploma marks sum to 100 with the 2025-26 split (Gen Science 30, GK 20)', () => {
    const marks = nursingOfficialMarks(nursingCourseBySlug('diploma')!);
    expect(marks.reduce((n, m) => n + m.marks, 0)).toBe(100);
    expect(marks.find((m) => m.en === 'Bangla')?.marks).toBe(20);
    expect(marks.find((m) => m.en === 'English')?.marks).toBe(20);
    expect(marks.find((m) => m.en === 'Mathematics')?.marks).toBe(10);
    expect(marks.find((m) => m.en === 'General Science')?.marks).toBe(30);
    expect(marks.find((m) => m.en === 'General Knowledge')?.marks).toBe(20);
  });

  it('exam is 100 MCQ in 75 minutes, pass 40, merit 150', () => {
    expect(NURSING_EXAM.questionCount).toBe(100);
    expect(NURSING_EXAM.totalMarks).toBe(100);
    expect(NURSING_EXAM.timeMinutes).toBe(75);
    expect(NURSING_EXAM.secondsPerQuestion).toBe(45);
    expect(NURSING_EXAM.passMark).toBe(40);
    expect(NURSING_EXAM.meritTotal).toBe(150);
    expect(NURSING_EXAM.meritSscMarks).toBe(25);
    expect(NURSING_EXAM.meritHscMarks).toBe(25);
  });

  it('negative marking is null — the circular states none (never -0.25)', () => {
    expect(NURSING_EXAM.negativeMarking).toBeNull();
  });

  it('BSc eligibility is the 2025-26 rule (Science, 6.50 total, Biology 2.50)', () => {
    const bsc = nursingCourseBySlug('bsc')!;
    expect(bsc.eligibilityEn.join(' ')).toContain('6.50');
    expect(bsc.eligibilityEn.join(' ')).toContain('2.50');
    expect(bsc.eligibilityEn.join(' ')).toContain('Science');
    expect(bsc.feeBdt).toBe(700);
    const dip = nursingCourseBySlug('diploma')!;
    expect(dip.eligibilityEn.join(' ')).toContain('6.00');
    expect(dip.feeBdt).toBe(500);
    expect(dip.femaleOnlyNoteBn).toContain('মিডওয়াইফারি');
  });

  it('sources point at the official BNMC / DGNM sites', () => {
    expect(NURSING_SOURCES.bnmc).toBe('https://www.bnmc.gov.bd/');
    expect(NURSING_SOURCES.dgnm).toBe('https://www.dgnm.gov.bd/');
    expect(NURSING_SOURCES.circularDate).toBe('2026-01-07');
    expect(NURSING_SOURCES.cycle).toBe('2025-26');
  });
});

describe('nursingAdmission — practice mock plan', () => {
  it('BSc mock serves 50 questions in official proportions', () => {
    const plan = nursingMockPlan('bsc')!;
    expect(plan.questionCount).toBe(50);
    expect(plan.sections.reduce((n, s) => n + s.count, 0)).toBe(50);
    expect(plan.timeMinutes).toBe(38);
    expect(plan.passMark).toBe(20);
    expect(plan.negativeMarking).toBe(0);
    const byChunk = new Map(plan.sections.map((s) => [s.chunkSlug, s.count]));
    expect(byChunk.get('admission-nursing-bangla')).toBe(8);
    expect(byChunk.get('admission-nursing-english')).toBe(10);
    expect(byChunk.get('admission-nursing-mathematics')).toBe(5);
    expect(byChunk.get('admission-nursing-biology')).toBe(7);
    expect(byChunk.get('admission-nursing-physics')).toBe(7);
    expect(byChunk.get('admission-nursing-chemistry')).toBe(6);
    expect(byChunk.get('admission-nursing-general-knowledge')).toBe(7);
  });

  it('Diploma mock serves 50 questions in official proportions', () => {
    const plan = nursingMockPlan('diploma')!;
    expect(plan.questionCount).toBe(50);
    expect(plan.sections.reduce((n, s) => n + s.count, 0)).toBe(50);
    expect(plan.timeMinutes).toBe(38);
    expect(plan.passMark).toBe(20);
    expect(plan.negativeMarking).toBe(0);
    const byChunk = new Map(plan.sections.map((s) => [s.chunkSlug, s.count]));
    expect(byChunk.get('admission-nursing-bangla')).toBe(10);
    expect(byChunk.get('admission-nursing-english')).toBe(10);
    expect(byChunk.get('admission-nursing-mathematics')).toBe(5);
    expect(byChunk.get('admission-nursing-general-science')).toBe(15);
    expect(byChunk.get('admission-nursing-general-knowledge')).toBe(10);
  });

  it('returns null for an unknown course', () => {
    expect(nursingMockPlan('unknown')).toBeNull();
  });

  it('every mock section chunkSlug exists in the generated manifest with enough questions (29 Nov 2026 — caught live: the plan used admission-nursing-math but the generated chunk is admission-nursing-mathematics, so the mock 404d and showed the load error)', () => {
    const manifest = JSON.parse(
      readFileSync(
        fileURLToPath(
          new URL('../../../public/practice-questions/manifest.json', import.meta.url),
        ),
        'utf8',
      ),
    ) as {
      groups: { slug: string; count: number }[];
    };
    const bySlug = new Map(manifest.groups.map((g) => [g.slug, g.count]));
    for (const courseSlug of ['bsc', 'diploma'] as const) {
      const plan = nursingMockPlan(courseSlug)!;
      for (const section of plan.sections) {
        expect(
          bySlug.has(section.chunkSlug),
          `${courseSlug}: chunk ${section.chunkSlug} must exist in the manifest`,
        ).toBe(true);
        expect(bySlug.get(section.chunkSlug)).toBeGreaterThanOrEqual(section.count);
      }
    }
  });
});
