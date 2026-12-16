// Audit long-tail slice B (specs 59-116, 17 Dec 2026): regression tests
// for the bugs fixed in that audit. Each case failed before the fix:
// NaN/Infinity headlines, negative fat mass, results rounded to 0,
// unenforced field maximums, fractional counts, and similar.
import { describe, expect, it } from 'vitest';
import { examMarksNeededCalculatorSpec } from './specs/examMarksNeededCalculator';
import { examTimePerQuestionCalculatorSpec } from './specs/examTimePerQuestionCalculator';
import { festivalBonusCalculatorSpec } from './specs/festivalBonusCalculator';
import { fixedDepositCalculatorSpec } from './specs/fixedDepositCalculator';
import { flowRateConverterSpec } from './specs/flowRateConverter';
import { forceConverterSpec } from './specs/forceConverter';
import { friendshipCalculatorSpec } from './specs/friendshipCalculator';
import { futureValueCalculatorSpec } from './specs/futureValueCalculator';
import { gardenSoilCalculatorSpec } from './specs/gardenSoilCalculator';
import { gratuityCalculatorSpec } from './specs/gratuityCalculator';
import { heatIndexCalculatorSpec } from './specs/heatIndexCalculator';
import { homeLoanEmiCalculatorSpec } from './specs/homeLoanEmiCalculator';
import { hourlyToSalaryConverterSpec } from './specs/hourlyToSalaryConverter';
import { illuminanceConverterSpec } from './specs/illuminanceConverter';
import { isbnValidatorSpec } from './specs/isbnValidator';
import { leanBodyMassCalculatorSpec } from './specs/leanBodyMassCalculator';
import { libraryFineCalculatorSpec } from './specs/libraryFineCalculator';
import { loanAffordabilityCalculatorSpec } from './specs/loanAffordabilityCalculator';
import { loanBalanceCalculatorSpec } from './specs/loanBalanceCalculator';
import { loanEligibilityCalculatorSpec } from './specs/loanEligibilityCalculator';
import { loanPrepaymentCalculatorSpec } from './specs/loanPrepaymentCalculator';
import { marksPercentageCalculatorSpec } from './specs/marksPercentageCalculator';
import { medicineDosageCalculatorSpec } from './specs/medicineDosageCalculator';
import { mobileBudgetPickerSpec } from './specs/mobileBudgetPicker';
import { moonPhaseCalculatorSpec } from './specs/moonPhaseCalculator';
import { netWorthCalculatorSpec } from './specs/netWorthCalculator';
import { ohmsLawCalculatorSpec } from './specs/ohmsLawCalculator';
import { oneRepMaxCalculatorSpec } from './specs/oneRepMaxCalculator';
import { onlineClassDataCalculatorSpec } from './specs/onlineClassDataCalculator';
import { paintNeededCalculatorSpec } from './specs/paintNeededCalculator';
import { percentageCalculatorSpec } from './specs/percentageCalculator';
import { periodTrackerSpec } from './specs/periodTracker';
import { personalLoanEmiCalculatorSpec } from './specs/personalLoanEmiCalculator';
import { phoneNumberValidatorSpec } from './specs/phoneNumberValidator';
import { plasterCalculatorSpec } from './specs/plasterCalculator';
import { pregnancyWeekCalculatorSpec } from './specs/pregnancyWeekCalculator';
import { presentValueCalculatorSpec } from './specs/presentValueCalculator';

describe('audit long-tail B regressions', () => {
  it('exam marks: obtained/remaining cannot exceed total, no infinity in error', () => {
    expect(examMarksNeededCalculatorSpec.compute({ totalMarks: 1000, obtainedSoFar: 2000, remainingMarks: 500, targetPct: 80 }).ok).toBe(false);
    const r = examMarksNeededCalculatorSpec.compute({ totalMarks: 1e308, obtainedSoFar: 0, remainingMarks: 500, targetPct: 80 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.en).not.toContain('∞');
  });

  it('exam time: fractional question count rejected', () => {
    expect(examTimePerQuestionCalculatorSpec.compute({ totalMinutes: 180, questionCount: 2.5, reserveMinutes: 15 }).ok).toBe(false);
  });

  it('overflow inputs error instead of an infinity headline', () => {
    expect(festivalBonusCalculatorSpec.compute({ monthlyBasic: 1e308, bonusesPerYear: '3' }).ok).toBe(false);
    expect(hourlyToSalaryConverterSpec.compute({ hourlyRate: 1e308, hoursPerWeek: 40, weeksPerYear: 52 }).ok).toBe(false);
    expect(libraryFineCalculatorSpec.compute({ days: 1e308, rate: 5, cap: 0 }).ok).toBe(false);
    expect(paintNeededCalculatorSpec.compute({ area: 1e308, coats: 2, coverage: 10 }).ok).toBe(false);
    expect(loanPrepaymentCalculatorSpec.compute({ amount: 1e308, rate: 100, tenure: 600, extra: 5000 }).ok).toBe(false);
  });

  it('field maximums are enforced in compute', () => {
    expect(fixedDepositCalculatorSpec.compute({ principal: 1e308, annualRate: 8, tenureYears: 3, compounding: '4' }).ok).toBe(false);
    expect(futureValueCalculatorSpec.compute({ presentValue: 1e308, annualRate: 8, years: 5 }).ok).toBe(false);
    expect(presentValueCalculatorSpec.compute({ futureValue: 1e308, annualRate: 8, years: 5 }).ok).toBe(false);
    expect(homeLoanEmiCalculatorSpec.compute({ loanAmount: 1e308, annualRate: 9.5, tenureYears: 20 }).ok).toBe(false);
    expect(personalLoanEmiCalculatorSpec.compute({ loanAmount: 1e308, annualRate: 14, tenureYears: 3 }).ok).toBe(false);
    expect(loanAffordabilityCalculatorSpec.compute({ monthlyIncome: 1e308, dtiPercent: 40, annualRate: 10, tenureYears: 20 }).ok).toBe(false);
    expect(netWorthCalculatorSpec.compute({ totalAssets: 1e308, totalLiabilities: 0 }).ok).toBe(false);
    expect(marksPercentageCalculatorSpec.compute({ obtainedMarks: 500, totalMarks: 100000 }).ok).toBe(false);
    expect(heatIndexCalculatorSpec.compute({ tempC: 60, humidity: 70 }).ok).toBe(false);
    expect(heatIndexCalculatorSpec.compute({ tempC: 1e308, humidity: 70 }).ok).toBe(false);
  });

  it('converters do not round small results to 0', () => {
    const flow = flowRateConverterSpec.compute({ value: 1, from: 'L/min', to: 'm3/s' });
    expect(flow.ok && flow.headline).toBe('0.0000166667');
    const force = forceConverterSpec.compute({ value: 1, from: 'dyn', to: 'kN' });
    expect(force.ok && force.headline).toBe('0.00000001');
    const illum = illuminanceConverterSpec.compute({ value: 1, from: 'fc', to: 'phot' });
    expect(illum.ok && illum.headline).toBe('0.00107639 ph');
    const soil = gardenSoilCalculatorSpec.compute({ length: 0.1, width: 0.1, depth: 1 });
    expect(soil.ok && soil.headline).toBe('0.0001 m³');
    const ohms = ohmsLawCalculatorSpec.compute({ voltage: 0.1, resistance: 1000000 });
    expect(ohms.ok && ohms.headline).toBe('0.0000001 A');
    expect(ohmsLawCalculatorSpec.compute({ voltage: 100000, resistance: 1e-9 }).ok).toBe(false);
  });

  it('friendship needs letters in both names', () => {
    expect(friendshipCalculatorSpec.compute({ name1: '', name2: 'Hasan' }).ok).toBe(false);
    expect(friendshipCalculatorSpec.compute({ name1: '123', name2: 'Hasan' }).ok).toBe(false);
    expect(friendshipCalculatorSpec.compute({ name1: 'Ali', name2: 'Hasan' }).ok).toBe(true);
  });

  it('gratuity: part-year over six months counts, service capped at 60 years', () => {
    const r = gratuityCalculatorSpec.compute({ monthlyBasic: 30000, years: 10.6 });
    expect(r.ok && r.headline).toBe('৳495,000'); // 11 years at 45 days/year
    expect(gratuityCalculatorSpec.compute({ monthlyBasic: 30000, years: 0.6 }).ok).toBe(true);
    expect(gratuityCalculatorSpec.compute({ monthlyBasic: 30000, years: 100 }).ok).toBe(false);
  });

  it('isbn-13 must start with 978 or 979', () => {
    expect(isbnValidatorSpec.compute({ isbn: '1111111111116' }).ok).toBe(false);
    const good = isbnValidatorSpec.compute({ isbn: '978-3-16-148410-0' });
    expect(good.ok && good.headline).toBe('Valid ISBN-13');
  });

  it('lean body mass cannot exceed body weight (no negative fat)', () => {
    expect(leanBodyMassCalculatorSpec.compute({ sex: 'female', weight: 30, height: 220 }).ok).toBe(false);
    expect(leanBodyMassCalculatorSpec.compute({ sex: 'male', weight: 30, height: 170 }).ok).toBe(false);
    expect(leanBodyMassCalculatorSpec.compute({ sex: 'male', weight: 70, height: 170 }).ok).toBe(true);
  });

  it('loan balance/eligibility bounds stop NaN headlines', () => {
    expect(loanBalanceCalculatorSpec.compute({ principal: 1000000, annualRate: 1e12, totalMonths: 60, paidMonths: 24 }).ok).toBe(false);
    expect(loanBalanceCalculatorSpec.compute({ principal: 1000000, annualRate: 12, totalMonths: 100000, paidMonths: 24 }).ok).toBe(false);
    const bal = loanBalanceCalculatorSpec.compute({ principal: 1000000, annualRate: 12, totalMonths: 600, paidMonths: 0 });
    expect(bal.ok && bal.tiles[1].value).toBe('৳0'); // was ৳-0
    expect(loanEligibilityCalculatorSpec.compute({ monthlyIncome: 60000, existingEmi: 5000, maxEmiPct: 50, annualRate: 1e12, tenureYears: 5 }).ok).toBe(false);
    expect(loanEligibilityCalculatorSpec.compute({ monthlyIncome: 60000, existingEmi: 5000, maxEmiPct: 50, annualRate: 12, tenureYears: 100000 }).ok).toBe(false);
    expect(loanPrepaymentCalculatorSpec.compute({ amount: 1000000, rate: 12, tenure: 60.5, extra: 0 }).ok).toBe(false);
  });

  it('fractional counts rejected where a whole number is required', () => {
    expect(medicineDosageCalculatorSpec.compute({ weight: 20, dosePerKg: 15, dosesPerDay: 2.5 }).ok).toBe(false);
    expect(periodTrackerSpec.compute({ lastPeriod: '2026-11-20', cycleLength: 28.5 }).ok).toBe(false);
    expect(paintNeededCalculatorSpec.compute({ area: 40, coats: 2.5, coverage: 10 }).ok).toBe(false);
    expect(oneRepMaxCalculatorSpec.compute({ weightKg: 60, reps: 8.5 }).ok).toBe(false);
    expect(oneRepMaxCalculatorSpec.compute({ weightKg: 100000, reps: 8 }).ok).toBe(false);
  });

  it('mobile budget fractional budget lands in the right tier', () => {
    const r = mobileBudgetPickerSpec.compute({ budget: 29999.5, priority: 'general' });
    expect(r.ok && r.headline).toBe('মিড-রেঞ্জ');
  });

  it('moon phase next full moon formats past year 9999', () => {
    const r = moonPhaseCalculatorSpec.compute({ date: '9999-12-31' });
    expect(r.ok && r.tiles[2].value).toMatch(/^10000-01-\d{2}$/);
  });

  it('online class bounds and known quality only', () => {
    expect(onlineClassDataCalculatorSpec.compute({ hours: 10000, quality: '1080', weeks: 4 }).ok).toBe(false);
    expect(onlineClassDataCalculatorSpec.compute({ hours: 10, quality: '1080', weeks: 10000 }).ok).toBe(false);
    expect(onlineClassDataCalculatorSpec.compute({ hours: 10, quality: '999999', weeks: 4 }).ok).toBe(false);
  });

  it('percentage bogus mode errors instead of computing a change', () => {
    expect(percentageCalculatorSpec.compute({ mode: '__bogus__', x: 100, y: 150 }).ok).toBe(false);
    expect(percentageCalculatorSpec.compute({ mode: 'change', x: 100, y: 150 }).ok).toBe(true);
  });

  it('phone validator does not invent an unknown dial code', () => {
    const r = phoneNumberValidatorSpec.compute({ phoneNumber: '+9991234567' });
    expect(r.ok && r.tiles[1].value).toBe('—');
    const bd = phoneNumberValidatorSpec.compute({ phoneNumber: '+8801712345678' });
    expect(bd.ok && bd.tiles[1].value).toBe('+880');
  });

  it('plaster mix ratio whitelist', () => {
    expect(plasterCalculatorSpec.compute({ wallAreaSqFt: 100, thicknessMm: '12', mixRatio: '1:100' }).ok).toBe(false);
    expect(plasterCalculatorSpec.compute({ wallAreaSqFt: 100, thicknessMm: '12', mixRatio: '1:4' }).ok).toBe(true);
  });

  it('pregnancy copy text carries the entered dates, not the example dates', () => {
    const r = pregnancyWeekCalculatorSpec.compute({ lmpDate: '2026-01-01', asOfDate: '2026-03-01' });
    expect(r.ok && r.copyText).toContain('LMP 2026-01-01, as of 2026-03-01');
  });
});
