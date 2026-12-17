import { describe, expect, it } from 'vitest';
import { calculateEmi, affordablePrincipal } from '../../tools/emiEngine';
import { calculateFdr } from '../../tools/bankEmiDpsFdr';
import { calculateBreakEven, unitsForTargetProfit } from '../../tools/breakEven';
import { calculateElectricityBill, DEFAULT_TARIFF } from '../../tools/electricityBill';
import { requiredMonthlyPayment } from '../../tools/creditCardPayoff';
import { buildSchedule } from '../../tools/loanEmiComparison';
import { calculateGoldValue } from '../../tools/goldValue';
import { calculateApplicationFee } from '../../tools/applicationFee';
import { calculateOvulation } from '../../tools/healthDates';
import { savingsGoalMonthly, savingsGoalProjection, monthsToReachTarget } from '../../tools/financeNew';
import { calculateBmr, calculateBodyFatWithWeight } from '../../tools/bodyMetrics';
import { classifyBloodPressure, classifyBloodSugar } from '../../tools/healthVitals';
import {
  emiMonthly, calculateRoi, calculateInflation, calculateWorkingDays,
  calculateAutoLoan, calculateDownPayment,
} from '../../tools/financeHealthTools';
import { calculateWalking, parseWalkingField } from '../../tools/walkingGoal';
import { parseItemLines, calculateDocTotals } from '../../tools/businessDocs';
import { settleUp } from '../../tools/expenseSplitter';
import { estimateStudyAbroadCost } from '../../tools/studyAbroad';
import { parseHours } from '../../tools/timesheetInvoice';

describe('audit-next finance/health regressions (17 Dec 2026)', () => {
  it('EMI overflow tends to interest-only, not NaN', () => {
    const r = calculateEmi({ principal: 1e12, annualRatePercent: 50, months: 1_200_000 });
    expect(Number.isFinite(r.emi)).toBe(true);
    expect(r.emi).toBeCloseTo(1e12 * (0.5 / 12), 0);
    expect(affordablePrincipal({ monthlyPayment: 10000, annualRatePercent: 50, months: 1_200_000 }))
      .toBeCloseTo(10000 / (0.5 / 12), 0);
    expect(emiMonthly(100000, 100, 100000)).toBeCloseTo(100000 * (1 / 12), 0);
  });

  it('FDR rejects absurd rate/years instead of Infinity', () => {
    expect(() => calculateFdr({ principal: 1e12, annualRatePercent: 100, years: 1000 })).toThrow();
    expect(() => calculateFdr({ principal: 1000, annualRatePercent: 1e6, years: 1 })).toThrow();
    expect(calculateFdr({ principal: 100000, annualRatePercent: 8, years: 1 }).maturityValue).toBe(108243.22);
  });

  it('break-even tiny margin agrees with what-if mode', () => {
    const input = { fixedCosts: 50000, variableCostPerUnit: 100, sellingPricePerUnit: 100.004 };
    const r = calculateBreakEven(input);
    expect(r.possible).toBe(true);
    expect(r.breakEvenUnits).toBe(12_500_000);
    expect(unitsForTargetProfit(input, 0)).toBe(12_500_000);
  });

  it('electricity bill rejects negative editable rates', () => {
    const bad = { ...DEFAULT_TARIFF, slabs: DEFAULT_TARIFF.slabs.map((s) => ({ ...s, rate: -5 })) };
    expect(() => calculateElectricityBill(200, 1, bad)).toThrow(/rate/);
    expect(() => calculateElectricityBill(200, 1, { ...DEFAULT_TARIFF, vatPercent: -50 })).toThrow(/vatPercent/);
    expect(calculateElectricityBill(200, 1, DEFAULT_TARIFF).total).toBe(1573.95);
  });

  it('credit-card required payment bounded / finite', () => {
    expect(() => requiredMonthlyPayment({ balance: 100000, annualRatePercent: 24, months: 1_000_000 })).toThrow();
    expect(Number.isFinite(requiredMonthlyPayment({ balance: 100000, annualRatePercent: 24, months: 1200 }))).toBe(true);
  });

  it('loan schedule months bounded', () => {
    expect(() => buildSchedule(100000, 10, 120000)).toThrow();
    expect(buildSchedule(100000, 10, 12)).toHaveLength(12);
  });

  it('gold tiny weight valued from grams', () => {
    // 0.001 g at 150,000/bhori 22k: true value ~11.79, rounded-bhori gave 13.75
    expect(calculateGoldValue({ grams: 0.001, ratePerBhori: 150000, karat: 22 }).valueBdt).toBe(11.79);
  });

  it('application fee rejects NaN', () => {
    expect(() => calculateApplicationFee({ feePerApplication: NaN, copies: 1, vatRate: 15, serviceCharge: 0 })).toThrow();
  });

  it('ovulation rejects fractional cycle', () => {
    expect(() => calculateOvulation('2026-01-01', 28.5)).toThrow();
    expect(calculateOvulation('2026-01-01', 28).nextPeriodDate).toBe('2026-01-29');
  });

  it('savings goal never needs a negative monthly deposit', () => {
    const r = savingsGoalMonthly({ target: 100000, months: 12, annualRatePercent: 20, alreadySaved: 90000 });
    expect(r.monthlyNeeded).toBe(0);
    expect(r.goalAlreadyReached).toBe(true);
    expect(() => savingsGoalMonthly({ target: 100000, months: 10_000_000, annualRatePercent: 5 })).toThrow();
    expect(() => savingsGoalProjection({ target: 1000, months: 3 }, -500)).toThrow();
    expect(() => monthsToReachTarget(100000, 1000, -50, 0)).toThrow();
    expect(() => monthsToReachTarget(100000, 1000, 0, -50000)).toThrow();
  });

  it('BMR never negative; body fat outside 0-100 refused', () => {
    expect(() => calculateBmr({ sex: 'female', weightKg: 30, heightCm: 100, ageYears: 200 })).toThrow();
    expect(() => calculateBodyFatWithWeight({ sex: 'male', heightCm: 170, neckCm: 40, waistCm: 41, weightKg: 70 })).toThrow();
    expect(() => calculateBodyFatWithWeight({ sex: 'male', heightCm: 170, neckCm: 30, waistCm: 500, weightKg: 70 })).toThrow();
    const ok = calculateBodyFatWithWeight({ sex: 'male', heightCm: 170, neckCm: 38, waistCm: 85, weightKg: 70 });
    expect(ok.bodyFatPercent).toBeGreaterThan(0);
    expect(ok.leanMassKg).toBeGreaterThan(0);
  });

  it('low BP / low sugar are not "normal"; swapped BP refused', () => {
    expect(classifyBloodPressure(60, 40).category).toBe('low');
    expect(classifyBloodPressure(118, 76).category).toBe('normal');
    expect(() => classifyBloodPressure(80, 120)).toThrow(/swapped/);
    expect(classifyBloodSugar('fasting', 30).category).toBe('low');
    // Depth13-B: 0 is not a reading (a blank field became 0 and
    // showed "low sugar") — it now throws like HbA1c 0.
    expect(() => classifyBloodSugar('fasting', 0)).toThrow();
    expect(classifyBloodSugar('fasting', 90).category).toBe('normal');
    expect(() => classifyBloodSugar('hba1c', 0)).toThrow();
  });

  it('ROI total loss annualizes to -100%; overflow returns null', () => {
    expect(calculateRoi(100, 0, 5)).toEqual({ profit: -100, roiPercent: -100, annualizedRoiPercent: -100 });
    expect(calculateRoi(1, 1e12, 0.001)).toBeNull();
    expect(calculateInflation(1000, 100, 10000, 'future')).toBeNull();
  });

  it('working days arithmetic matches day-loop results, incl. holidays', () => {
    // Jan 2026: 31 days, Fri-Sat weekend = 10, working = 21
    expect(calculateWorkingDays('2026-01-01', '2026-01-31')).toEqual({
      workingDays: 21, totalDays: 31, weekendDays: 10, holidayDays: 0, invalidHolidays: [],
    });
    // 1 Jan 2026 is Thursday; holiday on it removes one working day,
    // holiday on Friday 2 Jan does not double-count.
    expect(calculateWorkingDays('2026-01-01', '2026-01-31', 'fri-sat', ['2026-01-01', '2026-01-02']))
      .toEqual({ workingDays: 20, totalDays: 31, weekendDays: 10, holidayDays: 1, invalidHolidays: [] });
    const huge = calculateWorkingDays('0001-01-01', '9999-12-31');
    expect(huge?.totalDays).toBe(3652059);
    expect((huge?.workingDays ?? 0) + (huge?.weekendDays ?? 0)).toBe(3652059);
  });

  it('auto/down-payment reject fractional months instead of rounding silently', () => {
    expect(calculateAutoLoan(100000, 20000, 10, 1.04)).toBeNull();
    expect(calculateAutoLoan(100000, 20000, 10, 1.5)).not.toBeNull();
    expect(calculateDownPayment(100000, 20, 10, 0.01)).toBeNull();
  });

  it('walking calories from unrounded distance; Bangla digits parse', () => {
    const r = calculateWalking({ steps: 10, strideCm: 76, weightKg: 60, speedKmh: 5 });
    expect(r.caloriesKcal).toBe(0.24);
    expect(parseWalkingField('১২৩', false)).toBe(123);
  });

  it('business doc lines accept Bangla digits; totals validate items', () => {
    expect(parseItemLines('Rice | ২ | ৫০০')).toEqual([{ description: 'Rice', quantity: 2, unitPrice: 500 }]);
    expect(() => calculateDocTotals([{ description: 'x', quantity: -1, unitPrice: 10 }])).toThrow();
  });

  it('settle-up rejects duplicate names (A pays A)', () => {
    expect(() => settleUp([{ name: 'A', paid: 100 }, { name: 'a ', paid: 0 }])).toThrow(/duplicate/);
    expect(settleUp([{ name: 'A', paid: 100 }, { name: 'B', paid: 0 }]).transfers)
      .toEqual([{ from: 'B', to: 'A', amount: 50 }]);
  });

  it('study-abroad foreign 4-year total includes one-off costs', () => {
    const r = estimateStudyAbroadCost({
      countryId: 'uk', tuitionPerYear: 26500, livingPerMonth: 1350,
      exchangeRateBdt: 163, visaFeeBdt: 16300,
    });
    // 4 x 42,700 + 16,300/163 = 170,800 + 100
    expect(r.fourYearTotalForeign).toBe(170900);
  });

  it('timesheet hours accept Bangla digits', () => {
    expect(parseHours('৭:৩০')).toBe(7.5);
  });
});
