// Eduvelto — Step 15 admin circular logic unit tests.
//
// Pure-logic coverage: dedupe keys, sensitive-field diffs, the
// no-self-approval guard, form validation, and the evidence-based
// verification checklist. Firestore-touching functions are covered
// by the emulator rules suite (rules-step15-admin.test.ts), not here.

import { describe, expect, it } from 'vitest';
import { serverTimestamp } from 'firebase/firestore';
import {
  canApproveCircular,
  circularDedupeKey,
  diffSensitiveCircularFields,
  findDuplicateCirculars,
  formToStored,
  validateCircularForm,
  type CircularFormData,
} from '../jobAdminCirculars';
import {
  emptyVerificationChecklist,
  firstBlockingChecklistItem,
  isVerificationChecklistComplete,
  validateCircular,
  type JobCircular,
  type VerificationChecklist,
} from '../jobCirculars';

function dhaka(y: number, m: number, d: number, h = 12, min = 0): number {
  return Date.UTC(y, m - 1, d, h - 6, min, 0);
}

function makeCircular(overrides: Partial<JobCircular> = {}): JobCircular {
  return {
    docId: 'c1',
    examSlug: 'bcs',
    postTitleBn: 'বিসিএস পরীক্ষা',
    postTitleEn: 'BCS Examination',
    circularNumber: '47',
    publishedDateMillis: dhaka(2026, 11, 1),
    applicationStartDateMillis: dhaka(2026, 12, 1),
    applicationDeadlineMillis: dhaka(2026, 12, 15, 23, 59),
    deadlinePrecision: 'datetime',
    totalPosts: 100,
    eligibilitySummaryBn: 'স্নাতক',
    eligibilitySummaryEn: 'Bachelor degree',
    officialUrl: 'https://bpsc.gov.bd/notice/47',
    applyUrl: 'https://bpsc.teletalk.com.bd/apply',
    copyStatus: 'link-only',
    copyTextExcerpt: null,
    examDateMillis: null,
    reviewStatus: 'in-review',
    authorId: 'editor-1',
    verifiedBy: null,
    verifiedAtMillis: null,
    updatedAtMillis: dhaka(2026, 11, 20),
    createdAtMillis: dhaka(2026, 11, 1),
    verificationChecklist: null,
    reviewNote: null,
    lastEditedBy: 'editor-1',
    ...overrides,
  };
}

function makeForm(overrides: Partial<CircularFormData> = {}): CircularFormData {
  return {
    examSlug: 'bcs',
    postTitleBn: 'বিসিএস পরীক্ষা',
    postTitleEn: 'BCS Examination',
    circularNumber: '47',
    publishedDateMillis: dhaka(2026, 11, 1),
    applicationStartDateMillis: dhaka(2026, 12, 1),
    applicationDeadlineMillis: dhaka(2026, 12, 15, 23, 59),
    deadlinePrecision: 'datetime',
    totalPosts: 100,
    eligibilitySummaryBn: 'স্নাতক',
    eligibilitySummaryEn: 'Bachelor degree',
    officialUrl: 'https://bpsc.gov.bd/notice/47',
    applyUrl: 'https://bpsc.teletalk.com.bd/apply',
    copyStatus: 'link-only',
    copyTextExcerpt: null,
    examDateMillis: null,
    ...overrides,
  };
}

describe('circularDedupeKey', () => {
  it('normalises memo numbers (whitespace + case) and uses the published year', () => {
    const a = circularDedupeKey({ examSlug: 'bcs', circularNumber: ' 47 ', publishedDateMillis: dhaka(2026, 11, 1) });
    const b = circularDedupeKey({ examSlug: 'bcs', circularNumber: '47', publishedDateMillis: dhaka(2026, 6, 1) });
    expect(a).toBe(b);
    expect(a).toBe('bcs__47__2026');
  });

  it('returns null without a memo number — no key is invented', () => {
    expect(circularDedupeKey({ examSlug: 'bcs', circularNumber: null, publishedDateMillis: dhaka(2026, 11, 1) })).toBeNull();
    expect(circularDedupeKey({ examSlug: 'bcs', circularNumber: '   ', publishedDateMillis: null })).toBeNull();
  });

  it('uses "unknown" for the year when no published date is stored', () => {
    expect(circularDedupeKey({ examSlug: 'bcs', circularNumber: '47', publishedDateMillis: null })).toBe('bcs__47__unknown');
  });
});

describe('findDuplicateCirculars', () => {
  it('exact key match wins over similarity', () => {
    const target = makeCircular();
    const same = makeCircular({ docId: 'c2' });
    const other = makeCircular({
      docId: 'c3',
      circularNumber: '48',
      postTitleBn: 'প্রাথমিক শিক্ষক নিয়োগ',
      postTitleEn: 'Primary Teacher Recruitment',
      applicationDeadlineMillis: dhaka(2027, 2, 1, 23, 59),
    });
    const found = findDuplicateCirculars(target, [same, other]);
    expect(found).toHaveLength(1);
    expect(found[0].circular.docId).toBe('c2');
    expect(found[0].match).toBe('exact-key');
  });

  it('similar title + deadline within 7 days is a candidate; far deadline is not', () => {
    const target = makeCircular({ circularNumber: null });
    const near = makeCircular({
      docId: 'c2',
      circularNumber: null,
      postTitleBn: 'বিসিএস পরীক্ষা ২০২৬',
      applicationDeadlineMillis: dhaka(2026, 12, 18, 23, 59),
    });
    const far = makeCircular({
      docId: 'c3',
      circularNumber: null,
      postTitleBn: 'বিসিএস পরীক্ষা ২০২৬',
      applicationDeadlineMillis: dhaka(2027, 2, 1, 23, 59),
    });
    const found = findDuplicateCirculars(target, [near, far]);
    expect(found.map((f) => f.circular.docId)).toEqual(['c2']);
    expect(found[0].match).toBe('similar');
  });

  it('never returns the circular itself', () => {
    expect(findDuplicateCirculars(makeCircular(), [makeCircular()], 'c1')).toHaveLength(0);
  });
});

describe('diffSensitiveCircularFields', () => {
  it('reports only sensitive changes, old → new', () => {
    const before = makeCircular();
    const after = makeCircular({ totalPosts: 120, officialUrl: 'https://bpsc.gov.bd/notice/47b' });
    const diffs = diffSensitiveCircularFields(before, after);
    // SENSITIVE_CIRCULAR_FIELDS order: officialUrl before totalPosts.
    expect(diffs.map((d) => d.field)).toEqual(['officialUrl', 'totalPosts']);
    expect(diffs[1].previousValue).toBe('100');
    expect(diffs[1].newValue).toBe('120');
    expect(diffs[0].previousValue).toBe('https://bpsc.gov.bd/notice/47');
    expect(diffs[0].newValue).toBe('https://bpsc.gov.bd/notice/47b');
  });

  it('ignores non-sensitive edits (title, eligibility)', () => {
    const before = makeCircular();
    const after = makeCircular({ postTitleBn: 'বিসিএস পরীক্ষা ২০২৬', eligibilitySummaryBn: 'স্নাতক পাস' });
    expect(diffSensitiveCircularFields(before, after)).toHaveLength(0);
  });
});

describe('canApproveCircular — no self-approval', () => {
  it('a verifier who is not the author or last editor may approve', () => {
    const guard = canApproveCircular(makeCircular(), 'verifier-9', false, null);
    expect(guard.allowed).toBe(true);
    expect(guard.reasonBn).toBeNull();
  });

  it('the author may not approve their own circular', () => {
    const guard = canApproveCircular(makeCircular(), 'editor-1', false, null);
    expect(guard.allowed).toBe(false);
    expect(guard.reasonBn).toMatch(/নিজের/);
  });

  it('the last editor may not approve, even if they did not author it', () => {
    const guard = canApproveCircular(makeCircular({ authorId: 'editor-2' }), 'editor-1', false, null);
    expect(guard.allowed).toBe(false);
  });

  it('the owner may override with a reason of at least 10 characters', () => {
    const noReason = canApproveCircular(makeCircular(), 'editor-1', true, '');
    expect(noReason.allowed).toBe(false);
    const withReason = canApproveCircular(makeCircular(), 'editor-1', true, 'দ্বিতীয় যাচাইকারী দেখেছেন, উৎস সঠিক');
    expect(withReason.allowed).toBe(true);
  });
});

describe('validateCircularForm', () => {
  it('a complete form has no problems', () => {
    expect(validateCircularForm(makeForm())).toHaveLength(0);
  });

  it('rejects an invalid official URL', () => {
    const problems = validateCircularForm(makeForm({ officialUrl: 'not a url' }));
    expect(problems.some((p) => p.includes('অফিসিয়াল লিংক'))).toBe(true);
  });

  it('rejects a deadline before the start date and a negative post count', () => {
    const problems = validateCircularForm(
      makeForm({ applicationDeadlineMillis: dhaka(2026, 11, 15), totalPosts: -5 }),
    );
    expect(problems.some((p) => p.includes('শেষ তারিখ'))).toBe(true);
    expect(problems.some((p) => p.includes('পদসংখ্যা'))).toBe(true);
  });

  it('rejects a missing title / official link', () => {
    const problems = validateCircularForm(makeForm({ postTitleBn: '  ', officialUrl: '' }));
    expect(problems.length).toBeGreaterThanOrEqual(2);
  });
});

describe('verification checklist — evidence-based, never a bare checkbox', () => {
  it('empty checklist is incomplete and reports the first blocking item', () => {
    const c = emptyVerificationChecklist();
    expect(isVerificationChecklistComplete(c)).toBe(false);
    expect(firstBlockingChecklistItem(c)).toBe('orgConfirmed');
  });

  it('all pass is complete; all pass-or-na is complete', () => {
    const allPass: VerificationChecklist = {
      orgConfirmed: 'pass',
      sourceOpened: 'pass',
      postCountChecked: 'pass',
      openingDateChecked: 'pass',
      deadlineChecked: 'pass',
      applyLinkChecked: 'pass',
      amendmentsChecked: 'pass',
      notes: {},
      checkedBy: 'verifier-9',
      checkedAtMillis: dhaka(2026, 11, 20),
    };
    expect(isVerificationChecklistComplete(allPass)).toBe(true);
    const withNa: VerificationChecklist = { ...allPass, openingDateChecked: 'na', notes: { openingDateChecked: 'বিজ্ঞপ্তিতে শুরুর তারিখ নেই' } };
    expect(isVerificationChecklistComplete(withNa)).toBe(true);
  });

  it('one fail or one uncertain blocks approval', () => {
    const base: VerificationChecklist = {
      orgConfirmed: 'pass',
      sourceOpened: 'pass',
      postCountChecked: 'pass',
      openingDateChecked: 'pass',
      deadlineChecked: 'pass',
      applyLinkChecked: 'pass',
      amendmentsChecked: 'pass',
      notes: {},
      checkedBy: 'verifier-9',
      checkedAtMillis: dhaka(2026, 11, 20),
    };
    expect(isVerificationChecklistComplete({ ...base, deadlineChecked: 'fail' })).toBe(false);
    expect(firstBlockingChecklistItem({ ...base, applyLinkChecked: 'uncertain' })).toBe('applyLinkChecked');
  });
});

describe('admin circular create route parity', () => {
  // 11 Dec 2026: /admin/jobs/circulars/new rendered "Circular not
  // found" live. The create route in App.tsx is static (no
  // :circularId param), but the editor only treated
  // circularId === 'new' as create mode, so the param was
  // undefined and the page fell into the not-found branch. Pin
  // both sides so "new" can never be swallowed again.
  it('App.tsx declares both the static new route and the id route', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const app = readFileSync(resolve(__dirname, '../../App.tsx'), 'utf8');
    expect(app).toContain('path="jobs/circulars/new"');
    expect(app).toContain('path="jobs/circulars/:circularId"');
  });

  it('editor treats a missing circularId param as create mode', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const page = readFileSync(
      resolve(__dirname, '../../pages/AdminJobCircularEditPage.tsx'),
      'utf8',
    );
    expect(page).toContain("const isNew = !circularId || circularId === 'new';");
  });
});

describe('create payload passes the rules-mirror validator (save regression, 11 Dec 2026)', () => {
  // Live bug: every Save on /admin/jobs/circulars/new failed with
  // the generic error and nothing was written. createAdminCircular
  // builds the payload with serverTimestamp() for createdAt /
  // updatedAt, then pre-validates it with validateCircular —
  // whose timestamp check only understood stored Timestamps /
  // Dates / millis, so it flagged its own sentinel
  // ("createdAt must be a timestamp or null") and threw before
  // setDoc. The rules were never reached. Pin the exact payload
  // shape the form sends (BIAM draft, optional fields empty).
  it('BIAM create payload with serverTimestamp() validates clean', () => {
    const form = makeForm({
      examSlug: 'autonomous',
      postTitleBn: 'বিয়াম ফাউন্ডেশন — অধ্যক্ষ, সহকারী শিক্ষক ও কর্মচারী (৬৫ পদ)',
      postTitleEn: 'BIAM Foundation — Principals, Assistant Teachers and Staff (65 posts)',
      circularNumber: '05.05.0000.000.004.06.0041.25-382',
      publishedDateMillis: null,
      applicationStartDateMillis: dhaka(2026, 12, 1, 10, 0),
      applicationDeadlineMillis: dhaka(2026, 12, 24, 17, 0),
      deadlinePrecision: 'datetime',
      totalPosts: 65,
      eligibilitySummaryBn: 'পদভেদে স্নাতক/স্নাতকোত্তর/ফাজিল/ডিপ্লোমা; তৃতীয় বিভাগ/শ্রেণি নয়।',
      eligibilitySummaryEn: "Bachelor's/Master's/Fazil/diploma by post, no 3rd division/class.",
      officialUrl: 'https://students.bd/en/job/biam-foundation-job-circular-2026-apply-online-2',
      applyUrl: 'https://biam.teletalk.com.bd',
      copyTextExcerpt: null,
      examDateMillis: null,
    });
    const data = formToStored(form, 'admin-1', serverTimestamp());
    expect(validateCircular(data, 'new-circular')).toEqual([]);
  });

  it('edit payload (updatedAt sentinel, stored createdAt) validates clean', () => {
    const data = formToStored(makeForm(), 'admin-1', serverTimestamp());
    data.createdAt = new Date(dhaka(2026, 12, 1));
    expect(validateCircular(data, 'c1')).toEqual([]);
  });
});
