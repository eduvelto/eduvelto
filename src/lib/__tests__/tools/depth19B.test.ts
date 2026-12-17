import { describe, expect, it } from 'vitest';
import { drivingLicenceFeeCalculatorSpec } from '../../tools/specs/drivingLicenceFeeCalculator';
import { electricityUnitCalculatorSpec } from '../../tools/specs/electricityUnitCalculator';
import { examMarksNeededCalculatorSpec } from '../../tools/specs/examMarksNeededCalculator';
import { examTimePerQuestionCalculatorSpec } from '../../tools/specs/examTimePerQuestionCalculator';
import { festivalBonusCalculatorSpec } from '../../tools/specs/festivalBonusCalculator';
import { finalGradeCalculatorSpec } from '../../tools/specs/finalGradeCalculator';
import { fixedDepositCalculatorSpec } from '../../tools/specs/fixedDepositCalculator';
import { flowRateConverterSpec } from '../../tools/specs/flowRateConverter';

// Depth19 slice B: driving-licence-fee / electricity-unit /
// exam-marks-needed / exam-time-per-question / festival-bonus /
// final-grade / fixed-deposit / flow-rate. BRTA fees and the festival
// bonus rule are dated rates — untouched; guards, validation and
// display honesty only.

const specs = [
  drivingLicenceFeeCalculatorSpec,
  electricityUnitCalculatorSpec,
  examMarksNeededCalculatorSpec,
  examTimePerQuestionCalculatorSpec,
  festivalBonusCalculatorSpec,
  finalGradeCalculatorSpec,
  fixedDepositCalculatorSpec,
  flowRateConverterSpec,
];

describe('depth19B examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
  it('guide examples recompute', () => {
    // Driving guide: renewal non-professional 2 years late
    // = 4,212 + 518 x 2 = 5,248.
    const lic = drivingLicenceFeeCalculatorSpec.compute({
      licenceType: 'renewal-non-professional', lateYears: 2,
    });
    expect(lic.ok && lic.headline).toBe('৳5,248');
    // Electricity guide: 100 W x 8 h = 0.8 kWh/day, 24 kWh/month.
    const elec = electricityUnitCalculatorSpec.compute({ watts: 100, hoursPerDay: 8, quantity: 1 });
    if (elec.ok) expect(elec.tiles[0].value).toBe('24 kWh');
    // Exam-marks guide: 600 total, 260 obtained, 300 remaining, 80%
    // target -> 220 needed, shown rounded UP as 73.34%.
    const marks = examMarksNeededCalculatorSpec.compute({
      totalMarks: 600, obtainedSoFar: 260, remainingMarks: 300, targetPct: 80,
    });
    expect(marks.ok && marks.headline).toBe('73.34%');
    if (marks.ok) expect(marks.tiles[0].value).toBe('220');
    // Exam-time guide: (180 - 15) / 7 = 23.57 min, halfway 82.5 min.
    const time = examTimePerQuestionCalculatorSpec.compute({
      totalMinutes: 180, questionCount: 7, reserveMinutes: 15,
    });
    if (time.ok) expect(time.tiles[3].value).toBe('82.5 মিনিটে');
    // Festival guide: 20,000 basic x 2 = 40,000.
    const fest = festivalBonusCalculatorSpec.compute({ monthlyBasic: 20000, bonusesPerYear: '2' });
    if (fest.ok) expect(fest.tiles[0].value).toBe('৳20,000');
    // Final-grade guide: (85 - 80 x 0.6) / 0.4 = 92.5%.
    const fin = finalGradeCalculatorSpec.compute({ currentGrade: 80, desiredGrade: 85, finalWeight: 40 });
    expect(fin.ok && fin.headline).toBe('92.5%');
    // FD guide: 100,000 at 8% for 3 years quarterly = 126,824.18.
    const fd = fixedDepositCalculatorSpec.compute({
      principal: 100000, annualRate: 8, tenureYears: 3, compounding: '4',
    });
    if (fd.ok) expect(fd.tiles[0].value).toBe('৳26,824.18');
    // Flow guide: 100 L/min = 6 m3/h.
    const flow = flowRateConverterSpec.compute({ value: 100, from: 'L/min', to: 'm3/h' });
    expect(flow.ok && flow.headline).toBe('6');
  });
});

describe('depth19B blank / Bangla-digit / boolean inputs (all 8)', () => {
  it('blank numeric field is an error, never silently 0', () => {
    expect(drivingLicenceFeeCalculatorSpec.compute({ licenceType: 'learner-1', lateYears: '' }).ok).toBe(false);
    expect(electricityUnitCalculatorSpec.compute({ watts: 100, hoursPerDay: '', quantity: 1 }).ok).toBe(false);
    expect(electricityUnitCalculatorSpec.compute({ watts: '', hoursPerDay: 8, quantity: 1 }).ok).toBe(false);
    expect(examMarksNeededCalculatorSpec.compute({ totalMarks: 1000, obtainedSoFar: '', remainingMarks: 500, targetPct: 80 }).ok).toBe(false);
    expect(examMarksNeededCalculatorSpec.compute({ totalMarks: 1000, obtainedSoFar: 320, remainingMarks: 500, targetPct: '' }).ok).toBe(false);
    expect(examTimePerQuestionCalculatorSpec.compute({ totalMinutes: 180, questionCount: 7, reserveMinutes: '' }).ok).toBe(false);
    expect(festivalBonusCalculatorSpec.compute({ monthlyBasic: '', bonusesPerYear: '2' }).ok).toBe(false);
    expect(finalGradeCalculatorSpec.compute({ currentGrade: '', desiredGrade: 85, finalWeight: 40 }).ok).toBe(false);
    expect(finalGradeCalculatorSpec.compute({ currentGrade: 80, desiredGrade: '', finalWeight: 40 }).ok).toBe(false);
    expect(fixedDepositCalculatorSpec.compute({ principal: 100000, annualRate: '', tenureYears: 3, compounding: '4' }).ok).toBe(false);
    expect(flowRateConverterSpec.compute({ value: '', from: 'L/min', to: 'm3/h' }).ok).toBe(false);
  });
  it('Bangla digits compute the same as Latin digits', () => {
    const lic = drivingLicenceFeeCalculatorSpec.compute({ licenceType: 'renewal-non-professional', lateYears: '২' });
    expect(lic.ok && lic.headline).toBe('৳5,248');
    const elec = electricityUnitCalculatorSpec.compute({ watts: '১০০', hoursPerDay: '৮', quantity: '১' });
    expect(elec.ok && elec.headline).toBe('0.8 kWh');
    const marks = examMarksNeededCalculatorSpec.compute({ totalMarks: '৬০০', obtainedSoFar: '২৬০', remainingMarks: '৩০০', targetPct: '৮০' });
    expect(marks.ok && marks.headline).toBe('73.34%');
    const time = examTimePerQuestionCalculatorSpec.compute({ totalMinutes: '১৮০', questionCount: '৭', reserveMinutes: '১৫' });
    expect(time.ok && time.headline).toBe('23.57 মিনিট');
    const fest = festivalBonusCalculatorSpec.compute({ monthlyBasic: '২০০০০', bonusesPerYear: '২' });
    expect(fest.ok && fest.headline).toBe('৳40,000');
    const fin = finalGradeCalculatorSpec.compute({ currentGrade: '৮০', desiredGrade: '৮৫', finalWeight: '৪০' });
    expect(fin.ok && fin.headline).toBe('92.5%');
    const fd = fixedDepositCalculatorSpec.compute({ principal: '১০০০০০', annualRate: '৮', tenureYears: '৩', compounding: '৪' });
    expect(fd.ok && fd.headline).toBe('৳126,824.18');
    const flow = flowRateConverterSpec.compute({ value: '১০০', from: 'L/min', to: 'm3/h' });
    expect(flow.ok && flow.headline).toBe('6');
  });
  it('booleans are not numbers (true must not become 1)', () => {
    expect(drivingLicenceFeeCalculatorSpec.compute({ licenceType: 'renewal-professional', lateYears: true }).ok).toBe(false);
    expect(electricityUnitCalculatorSpec.compute({ watts: true, hoursPerDay: 8, quantity: 1 }).ok).toBe(false);
    expect(electricityUnitCalculatorSpec.compute({ watts: 100, hoursPerDay: true, quantity: 1 }).ok).toBe(false);
    expect(examMarksNeededCalculatorSpec.compute({ totalMarks: 1000, obtainedSoFar: true, remainingMarks: 500, targetPct: 80 }).ok).toBe(false);
    expect(examTimePerQuestionCalculatorSpec.compute({ totalMinutes: 180, questionCount: true, reserveMinutes: 15 }).ok).toBe(false);
    expect(examTimePerQuestionCalculatorSpec.compute({ totalMinutes: 180, questionCount: 7, reserveMinutes: true }).ok).toBe(false);
    expect(festivalBonusCalculatorSpec.compute({ monthlyBasic: true, bonusesPerYear: '2' }).ok).toBe(false);
    expect(festivalBonusCalculatorSpec.compute({ monthlyBasic: 20000, bonusesPerYear: true }).ok).toBe(false);
    expect(finalGradeCalculatorSpec.compute({ currentGrade: true, desiredGrade: 85, finalWeight: 40 }).ok).toBe(false);
    expect(fixedDepositCalculatorSpec.compute({ principal: true, annualRate: 8, tenureYears: 3, compounding: '4' }).ok).toBe(false);
    expect(fixedDepositCalculatorSpec.compute({ principal: 100000, annualRate: true, tenureYears: 3, compounding: '4' }).ok).toBe(false);
    expect(fixedDepositCalculatorSpec.compute({ principal: 100000, annualRate: 8, tenureYears: 3, compounding: true }).ok).toBe(false);
    expect(flowRateConverterSpec.compute({ value: true, from: 'L/min', to: 'm3/h' }).ok).toBe(false);
  });
  it('NaN / Infinity / huge / negative stay errors', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, 1e308, -5]) {
      expect(electricityUnitCalculatorSpec.compute({ watts: bad, hoursPerDay: 8, quantity: 1 }).ok).toBe(false);
      expect(examMarksNeededCalculatorSpec.compute({ totalMarks: bad, obtainedSoFar: 0, remainingMarks: 0, targetPct: 80 }).ok).toBe(false);
      expect(examTimePerQuestionCalculatorSpec.compute({ totalMinutes: bad, questionCount: 7, reserveMinutes: 15 }).ok).toBe(false);
      expect(festivalBonusCalculatorSpec.compute({ monthlyBasic: bad, bonusesPerYear: '2' }).ok).toBe(false);
      expect(finalGradeCalculatorSpec.compute({ currentGrade: bad, desiredGrade: 85, finalWeight: 40 }).ok).toBe(false);
      expect(fixedDepositCalculatorSpec.compute({ principal: bad, annualRate: 8, tenureYears: 3, compounding: '4' }).ok).toBe(false);
      expect(flowRateConverterSpec.compute({ value: bad, from: 'L/min', to: 'm3/h' }).ok).toBe(false);
    }
    expect(drivingLicenceFeeCalculatorSpec.compute({ licenceType: 'learner-1', lateYears: 1e308 }).ok).toBe(false);
  });
});

describe('depth19B prototype-chain select values', () => {
  it('constructor / toString are rejected, never a NaN headline', () => {
    for (const bad of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      expect(drivingLicenceFeeCalculatorSpec.compute({ licenceType: bad, lateYears: 0 }).ok).toBe(false);
      expect(flowRateConverterSpec.compute({ value: 100, from: bad, to: 'm3/h' }).ok).toBe(false);
      expect(flowRateConverterSpec.compute({ value: 100, from: 'L/min', to: bad }).ok).toBe(false);
      expect(festivalBonusCalculatorSpec.compute({ monthlyBasic: 20000, bonusesPerYear: bad }).ok).toBe(false);
      expect(fixedDepositCalculatorSpec.compute({ principal: 100000, annualRate: 8, tenureYears: 3, compounding: bad }).ok).toBe(false);
    }
  });
});

describe('depth19B per-tool fixes', () => {
  it('driving: late years on a learner stay a zero late fee', () => {
    const r = drivingLicenceFeeCalculatorSpec.compute({ licenceType: 'learner-1', lateYears: 5 });
    expect(r.ok && r.headline).toBe('৳518');
    if (r.ok) expect(r.tiles[1].value).toBe('৳0');
  });
  it('electricity: tiny daily units never display as 0', () => {
    const r = electricityUnitCalculatorSpec.compute({ watts: 1, hoursPerDay: 0.001, quantity: 1 });
    expect(r.ok && r.headline).toBe('0.000001 kWh');
    if (r.ok) expect(r.tiles[0].value).toBe('0.00003 kWh');
  });
  it('exam marks: obtained + remaining cannot exceed the total', () => {
    expect(examMarksNeededCalculatorSpec.compute({
      totalMarks: 1000, obtainedSoFar: 600, remainingMarks: 600, targetPct: 80,
    }).ok).toBe(false);
    // Boundary: obtained + remaining exactly the total still works.
    const r = examMarksNeededCalculatorSpec.compute({
      totalMarks: 1000, obtainedSoFar: 500, remainingMarks: 500, targetPct: 80,
    });
    expect(r.ok && r.headline).toBe('60%');
  });
  it('exam marks: needed % rounds up, tiny need is not 0%', () => {
    const r = examMarksNeededCalculatorSpec.compute({
      totalMarks: 1000, obtainedSoFar: 799.999, remainingMarks: 200, targetPct: 80,
    });
    expect(r.ok && r.headline).toBe('0.01%');
  });
  it('exam time: tiny per-question time never displays as 0', () => {
    const r = examTimePerQuestionCalculatorSpec.compute({
      totalMinutes: 1, questionCount: 1000, reserveMinutes: 0.999,
    });
    expect(r.ok && r.headline).toBe('0.000001 মিনিট');
    if (r.ok) expect(r.tiles[2].value).toBe('0.00006 সেকেন্ড');
  });
  it('festival: tiny basic never displays as ৳0', () => {
    const r = festivalBonusCalculatorSpec.compute({ monthlyBasic: 0.001, bonusesPerYear: '3' });
    expect(r.ok && r.headline).toBe('৳0.003');
  });
  it('final grade: needed score rounds up to 2 decimals', () => {
    // (85.001 - 80 x 0.6) / 0.4 = 92.5025 -> shown 92.51%, not 92.5%.
    const r = finalGradeCalculatorSpec.compute({ currentGrade: 80, desiredGrade: 85.001, finalWeight: 40 });
    expect(r.ok && r.headline).toBe('92.51%');
  });
  it('final grade: already-secured target says so', () => {
    const r = finalGradeCalculatorSpec.compute({ currentGrade: 100, desiredGrade: 50, finalWeight: 40 });
    expect(r.ok && r.headline).toBe('0%');
    if (r.ok) expect(r.note?.en).toContain('already meets the target');
  });
  it('fixed deposit: principal below the ৳1,000 field minimum is an error', () => {
    expect(fixedDepositCalculatorSpec.compute({
      principal: 500, annualRate: 8, tenureYears: 3, compounding: '4',
    }).ok).toBe(false);
    const r = fixedDepositCalculatorSpec.compute({
      principal: 1000, annualRate: 0.0001, tenureYears: 1, compounding: '1',
    });
    if (r.ok) expect(r.tiles[0].value).toBe('৳0.001');
  });
  it('flow: conversion factor keeps real precision', () => {
    const r = flowRateConverterSpec.compute({ value: 1, from: 'L/min', to: 'm3/s' });
    if (r.ok) expect(r.tiles[2].value).toBe('1 L/min = 0.0000166667 m³/s');
    const tiny = flowRateConverterSpec.compute({ value: 0.001, from: 'L/min', to: 'm3/s' });
    expect(tiny.ok && tiny.headline).toBe('0.0000000167');
  });
});
