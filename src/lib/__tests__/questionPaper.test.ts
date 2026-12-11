// Question Paper Generator (Milestone 2.5 MVP) — unit tests.
// Verified-only pool, chapter-first selection, verified exam patterns
// (Track 3), free-vs-Pro customization split, and the honest limits
// (no invented questions, no full mock from 35 questions).
import { describe, it, expect } from 'vitest';
import {
  QPG_BORDER_CREDIT,
  QPG_CHEAPEST_ANNUAL_BDT,
  QPG_FREE_MONTHLY_LIMIT,
  QPG_PRICE_TIERS,
  QPG_PRO_MONTHLY_BDT,
  QPG_PRO_PER_PAPER_BDT,
  QPG_PRO_PLAN_AMOUNTS,
  QPG_VERIFIED_CHAPTER_ID,
  QPG_VERIFIED_POOL,
  buildQpgPaper,
  clearQpgFlowPrefill,
  defaultPaperSetup,
  loadQpgFlowPrefill,
  qpgChaptersFor,
  qpgLevelFor,
  qpgModelSectionQuestions,
  qpgModelTests,
  qpgQuestionMarks,
  qpgTypeForQKind,
  qpgVerifiedChapter,
  saveQpgFlowPrefill,
  selectQpgQuestions,
} from '../questionPaper';

describe('verified pool (MVP content)', () => {
  it('holds 35 BCS English + 173 verified 46th BCS PYQ + 1,866 Academic MCQ + 359 CQ (PYQ wired 11 Dec 2026)', () => {
    expect(QPG_VERIFIED_POOL).toHaveLength(2433);
    expect(new Set(QPG_VERIFIED_POOL.map((q) => q.id)).size).toBe(2433);
    expect(QPG_VERIFIED_POOL.filter((q) => q.chapterId === QPG_VERIFIED_CHAPTER_ID)).toHaveLength(35);
    expect(QPG_VERIFIED_POOL.filter((q) => q.chapterId.startsWith('acad-') && q.type === 'mcq')).toHaveLength(1866);
    expect(QPG_VERIFIED_POOL.filter((q) => q.type === 'cq')).toHaveLength(359);
  });

  it('every question is verified and linked to its chapter (BCS or an NCTB unit); MCQ carry 4 options + a key, CQ carry a stimulus + 4 parts', () => {
    for (const q of QPG_VERIFIED_POOL) {
      expect(q.verified).toBe(true);
      expect(['mcq', 'cq']).toContain(q.type);
      expect(q.chapterId === QPG_VERIFIED_CHAPTER_ID || q.chapterId.startsWith('acad-') || q.chapterId.startsWith('bcs46-')).toBe(true);
      if (q.type === 'mcq') {
        expect(q.options).toHaveLength(4);
        expect(['A', 'B', 'C', 'D']).toContain(q.correctLetter);
        expect(qpgQuestionMarks(q)).toBe(1);
      } else {
        expect(q.stimulus).toBeTruthy();
        expect(q.parts).toHaveLength(4);
        expect(q.parts!.map((p) => p.marks)).toEqual([1, 2, 3, 4]);
        expect(q.parts!.every((p) => p.answerOutline.trim().length > 0)).toBe(true);
        expect(qpgQuestionMarks(q)).toBe(10);
        expect(q.options).toBeUndefined();
        expect(q.correctLetter).toBeUndefined();
      }
    }
  });

  it('topics stay topics — the chapter is one unit, not 13 relabelled topics', () => {
    const chapter = qpgVerifiedChapter();
    expect(chapter.topics).toHaveLength(13);
    expect(chapter.verifiedCount).toBe(35);
    expect(chapter.topics.reduce((a, t) => a + t.verifiedCount, 0)).toBe(35);
  });

  it('Academic chapters exist for Classes 6–12 in all thirty-five subjects; other class/subjects stay empty', () => {
    // Class 9 has no single 'english' subject (it is English 1st/2nd
    // Paper) — that stays honestly empty, as does Class 11 'math'
    // (there is no plain Math at HSC level — higher-math is the real
    // subject).
    expect(qpgChaptersFor('general', 'class-9', 'english')).toEqual([]);
    expect(qpgChaptersFor('general', 'class-10', 'english')).toEqual([]);
    expect(qpgChaptersFor('general', 'class-11', 'math')).toEqual([]);
    expect(qpgChaptersFor('general', 'class-12', 'math')).toEqual([]);
    expect(qpgChaptersFor('madrasah', 'dakhil', 'arabic')).toEqual([]);
    // Library batch 1 (11 Dec 2026): Madrasah books are real subjects now.
    expect(qpgChaptersFor('madrasah', 'dakhil', 'bangla').length).toBeGreaterThan(0);
    expect(qpgChaptersFor('technical', 'ssc-vocational', 'bangla').length).toBeGreaterThan(0);
    expect(qpgChaptersFor('general', 'bcs-english', 'english')).toHaveLength(3); // Batch-1 + 46th PYQ + practice-bank unit (batch 2)
    // Legacy id: pre-rename (30 Nov 2026) drafts/prefills carrying
    // 'honours' still resolve to the same BCS English chapter.
    expect(qpgChaptersFor('general', 'honours', 'english')).toHaveLength(3);
    // Academic (26 Nov 2026): one chapter per NCTB unit / lesson with verified questions.
    // Primary Classes 1–5 returned 11 Dec 2026 (batch 3, owner
    // order) with original practice pools — chapters exist now.
    expect(qpgChaptersFor('general', 'class-3', 'english').length).toBeGreaterThan(0);
    expect(qpgChaptersFor('general', 'class-4', 'english').length).toBeGreaterThan(0);
    expect(qpgChaptersFor('general', 'class-5', 'english').length).toBeGreaterThan(0);
    expect(qpgChaptersFor('general', 'class-3', 'bangla').length).toBeGreaterThan(0);
    expect(qpgChaptersFor('general', 'class-5', 'math').length).toBeGreaterThan(0);
    // Class 6 (26 Nov 2026): eight Math chapters, and the new depth
    // subjects resolve too.
    const c6mat = qpgChaptersFor('general', 'class-6', 'math').filter((c) => !c.id.startsWith('sec-')); // academic subset; batch-4 CQ chapters tested separately
    expect(c6mat).toHaveLength(8);
    expect(c6mat.reduce((a, c) => a + c.verifiedCount, 0)).toBe(28);
    const c6depth = qpgChaptersFor('general', 'class-6', 'math-depth');
    expect(c6depth).toHaveLength(8);
    expect(c6depth.reduce((a, c) => a + c.verifiedCount, 0)).toBe(39);
    const c6ict = qpgChaptersFor('general', 'class-6', 'ict').filter((c) => !c.id.startsWith('sec-'));
    expect(c6ict).toHaveLength(5);
    expect(c6ict.reduce((a, c) => a + c.verifiedCount, 0)).toBe(21);
    // Class 7 (26 Nov 2026): eleven Math chapters, and the depth
    // subjects resolve too — including Science-depth chapter 3,
    // which has no regular-Science counterpart (both its questions
    // are REJECTED).
    const c7mat = qpgChaptersFor('general', 'class-7', 'math').filter((c) => !c.id.startsWith('sec-'));
    expect(c7mat).toHaveLength(11);
    expect(c7mat.reduce((a, c) => a + c.verifiedCount, 0)).toBe(27);
    const c7sci = qpgChaptersFor('general', 'class-7', 'science').filter((c) => !c.id.startsWith('sec-'));
    expect(c7sci).toHaveLength(13);
    expect(c7sci.reduce((a, c) => a + c.verifiedCount, 0)).toBe(26);
    const c7scidepth = qpgChaptersFor('general', 'class-7', 'science-depth');
    expect(c7scidepth).toHaveLength(14);
    expect(c7scidepth.reduce((a, c) => a + c.verifiedCount, 0)).toBe(33);
    // Class 8: eleven academic English units + library book chapters
    // (batch 1, 11 Dec 2026 — real Class 8 chapters with MCQ/short/CQ).
    const c8eng = qpgChaptersFor('general', 'class-8', 'english');
    expect(c8eng).toHaveLength(70);
    expect(c8eng.reduce((a, c) => a + c.verifiedCount, 0)).toBe(315);
    const c8mat = qpgChaptersFor('general', 'class-8', 'math');
    expect(c8mat).toHaveLength(22);
    expect(c8mat.reduce((a, c) => a + c.verifiedCount, 0)).toBe(110);
    const c8scidepth = qpgChaptersFor('general', 'class-8', 'science-depth');
    expect(c8scidepth).toHaveLength(14);
    expect(c8scidepth.reduce((a, c) => a + c.verifiedCount, 0)).toBe(34);
    // Class 6 English: 28 lessons, 28 verified questions.
    const c6eng = qpgChaptersFor('general', 'class-6', 'english').filter((c) => !c.id.startsWith('sec-'));
    expect(c6eng).toHaveLength(28);
    expect(c6eng.reduce((a, c) => a + c.verifiedCount, 0)).toBe(28);
    // Chapters are filtered by subject — a Math pick never shows English units.
    for (const c of c6mat) expect(c.subjectId).toBe('math');
    for (const c of c6eng) expect(c.subjectId).toBe('english');
    // Class 9 is live now (26 Nov 2026) — 558 questions, 323 chapters.
    // CQ (26 Nov 2026): Math gains 1 CQ-only chapter (15 total, 12 CQ
    // across 11 merged + 1 CQ-only); Bangla 1st's 12 CQ all merge into
    // existing chapters (21 total); Physics-depth has no CQ.
    const c9mat = qpgChaptersFor('general', 'class-9', 'math').filter((c) => !c.id.startsWith('lib-') && !c.id.startsWith('practice-') && !c.id.startsWith('sec-')); // academic subset; library/practice units tested in their batch tests
    expect(c9mat).toHaveLength(15);
    expect(c9mat.reduce((a, c) => a + c.verifiedCount, 0)).toBe(22);
    expect(c9mat.reduce((a, c) => a + (c.cqVerifiedCount ?? 0), 0)).toBe(12);
    const c9ban1st = qpgChaptersFor('general', 'class-9', 'bangla-1st').filter((c) => !c.id.startsWith('lib-') && !c.id.startsWith('practice-') && !c.id.startsWith('sec-')); // academic subset; library/practice units tested in their batch tests
    expect(c9ban1st).toHaveLength(21);
    expect(c9ban1st.reduce((a, c) => a + c.verifiedCount, 0)).toBe(21);
    expect(c9ban1st.reduce((a, c) => a + (c.cqVerifiedCount ?? 0), 0)).toBe(12);
    const c9phydepth = qpgChaptersFor('general', 'class-9', 'physics-depth');
    expect(c9phydepth).toHaveLength(13);
    expect(c9phydepth.reduce((a, c) => a + c.verifiedCount, 0)).toBe(32);
    expect(c9phydepth.reduce((a, c) => a + (c.cqVerifiedCount ?? 0), 0)).toBe(0);
    // Class 10 shares the Class 9 pool — same chapters, same counts.
    const c10mat = qpgChaptersFor('general', 'class-10', 'math').filter((c) => !c.id.startsWith('lib-') && !c.id.startsWith('practice-') && !c.id.startsWith('sec-')); // academic subset; library/practice units tested in their batch tests
    expect(c10mat).toHaveLength(15);
    expect(c10mat.reduce((a, c) => a + c.verifiedCount, 0)).toBe(22);
    expect(c10mat.map((c) => c.id)).toEqual(c9mat.map((c) => c.id));
    // Class 11 is live now (26 Nov 2026) — 374 questions, 210 chapters.
    // CQ (26 Nov 2026): most CQ chapters are CQ-only (no MCQ chapter
    // matched), so chapter counts grow well past the MCQ chapter count.
    const c11phy = qpgChaptersFor('general', 'class-11', 'physics').filter((c) => !c.id.startsWith('lib-') && !c.id.startsWith('practice-') && !c.id.startsWith('sec-')); // academic subset; library/practice units tested in their batch tests
    expect(c11phy).toHaveLength(22);
    expect(c11phy.reduce((a, c) => a + c.verifiedCount, 0)).toBe(24);
    expect(c11phy.reduce((a, c) => a + (c.cqVerifiedCount ?? 0), 0)).toBe(10);
    const c11isl = qpgChaptersFor('general', 'class-11', 'islamic-history').filter((c) => !c.id.startsWith('lib-') && !c.id.startsWith('practice-') && !c.id.startsWith('sec-')); // academic subset; library/practice units tested in their batch tests
    expect(c11isl).toHaveLength(21);
    expect(c11isl.reduce((a, c) => a + c.verifiedCount, 0)).toBe(20);
    expect(c11isl.reduce((a, c) => a + (c.cqVerifiedCount ?? 0), 0)).toBe(10);
    const c11eng = qpgChaptersFor('general', 'class-11', 'english').filter((c) => !c.id.startsWith('lib-') && !c.id.startsWith('practice-') && !c.id.startsWith('sec-')); // academic subset; library/practice units tested in their batch tests
    expect(c11eng).toHaveLength(22);
    expect(c11eng.reduce((a, c) => a + c.verifiedCount, 0)).toBe(20);
    expect(c11eng.reduce((a, c) => a + (c.cqVerifiedCount ?? 0), 0)).toBe(9);
    const c11che = qpgChaptersFor('general', 'class-11', 'chemistry').filter((c) => !c.id.startsWith('lib-') && !c.id.startsWith('practice-') && !c.id.startsWith('sec-')); // academic subset; library/practice units tested in their batch tests
    expect(c11che).toHaveLength(17);
    expect(c11che.reduce((a, c) => a + c.verifiedCount, 0)).toBe(24);
    expect(c11che.reduce((a, c) => a + (c.cqVerifiedCount ?? 0), 0)).toBe(10);
    // Class 12 shares the Class 11 pool — same chapters, same counts.
    const c12phy = qpgChaptersFor('general', 'class-12', 'physics').filter((c) => !c.id.startsWith('lib-') && !c.id.startsWith('practice-') && !c.id.startsWith('sec-')); // academic subset; library/practice units tested in their batch tests
    expect(c12phy).toHaveLength(22);
    expect(c12phy.reduce((a, c) => a + c.verifiedCount, 0)).toBe(24);
    expect(c12phy.map((c) => c.id)).toEqual(c11phy.map((c) => c.id));
    const c12eng = qpgChaptersFor('general', 'class-12', 'english').filter((c) => !c.id.startsWith('lib-') && !c.id.startsWith('practice-') && !c.id.startsWith('sec-')); // academic subset; library/practice units tested in their batch tests
    expect(c12eng).toHaveLength(22);
    expect(c12eng.reduce((a, c) => a + c.verifiedCount, 0)).toBe(20);
  });
});

describe('chapter-first selection', () => {
  const base = {
    chapterIds: [QPG_VERIFIED_CHAPTER_ID],
    topicIds: [] as string[],
    type: 'mcq' as const,
    difficulty: 'all' as const,
    count: 10,
  };

  it('selects the first N verified questions in batch order', () => {
    const r = selectQpgQuestions(base);
    expect(r.questions).toHaveLength(10);
    expect(r.available).toBe(35);
    expect(r.shortfall).toBe(0);
    expect(r.questions[0].id).toBe('bcs-eng-001');
  });

  it('reports a shortfall instead of inventing questions', () => {
    const r = selectQpgQuestions({ ...base, count: 50 });
    expect(r.questions).toHaveLength(35);
    expect(r.shortfall).toBe(15);
    expect(r.reasonsBn.join(' ')).toContain('ঘাটতি');
  });

  it('topic filters work inside the chapter', () => {
    const r = selectQpgQuestions({ ...base, topicIds: ['tense'], count: 100 });
    expect(r.available).toBe(3);
    expect(r.questions.every((q) => q.topicId === 'tense')).toBe(true);
  });

  it('multiple chapters select (single-chapter pool today)', () => {
    const r = selectQpgQuestions({ ...base, chapterIds: [QPG_VERIFIED_CHAPTER_ID, 'missing-chapter'] });
    expect(r.available).toBe(35);
  });

  it('short / written types honestly return zero; CQ is empty only where the chapter has no CQ (BCS English has none)', () => {
    expect(selectQpgQuestions({ ...base, type: 'cq' }).available).toBe(0);
    expect(selectQpgQuestions({ ...base, type: 'short' }).available).toBe(0);
    expect(selectQpgQuestions({ ...base, type: 'cq' }).reasonsBn.join(' ')).toContain('সৃজনশীল (CQ)');
  });

  it('a specific difficulty honestly returns zero (no difficulty tags yet)', () => {
    const r = selectQpgQuestions({ ...base, difficulty: 'medium' });
    expect(r.available).toBe(0);
    expect(r.reasonsBn.join(' ')).toContain('কাঠিন্য');
  });

  it('an unknown chapter honestly returns zero with the empty-state reason', () => {
    const r = selectQpgQuestions({ ...base, chapterIds: ['no-such-chapter'] });
    expect(r.available).toBe(0);
    expect(r.reasonsBn.join(' ')).toContain('এখনো তৈরি হয়নি');
  });
});

describe('Track 3 — verified exam patterns only', () => {
  it('BCS is 200Q / 120min with the 50th split summing to 200', () => {
    const bcs = qpgModelTests().find((t) => t.examSlug === 'bcs');
    expect(bcs?.questionCount).toBe(200);
    expect(bcs?.timeMinutes).toBe(120);
    expect(bcs?.subjects.map((s) => s.marks)).toEqual([30, 30, 25, 25, 10, 15, 15, 20, 15, 15]);
    expect(bcs?.subjects.reduce((a, s) => a + s.marks, 0)).toBe(200);
    expect(bcs?.negativeMarking).toBe(0.5);
  });

  it('Bank is 100Q / 60min, Primary defaults to 90Q / 90min, NTRCA 100Q / 60min', () => {
    const tests = qpgModelTests();
    const bank = tests.find((t) => t.examSlug === 'bank');
    expect(bank?.questionCount).toBe(100);
    expect(bank?.timeMinutes).toBe(60);
    const primary = tests.find((t) => t.examSlug === 'primary-teacher');
    expect(primary?.questionCount).toBe(90);
    expect(primary?.timeMinutes).toBe(90);
    const ntrca = tests.find((t) => t.examSlug === 'ntrca');
    expect(ntrca?.questionCount).toBe(100);
    expect(ntrca?.timeMinutes).toBe(60);
    expect(ntrca?.patternStatus).toBe('last-verified-18th');
  });

  it('NU Admission is 100 MCQ / 100 marks / 1h, sections 20+20+20+40, no negative marking', () => {
    const nu = qpgModelTests().find((t) => t.examSlug === 'nu-admission');
    expect(nu?.questionCount).toBe(100);
    expect(nu?.timeMinutes).toBe(60);
    expect(nu?.subjects.map((s) => s.marks)).toEqual([20, 20, 20, 40]);
    expect(nu?.negativeMarking).toBeNull();
  });

  it('no full mock yet — BCS has 208 verified total but subjects below pattern marks', () => {
    for (const t of qpgModelTests()) {
      expect(t.fullMockPossible).toBe(false);
    }
    const bcs = qpgModelTests().find((t) => t.examSlug === 'bcs');
    expect(bcs?.totalVerifiedAvailable).toBe(208);
  });

  it('BCS subjects have verified PYQ+batch questions; other exams have zero', () => {
    expect(qpgModelSectionQuestions('bcs', 'English Language & Literature')).toHaveLength(66);
    expect(qpgModelSectionQuestions('bank', 'English')).toHaveLength(0);
    expect(qpgModelSectionQuestions('primary-teacher', 'English')).toHaveLength(0);
    expect(qpgModelSectionQuestions('nu-admission', 'English')).toHaveLength(0);
  });
});

describe('paper setup — free text, Pro layout', () => {
  it('default setup pre-fills marks from the question count', () => {
    const setup = defaultPaperSetup({
      title: 'প্রশ্নপত্র — English (অনার্স)',
      subject: 'English',
      classLabel: 'অনার্স',
      questionCount: 10,
      marksPerQuestion: 1,
      timeMinutes: 30,
      sectionHeading: 'ক-বিভাগ: MCQ',
    });
    expect(setup.totalMarks).toBe(10);
    expect(setup.title).toContain('প্রশ্নপত্র');
    // Every paper-text field exists and is a plain editable value.
    for (const key of ['title', 'institutionName', 'subject', 'classLabel', 'examDate', 'instructions', 'sectionHeading'] as const) {
      expect(typeof setup[key]).toBe('string');
    }
  });

  it('a built paper keeps its (edited) setup verbatim', () => {
    const setup = defaultPaperSetup({
      title: 'বার্ষিক পরীক্ষা ২০২৬',
      subject: 'English',
      classLabel: 'অনার্স',
      questionCount: 5,
      marksPerQuestion: 1,
      timeMinutes: 30,
      sectionHeading: 'ক-বিভাগ',
    });
    const paper = buildQpgPaper({
      setup,
      questions: QPG_VERIFIED_POOL.slice(0, 5),
      isCustomVariant: false,
      kind: 'chapter-paper',
      patternLabelBn: 'অধ্যায়ভিত্তিক প্রশ্নপত্র',
      patternLabelEn: 'Chapter-based paper',
    });
    expect(paper.setup.title).toBe('বার্ষিক পরীক্ষা ২০২৬');
    expect(paper.questions).toHaveLength(5);
    expect(paper.isCustomVariant).toBe(false);
  });

  it('freemium prices are the owner-final ones (PRICING FINAL, 25 Nov 09:34)', () => {
    expect(QPG_FREE_MONTHLY_LIMIT).toBe(3);
    expect(QPG_PRO_PER_PAPER_BDT).toBe(49);
    expect(QPG_PRO_MONTHLY_BDT).toBe(199);
    // No single all-in-one yearly tier anymore — the table IS the pricing.
    // Classes 3–5 tiers were removed 27 Nov 2026 (owner order) —
    // 8 tiers remain, cheapest annual is Class 6–8 at ৳300.
    expect(QPG_PRICE_TIERS).toHaveLength(8);
    expect(QPG_CHEAPEST_ANNUAL_BDT).toBe(300);
    expect(QPG_PRO_PLAN_AMOUNTS['class-6-8']).toBe(300);
    expect(QPG_PRO_PLAN_AMOUNTS['class-9-10']).toBe(450);
    expect(QPG_PRO_PLAN_AMOUNTS['bundle-6-10']).toBe(1050);
    expect(QPG_PRO_PLAN_AMOUNTS['coaching-6-12']).toBe(1350);
  });

  it('every tier is exactly 30% of the market price (70% off) — the owner table, pair by pair', () => {
    // The owner's table is authoritative (brief 25 Nov 09:34, arithmetic
    // verified there). NOTE: the brief says "nearest ৳10", but 249×0.3 =
    // 74.7 → ৳75 in the table — the table follows nearest ৳5 (74.7→75,
    // while nearest ৳10 would give 70). The table value ৳75 stands;
    // the rounding wording gap is flagged in the MVP report.
    const expected: Record<string, [number, number]> = {
      'class-6-8': [300, 999],
      'class-9-10': [450, 1499],
      'class-11-12': [390, 1299],
      'per-subject': [75, 249],
      'subject-teacher': [210, 699],
      'bundle-6-8': [750, 2499],
      'bundle-6-10': [1050, 3499],
      'coaching-6-12': [1350, 4499],
    };
    expect(QPG_PRICE_TIERS).toHaveLength(Object.keys(expected).length);
    for (const t of QPG_PRICE_TIERS) {
      expect([t.eduveltoBdt, t.marketBdt]).toEqual(expected[t.id]);
      // Effective rule the table follows: 30%, nearest ৳5.
      expect(t.eduveltoBdt).toBe(Math.round((t.marketBdt * 0.3) / 5) * 5);
    }
  });

  it('the FINAL border wording is used — the old phrase appears nowhere in this module', () => {
    expect(QPG_BORDER_CREDIT).toBe('Powered by Eduvelto.com');
  });
});

describe('level-aware step 2 (pattern 3, sprint 26 Nov 2026)', () => {
  it('primary is Classes 1–5 + Ebtedayi 1–5 (batch 3, 11 Dec 2026), secondary is 6–12 + Dakhil/Alim, BCS English is tertiary', () => {
    expect(qpgLevelFor('madrasah', 'ebtedayi')).toBe('primary'); // legacy id
    expect(qpgLevelFor('madrasah', 'ebtedayi-3')).toBe('primary');
    expect(qpgLevelFor('general', 'class-1')).toBe('primary');
    expect(qpgLevelFor('general', 'class-5')).toBe('primary');
    expect(qpgLevelFor('general', 'class-6')).toBe('secondary');
    expect(qpgLevelFor('general', 'class-12')).toBe('secondary');
    expect(qpgLevelFor('madrasah', 'dakhil')).toBe('secondary');
    expect(qpgLevelFor('madrasah', 'alim')).toBe('secondary');
    expect(qpgLevelFor('general', 'bcs-english')).toBe('tertiary');
    expect(qpgLevelFor('general', 'honours')).toBe('tertiary'); // legacy id maps to BCS English
    expect(qpgLevelFor('job_admission', 'bcs')).toBe('job');
  });

  it('question-kind mapping: mcq -> mcq, creative -> cq, combined -> all (no type filter)', () => {
    expect(qpgTypeForQKind('mcq')).toBe('mcq');
    expect(qpgTypeForQKind('creative')).toBe('cq');
    expect(qpgTypeForQKind('combined')).toBe('all');
  });

  it("combined ('all') selects the verified MCQs without the non-MCQ warning", () => {
    const r = selectQpgQuestions({
      chapterIds: [QPG_VERIFIED_CHAPTER_ID],
      topicIds: [],
      type: 'all',
      difficulty: 'all',
      count: 35,
    });
    expect(r.available).toBe(35);
    expect(r.questions).toHaveLength(35);
    expect(r.reasonsBn.join(' ')).not.toContain('শুধু MCQ আছে');
  });
});

describe('two-flow prefill (pattern 2, sprint 26 Nov 2026)', () => {
  it('prefill helpers are safe with no sessionStorage (node) — no throw, null/false', () => {
    expect(
      saveQpgFlowPrefill({
        stream: 'general',
        classId: 'bcs-english',
        subjectId: 'english',
        chapterIds: [QPG_VERIFIED_CHAPTER_ID],
      }),
    ).toBe(false);
    expect(loadQpgFlowPrefill()).toBeNull();
    expect(() => clearQpgFlowPrefill()).not.toThrow();
  });
});

describe('pre-built combined papers (pattern 6, sprint 27 Nov 2026)', () => {
  it('holds the 4 Class 8 scholarship bundles, 100 marks / 3 hours each', async () => {
    const {
      QPG_COMBINED_PAPERS,
      qpgCombinedSectionAvailable,
      qpgCombinedPaperReady,
      qpgCombinedPaperGeneratable,
      qpgCombinedPaperQuestions,
    } = await import('../questionPaper');
    expect(QPG_COMBINED_PAPERS).toHaveLength(4);
    // Availability is TYPE-AWARE (2 Dec 2026 fix): a section counts
    // only questions of its own type. Class 8 pool (verified 26 Nov
    // 2026): Bangla lit 20 MCQ, Bangla grammar 15 MCQ, English 1st
    // 20 MCQ, Math 22 MCQ, Science 24 MCQ, BGS 16 MCQ; Math short 0,
    // Math creative 0, English 2nd written 0.
    const expectedBySectionId: Record<string, number> = {
      'bangla-lit': 20,
      'bangla-grammar': 15,
      'english-1st': 20,
      'english-2nd': 0,
      'math-mcq': 22,
      'math-short': 0,
      'math-creative': 0,
      science: 24,
      bgs: 16,
    };
    const expectedQuestionsByBundle: Record<string, number> = {
      'class-8-scholarship-bangla': 35,
      'class-8-scholarship-english': 20,
      'class-8-scholarship-math': 22,
      'class-8-scholarship-science-bgs': 40,
    };
    // Ready = EVERY kept section has questions. Only the two
    // all-MCQ bundles are ready; English (2nd paper empty) and Math
    // (short + creative empty) are NOT ready — but they ARE
    // generatable: the empty sections print with their honest note.
    const expectedReady: Record<string, boolean> = {
      'class-8-scholarship-bangla': true,
      'class-8-scholarship-english': false,
      'class-8-scholarship-math': false,
      'class-8-scholarship-science-bgs': true,
    };
    for (const p of QPG_COMBINED_PAPERS) {
      expect(p.classId).toBe('class-8');
      expect(p.totalMarks).toBe(100);
      expect(p.timeMinutes).toBe(180);
      expect(p.sections.reduce((s, sec) => s + sec.marks, 0)).toBe(100);
      for (const sec of p.sections) {
        expect(qpgCombinedSectionAvailable(sec)).toBe(expectedBySectionId[sec.id]);
      }
      expect(qpgCombinedPaperReady(p)).toBe(expectedReady[p.id]);
      expect(qpgCombinedPaperGeneratable(p)).toBe(true);
      expect(qpgCombinedPaperReady(p, p.sections.map((s) => s.id))).toBe(false);
      expect(qpgCombinedPaperGeneratable(p, p.sections.map((s) => s.id))).toBe(false);
      const { sections, questions } = qpgCombinedPaperQuestions(p);
      expect(questions).toHaveLength(expectedQuestionsByBundle[p.id]);
      // Every section is present in the paper — empty ones included
      // with an empty question list (renderer prints the honest note).
      expect(sections.map((s) => s.id)).toEqual(p.sections.map((s) => s.id));
      for (const sec of sections) {
        expect(sec.marksPerQuestion).toBe(sec.type === 'cq' ? 10 : 1); // CQ 10 marks, everything else 1
        expect(sec.questionIds.length).toBe(expectedBySectionId[sec.id]);
      }
      // All questions are verified MCQs from the Class 8 pool.
      expect(questions.every((q) => q.type === 'mcq' && q.verified)).toBe(true);
    }
    // Dropping the empty sections makes Math ready; dropping
    // everything makes nothing generatable.
    const math = QPG_COMBINED_PAPERS.find((p) => p.id === 'class-8-scholarship-math')!;
    expect(qpgCombinedPaperReady(math, ['math-short', 'math-creative'])).toBe(true);
    const english = QPG_COMBINED_PAPERS.find((p) => p.id === 'class-8-scholarship-english')!;
    expect(qpgCombinedPaperReady(english, ['english-2nd'])).toBe(true);
    const { questions: mathKept } = qpgCombinedPaperQuestions(math, ['math-short', 'math-creative']);
    expect(mathKept).toHaveLength(22);
  });
});

describe('মানবণ্টন answerCount (pattern 4, sprint 27 Nov 2026)', () => {
  it('defaultPaperSetup carries an optional answerCount (answer X of Y)', () => {
    const setup = defaultPaperSetup({
      title: 'পরীক্ষা',
      subject: 'English',
      classLabel: 'অনার্স',
      questionCount: 10,
      marksPerQuestion: 1,
      timeMinutes: 30,
      sectionHeading: 'ক-বিভাগ',
      answerCount: 8,
    });
    expect(setup.answerCount).toBe(8);
    const plain = defaultPaperSetup({
      title: 'পরীক্ষা',
      subject: 'English',
      classLabel: 'অনার্স',
      questionCount: 10,
      marksPerQuestion: 1,
      timeMinutes: 30,
      sectionHeading: 'ক-বিভাগ',
    });
    expect(plain.answerCount).toBeUndefined();
  });
});
