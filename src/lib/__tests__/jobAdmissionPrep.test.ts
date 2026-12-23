// Eduvelto — Job & Admission Prep tests (owner order 28 Nov 2026,
// 10:23). Guards the honest scope: verified patterns only, no
// guessed negative marking, no full mock where verified questions
// do not cover the syllabus, and a Recent & Most Repeated
// collection that holds ONLY the 208 bundled verified questions —
// the 35 BCS English Batch-1 questions plus the 173 verified 46th
// BCS Preliminary PYQs, published to the bundle 28 Nov 2026.
// Nothing unverified is ever faked into the count.

import { describe, expect, it } from 'vitest';
import {
  ADMISSION_STRUCTURE,
  BANK_STATE,
  RECENT_REPEATED_COUNT,
  SYLLABUS_MOCK_EXAMS,
  admissionUnitByRoute,
  bnDigits,
  bundledVerifiedCount,
  SECTION_MOCK_POOL_SIZES,
  syllabusMockPlan,
} from '../jobAdmissionPrep';
import { PUBLIC_BCS_ENGLISH_QUESTIONS } from '../publicBcsEnglish';
import {
  PUBLIC_BCS_PYQ_QUESTIONS,
  PUBLIC_BCS_PYQ_SUBJECTS,
  publicBcsPyqCountBySubject,
} from '../publicBcsPyq';

describe('admission structure (28 Nov 2026)', () => {
  it('covers DU Ka/Kha/Ga, RU A/B/C, CU A/B/B1/B2/C/D/D1, JU A/B/C/C1/D/E/IBA-JU, Medical & Dental, Nursing (BNMC), BUET/RUET/CUET/KUET, GST A/B/C and Agriculture', () => {
    expect(ADMISSION_STRUCTURE.map((i) => i.slug)).toEqual([
      'du',
      'ru',
      'cu',
      'ju',
      'medical',
      'nursing',
      'engineering',
      'gst',
      'agriculture',
    ]);
    const du = ADMISSION_STRUCTURE[0];
    expect(du.units.map((u) => u.slug)).toEqual(['ka', 'kha', 'ga']);
    expect(ADMISSION_STRUCTURE[1].units.map((u) => u.slug)).toEqual(['a', 'b', 'c']);
    expect(ADMISSION_STRUCTURE[2].units.map((u) => u.slug)).toEqual(['a', 'b', 'b1', 'b2', 'c', 'd', 'd1']);
    expect(ADMISSION_STRUCTURE[3].units.map((u) => u.slug)).toEqual(['a', 'b', 'c', 'c1', 'd', 'e', 'iba-ju']);
    expect(ADMISSION_STRUCTURE[4].units.map((u) => u.slug)).toEqual(['mbbs', 'bds']);
    expect(ADMISSION_STRUCTURE[5].units.map((u) => u.slug)).toEqual(['bsc', 'diploma']);
    expect(ADMISSION_STRUCTURE[6].units.map((u) => u.slug)).toEqual(['buet', 'ruet', 'cuet', 'kuet']);
    expect(ADMISSION_STRUCTURE[7].units.map((u) => u.slug)).toEqual(['a', 'b', 'c']);
    expect(ADMISSION_STRUCTURE[8].units.map((u) => u.slug)).toEqual(['agriculture']);
  });

  it('every unit is subject-wise and its pattern is unverified — except Nursing (BNMC, verified 29 Nov 2026), DU Ka (verified 5 Dec 2026) and RUET/CUET/KUET (own 2025-26 circulars, verified 5 Dec 2026); no marks, no timing, no questions invented on the structure itself', () => {
    for (const inst of ADMISSION_STRUCTURE) {
      for (const unit of inst.units) {
        expect(unit.subjectsBn.length).toBeGreaterThan(0);
        expect(unit.subjectsEn.length).toBe(unit.subjectsBn.length);
        // Nursing (BNMC circular 7 Jan 2026), DU Ka (DU Science
        // Unit circular 2025-26) and RUET/CUET/KUET (each its own
        // 2025-26 circular) are the verified patterns; everything
        // else stays unverified until checked against its own circular.
        if (
          inst.slug === 'nursing' ||
          (inst.slug === 'du' && unit.slug === 'ka') ||
          (inst.slug === 'engineering' && ['ruet', 'cuet', 'kuet'].includes(unit.slug))
        ) {
          expect(unit.patternStatus).toBe('verified');
        } else {
          expect(unit.patternStatus).toBe('unverified');
        }
        expect(unit).not.toHaveProperty('marks');
        expect(unit).not.toHaveProperty('timeMinutes');
        expect(unit).not.toHaveProperty('questionCount');
      }
    }
    expect(admissionUnitByRoute('du', 'ka')?.unit.bn).toContain('ক ইউনিট');
    expect(admissionUnitByRoute('engineering', 'buet')?.unit.en).toContain('BUET');
    expect(admissionUnitByRoute('gst', 'b')?.unit.bn).toContain('B ইউনিট');
    expect(admissionUnitByRoute('nursing', 'bsc')?.unit.bn).toContain('বিএসসি');
    expect(admissionUnitByRoute('nursing', 'diploma')?.unit.bn).toContain('ডিপ্লোমা');
    expect(admissionUnitByRoute('ru', 'a')?.unit.en).toContain('Humanities');
    expect(admissionUnitByRoute('cu', 'd1')?.unit.en).toContain('Physical Education');
    expect(admissionUnitByRoute('ju', 'iba-ju')?.unit.en).toContain('IBA-JU');
    expect(admissionUnitByRoute('nope', 'ka')).toBeNull();
    expect(admissionUnitByRoute('du', 'nope')).toBeNull();
  });
});

describe('syllabus-based exam engine (28 Nov 2026)', () => {
  it('BCS follows the verified 50th pattern — 200 marks, 120 min, −0.50, full split', () => {
    const plan = syllabusMockPlan('bcs')!;
    expect(plan.totalMarks).toBe(200);
    expect(plan.questionCount).toBe(200);
    expect(plan.timeMinutes).toBe(120);
    expect(plan.negativeMarking).toBe(0.5);
    expect(plan.negativeMarkingVerified).toBe(true);
    expect(plan.subjects).toHaveLength(10);
    const byName = new Map(plan.subjects.map((s) => [s.nameEn, s]));
    expect(byName.get('Bangla Language & Literature')!.marks).toBe(30);
    expect(byName.get('English Language & Literature')!.marks).toBe(30);
    expect(byName.get('Mathematical Reasoning')!.marks).toBe(20);
    // The owner's shorthand (Bangla 35, English 35) is NEVER the pattern.
    expect(byName.get('Bangla Language & Literature')!.marks).not.toBe(35);
  });

  it('Bank and Primary follow their verified patterns and verified negative marking', () => {
    const bank = syllabusMockPlan('bank')!;
    expect(bank.questionCount).toBe(100);
    expect(bank.timeMinutes).toBe(60);
    expect(bank.negativeMarking).toBe(0.25);
    expect(bank.negativeMarkingVerified).toBe(true);
    const primary = syllabusMockPlan('primary-teacher')!;
    expect(primary.questionCount).toBe(90);
    expect(primary.timeMinutes).toBe(90);
    expect(primary.negativeMarking).toBe(0.25);
    expect(primary.negativeMarkingVerified).toBe(true);
    expect(primary.totalMarks).toBe(90);
  });

  it('NTRCA resolves to the last-verified 18th pattern — the 19th is unresolved, never guessed', () => {
    const plan = syllabusMockPlan('ntrca')!;
    expect(plan.applicableCycle).toBe('18th');
    expect(plan.questionCount).toBe(100);
    expect(plan.timeMinutes).toBe(60);
    expect(plan.negativeMarking).toBe(0.25);
  });

  it('unknown exams return null — never a guessed pattern', () => {
    expect(syllabusMockPlan('defence')).toBeNull();
    expect(syllabusMockPlan('ministries')).toBeNull();
    expect(syllabusMockPlan('grade-11-20')).toBeNull();
    expect(syllabusMockPlan('not-an-exam')).toBeNull();
    expect(SYLLABUS_MOCK_EXAMS).toEqual(['bcs', 'bank', 'primary-teacher', 'ntrca']);
  });

  it('no full mock is publishable on verified questions alone', () => {
    for (const slug of SYLLABUS_MOCK_EXAMS) {
      const plan = syllabusMockPlan(slug)!;
      expect(plan.fullMockPossible, slug).toBe(false);
    }
    // Bundled verified pool: 35 Batch-1 English + 173 46th BCS PYQs.
    expect(bundledVerifiedCount('bcs', 'English Language & Literature')).toBe(66);
    expect(bundledVerifiedCount('bcs', 'Bangla Language & Literature')).toBe(31);
    expect(bundledVerifiedCount('bcs', 'Bangladesh Affairs')).toBe(29);
    expect(bundledVerifiedCount('bcs', 'International Affairs')).toBe(19);
    expect(bundledVerifiedCount('bcs', 'Computer & ICT')).toBe(15);
    expect(bundledVerifiedCount('bcs', 'General Science')).toBe(14);
    expect(bundledVerifiedCount('bcs', 'Ethics, Values & Good Governance')).toBe(10);
    expect(bundledVerifiedCount('bcs', 'Geography, Environment & Disaster Management')).toBe(9);
    expect(bundledVerifiedCount('bcs', 'Mathematical Reasoning')).toBe(8);
    expect(bundledVerifiedCount('bcs', 'Mental Ability')).toBe(7);
    expect(bundledVerifiedCount('bank', 'Bangla')).toBe(0);
    expect(bundledVerifiedCount('primary-teacher', 'Bangla')).toBe(0);
    expect(bundledVerifiedCount('ntrca', 'Bangla')).toBe(0);
    const bcs = syllabusMockPlan('bcs')!;
    // Every BCS subject now has verified questions — but several are
    // still below their marks (e.g. International 19 < 25, Math
    // 8 < 20), so no full mock is publishable.
    expect(bcs.subjects.filter((s) => s.hasNoVerifiedQuestions)).toHaveLength(0);
    expect(bcs.subjects.find((s) => s.nameEn === 'English Language & Literature')!.verifiedAvailable).toBe(66);
    expect(bcs.subjects.find((s) => s.nameEn === 'International Affairs')!.verifiedAvailable).toBe(19);
  });

  it('runnable section mocks: 7 BCS subjects, each at the official 36 s/question pace, −0.50', () => {
    const bcs = syllabusMockPlan('bcs')!;
    // 50th BCS marks (verified pattern): Bangla 30, English 30,
    // Bangladesh Affairs 25, International 25, General Science 15,
    // ICT 15, Ethics 15. Geography (9), Math (8) and Mental
    // Ability (7) are below the 10-question floor, so no mock.
    expect(bcs.sectionMocks).toEqual([
      { subjectNameEn: 'Bangla Language & Literature', subjectNameBn: 'বাংলা ভাষা ও সাহিত্য', questionCount: 30, timeMinutes: 18, negativeMarking: 0.5, poolSize: 31, sectionMarks: 30 },
      { subjectNameEn: 'English Language & Literature', subjectNameBn: 'ইংরেজি ভাষা ও সাহিত্য', questionCount: 30, timeMinutes: 18, negativeMarking: 0.5, poolSize: 35, sectionMarks: 30 },
      { subjectNameEn: 'Bangladesh Affairs', subjectNameBn: 'বাংলাদেশ বিষয়াবলি', questionCount: 25, timeMinutes: 15, negativeMarking: 0.5, poolSize: 29, sectionMarks: 25 },
      { subjectNameEn: 'International Affairs', subjectNameBn: 'আন্তর্জাতিক বিষয়াবলি', questionCount: 15, timeMinutes: 9, negativeMarking: 0.5, poolSize: 19, sectionMarks: 25 },
      { subjectNameEn: 'General Science', subjectNameBn: 'সাধারণ বিজ্ঞান', questionCount: 10, timeMinutes: 6, negativeMarking: 0.5, poolSize: 14, sectionMarks: 15 },
      { subjectNameEn: 'Computer & ICT', subjectNameBn: 'কম্পিউটার ও তথ্যপ্রযুক্তি', questionCount: 15, timeMinutes: 9, negativeMarking: 0.5, poolSize: 15, sectionMarks: 15 },
      { subjectNameEn: 'Ethics, Values & Good Governance', subjectNameBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন', questionCount: 10, timeMinutes: 6, negativeMarking: 0.5, poolSize: 10, sectionMarks: 15 },
    ]);
    // sectionMock stays the first runnable mock (backward compat).
    expect(bcs.sectionMock).toEqual(bcs.sectionMocks[0]);
    // Bank, Primary and NTRCA: 0 verified questions, no mocks.
    for (const slug of ['bank', 'primary-teacher', 'ntrca']) {
      const plan = syllabusMockPlan(slug)!;
      expect(plan.sectionMocks, slug).toEqual([]);
      expect(plan.sectionMock, slug).toBeNull();
    }
  });

  it('static pool sizes match the canonical TS pool (Phase 3: arrays moved to lazy chunks)', () => {
    // The mock pools are now sizes, not arrays — they must still
    // agree with the canonical pool, or a mock would serve the
    // wrong number of questions.
    expect(SECTION_MOCK_POOL_SIZES).toEqual({
      'English Language & Literature': PUBLIC_BCS_ENGLISH_QUESTIONS.length,
      'Bangla Language & Literature': publicBcsPyqCountBySubject('bangla'),
      'Bangladesh Affairs': publicBcsPyqCountBySubject('bangladesh-affairs'),
      'International Affairs': publicBcsPyqCountBySubject('international-affairs'),
      'Computer & ICT': publicBcsPyqCountBySubject('ict'),
      'General Science': publicBcsPyqCountBySubject('general-science'),
      'Ethics, Values & Good Governance': publicBcsPyqCountBySubject('ethics'),
    });
    // And the bundled counts table agrees too (English is the
    // exception: 35 Batch-1 + 31 PYQ = 66, not the PYQ table's 31).
    for (const subject of PUBLIC_BCS_PYQ_SUBJECTS) {
      if (subject.subject === 'english') continue;
      expect(bundledVerifiedCount('bcs', subject.rulesSubjectNameEn)).toBe(subject.count);
    }
    expect(bundledVerifiedCount('bcs', 'English Language & Literature')).toBe(
      PUBLIC_BCS_ENGLISH_QUESTIONS.length + publicBcsPyqCountBySubject('english'),
    );
  });

  it('full-mock shortfall is the honest gap: BCS 33, others the whole paper', () => {
    // BCS: International 6 + Geography 1 + General Science 1 +
    // Mathematics 12 + Mental Ability 8 + Ethics 5 = 33.
    expect(syllabusMockPlan('bcs')!.fullMockShortfall).toBe(33);
    expect(syllabusMockPlan('bank')!.fullMockShortfall).toBe(100);
    expect(syllabusMockPlan('primary-teacher')!.fullMockShortfall).toBe(90);
    expect(syllabusMockPlan('ntrca')!.fullMockShortfall).toBe(100);
    const bcs = syllabusMockPlan('bcs')!;
    expect(bcs.subjects.find((s) => s.nameEn === 'Mathematical Reasoning')!.shortfall).toBe(12);
    expect(bcs.subjects.find((s) => s.nameEn === 'Bangla Language & Literature')!.shortfall).toBe(0);
  });
});

describe('bnDigits (28 Nov 2026)', () => {
  it('converts Western digits to Bengali digits, keeping the decimal point', () => {
    expect(bnDigits(0)).toBe('০');
    expect(bnDigits(35)).toBe('৩৫');
    expect(bnDigits(1208)).toBe('১২০৮');
    expect(bnDigits('0.50')).toBe('০.৫০');
    expect(bnDigits(200)).toBe('২০০');
  });
});

describe('Verified pool counts (28 Nov 2026; chunks 29 Nov 2026)', () => {
  it('the PYQ bundle file holds exactly the 173 verified questions, per subject', () => {
    expect(PUBLIC_BCS_PYQ_QUESTIONS).toHaveLength(173);
    expect(PUBLIC_BCS_PYQ_SUBJECTS).toHaveLength(10);
    const total = PUBLIC_BCS_PYQ_SUBJECTS.reduce((sum, s) => sum + s.count, 0);
    expect(total).toBe(173);
    for (const s of PUBLIC_BCS_PYQ_SUBJECTS) {
      // The table count must match the questions actually in the file.
      expect(publicBcsPyqCountBySubject(s.subject)).toBe(s.count);
    }
    const ids = new Set(PUBLIC_BCS_PYQ_QUESTIONS.map((q) => q.id));
    expect(ids.size).toBe(173);
    const qnos = PUBLIC_BCS_PYQ_QUESTIONS.map((q) => q.paperQno).sort((a, b) => a - b);
    expect(qnos[0]).toBe(2);
    expect(qnos[qnos.length - 1]).toBe(200);
    expect(new Set(qnos).size).toBe(173);
    for (const q of PUBLIC_BCS_PYQ_QUESTIONS) {
      expect(q.options).toHaveLength(4);
      expect(q.explanation.length).toBeGreaterThan(0);
      expect(q.options.map((o) => o.letter)).toEqual(['A', 'B', 'C', 'D']);
    }
  });

  it('bank state is the landed-bank recount (29 Nov 2026) — and the 173 PYQs ARE in the bundle count', () => {
    expect(BANK_STATE.jobVerified).toBe(1208);
    expect(BANK_STATE.jobFixed).toBe(130);
    expect(BANK_STATE.jobNeedsFix).toBe(1);
    // 5,005 + 1,534 Phase 4 mirror PYQ drafts (791 BCS + 769
    // Bank/NTRCA/Primary, minus 26 deleted in the 29 Nov audit
    // cleanup), all NEEDS-REVIEW, mirror-not-official.
    expect(BANK_STATE.jobNeedsReview).toBe(6539);
    expect(BANK_STATE.jobPyqMirrorDrafts).toBe(1534);
    expect(BANK_STATE.admissionVerified).toBe(0);
    expect(BANK_STATE.admissionPyq).toBe(0);
    expect(BANK_STATE.bcs46thPyqInBank).toBe(173);
    // The collection count is the bundle count: 35 Batch-1 + 173 PYQs.
    expect(RECENT_REPEATED_COUNT).toBe(35 + BANK_STATE.bcs46thPyqInBank);
  });
});
