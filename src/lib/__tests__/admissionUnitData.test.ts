// Eduvelto — admission unit profile data tests (5 Dec 2026).
//
// Pins the Verified line for the NEW admission template:
// - Every profile carries a source string (no sourceless numbers).
// - The GPA checker math: DU Ka SSC×2 + HSC×2 (max 20), Nursing
//   SSC×5 + HSC×5 (max 50), eligibility against the verified
//   minimums, invalid input rejected.
// - Cut-marks (when present) always carry a year, a value, an
//   out-of total and a source.

import { describe, expect, it } from 'vitest';
import {
  ADMISSION_UNIT_PROFILES,
  admissionUnitProfile,
  checkGpaEligibility,
} from '../admissionUnitData';

describe('admissionUnitProfile', () => {
  it('returns the DU Ka profile and null for unknown keys', () => {
    const du = admissionUnitProfile('du/ka');
    expect(du?.totalMarks).toBe(100);
    expect(du?.timeMinutes).toBe(90);
    expect(du?.negativeMarking).toBe(0.25);
    expect(du?.passMark).toBe(40);
    expect(admissionUnitProfile('du/nope')).toBeNull();
  });

  it('every profile carries a source string', () => {
    for (const [key, p] of Object.entries(ADMISSION_UNIT_PROFILES)) {
      expect(p.sourceBn.length, `${key} sourceBn`).toBeGreaterThan(10);
      expect(p.sourceEn.length, `${key} sourceEn`).toBeGreaterThan(10);
    }
  });

  it('every cut-mark carries year, value, out-of and source', () => {
    for (const [key, p] of Object.entries(ADMISSION_UNIT_PROFILES)) {
      for (const c of p.cutMarks ?? []) {
        expect(c.year, `${key} cut year`).toBeGreaterThanOrEqual(2020);
        expect(c.value, `${key} cut value`).toBeGreaterThan(0);
        expect(c.outOf, `${key} cut outOf`).toBeGreaterThanOrEqual(c.value);
        expect(c.sourceBn.length, `${key} cut source`).toBeGreaterThan(3);
      }
    }
  });

  it('marks tables sum to the unit total where both exist', () => {
    for (const [key, p] of Object.entries(ADMISSION_UNIT_PROFILES)) {
      const mcq = (p.mcqMarks ?? []).reduce((s, r) => s + r.marks, 0);
      const written = (p.writtenMarks ?? []).reduce((s, r) => s + r.marks, 0);
      if (p.totalMarks !== undefined && (p.mcqMarks || p.writtenMarks)) {
        expect(mcq + written, `${key} marks sum`).toBe(p.totalMarks);
      }
    }
    const du = admissionUnitProfile('du/ka')!;
    expect(du.mcqMarks!.reduce((s, r) => s + r.marks, 0)).toBe(60);
    expect(du.writtenMarks!.reduce((s, r) => s + r.marks, 0)).toBe(40);
  });

  it('covers 15 of the 15 unit routes — CKRUET is an explainer page, not a profile', () => {
    expect(Object.keys(ADMISSION_UNIT_PROFILES).length).toBe(15);
    expect(admissionUnitProfile('engineering/ckruet')).toBeNull();
  });

  it('RUET / CUET / KUET: verified 2025-26 patterns, marks sum to the totals', () => {
    const ruet = admissionUnitProfile('engineering/ruet')!;
    expect(ruet.totalMarks).toBe(400);
    expect(ruet.timeMinutes).toBe(150);
    expect(ruet.seats).toBe(1235);
    expect(ruet.negativeMarking).toBeUndefined();
    expect(ruet.negativeMarkingNoteBn).toContain('২৫%');
    expect(ruet.mcqMarks!.reduce((s, r) => s + r.marks, 0)).toBe(400);
    const cuet = admissionUnitProfile('engineering/cuet')!;
    expect(cuet.totalMarks).toBe(500);
    expect(cuet.timeMinutes).toBe(150);
    expect(cuet.seats).toBe(931);
    expect(cuet.negativeMarking).toBeUndefined();
    expect(cuet.mcqMarks!.reduce((s, r) => s + r.marks, 0)).toBe(500);
    const kuet = admissionUnitProfile('engineering/kuet')!;
    expect(kuet.totalMarks).toBe(500);
    expect(kuet.timeMinutes).toBe(180);
    expect(kuet.seats).toBe(1065);
    expect(kuet.negativeMarking).toBe(0.25);
    expect(kuet.mcqMarks!.reduce((s, r) => s + r.marks, 0)).toBe(500);
    // No cut-marks anywhere — zero verified figures for all three.
    for (const p of [ruet, cuet, kuet]) {
      expect(p.cutMarks).toBeUndefined();
    }
  });

  it('DU Ka: division change is allowed (limited seats) — pack-confirmed', () => {
    expect(admissionUnitProfile('du/ka')?.divisionChange).toBe(true);
    expect(admissionUnitProfile('du/ka')?.secondTime).toBe(false);
  });

  it('BUET has no GPA rule and no total — only seats + eligibility note', () => {
    const buet = admissionUnitProfile('engineering/buet')!;
    expect(buet.gpaRule).toBeUndefined();
    expect(buet.totalMarks).toBeUndefined();
    expect(buet.seats).toBe(1309);
    expect(buet.eligibilityNoteBn).toBeDefined();
    expect(buet.eligibilityNoteBn!.length).toBeGreaterThan(10);
  });
});

describe('checkGpaEligibility', () => {
  it('DU Ka: 5.00 + 5.00 earns the full 20 GPA marks and is eligible', () => {
    const rule = admissionUnitProfile('du/ka')!.gpaRule!;
    const r = checkGpaEligibility(rule, 5, 5);
    expect(r.valid).toBe(true);
    expect(r.eligible).toBe(true);
    expect(r.gpaMarks).toBe(20);
  });

  it('DU Ka: 4.00 + 4.00 earns 16 marks and is eligible', () => {
    const rule = admissionUnitProfile('du/ka')!.gpaRule!;
    const r = checkGpaEligibility(rule, 4, 4);
    expect(r.eligible).toBe(true);
    expect(r.gpaMarks).toBe(16);
  });

  it('DU Ka: below the total minimum is ineligible with a reason', () => {
    const rule = admissionUnitProfile('du/ka')!.gpaRule!;
    const r = checkGpaEligibility(rule, 3.5, 3.5);
    expect(r.eligible).toBe(false);
    expect(r.reasonsBn.length).toBeGreaterThan(0);
  });

  it('Medical MBBS: 5.00 + 5.00 earns 100 GPA marks (SSC×8 + HSC×12)', () => {
    const rule = admissionUnitProfile('medical/mbbs')!.gpaRule!;
    const r = checkGpaEligibility(rule, 5, 5);
    expect(r.eligible).toBe(true);
    expect(r.gpaMarks).toBe(100);
  });

  it('Nursing BSc: 5.00 + 5.00 earns 50 and is eligible', () => {
    const rule = admissionUnitProfile('nursing/bsc')!.gpaRule!;
    const r = checkGpaEligibility(rule, 5, 5);
    expect(r.eligible).toBe(true);
    expect(r.gpaMarks).toBe(50);
  });

  it('Medical MBBS: below the 8.50 combined minimum is ineligible', () => {
    const rule = admissionUnitProfile('medical/mbbs')!.gpaRule!;
    const r = checkGpaEligibility(rule, 4, 4);
    expect(r.eligible).toBe(false);
    expect(r.reasonsBn.length).toBeGreaterThan(0);
  });

  it('GST A: verdict only — no GPA-marks formula, so gpaMarks is null', () => {
    const rule = admissionUnitProfile('gst/a')!.gpaRule!;
    const ok = checkGpaEligibility(rule, 5, 5);
    expect(ok.eligible).toBe(true);
    expect(ok.gpaMarks).toBeNull();
    const no = checkGpaEligibility(rule, 3, 3);
    expect(no.eligible).toBe(false);
    expect(no.gpaMarks).toBeNull();
  });

  it('DU Kha: marks only — no minimums, so eligible is null', () => {
    const rule = admissionUnitProfile('du/kha')!.gpaRule!;
    const r = checkGpaEligibility(rule, 5, 5);
    expect(r.eligible).toBeNull();
    expect(r.gpaMarks).toBe(20);
    expect(r.hasMinimums).toBe(false);
  });

  it('rejects GPAs outside 0–5 as invalid', () => {
    const rule = admissionUnitProfile('du/ka')!.gpaRule!;
    expect(checkGpaEligibility(rule, 5.5, 5).valid).toBe(false);
    expect(checkGpaEligibility(rule, 5, -1).valid).toBe(false);
    expect(checkGpaEligibility(rule, Number.NaN, 5).valid).toBe(false);
  });
});
