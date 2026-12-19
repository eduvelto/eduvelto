// Eduvelto — tools rotation regression, third slot 19 Dec 2026
// (~08:03 Dhaka). Tools: attendance-calculator +
// break-even-calculator (not among today's earlier six:
// decibel, reading-speed, mobile-budget-picker, solar-panel,
// cricket-required-run-rate, exam-marks-needed).
// Expected values are hand-checked arithmetic.
import { describe, expect, it } from 'vitest';
import { calculateAttendance } from '../../tools/attendance';
import {
  calculateBreakEven,
  profitAtUnits,
  unitsForTargetProfit,
} from '../../tools/breakEven';

describe('attendance-calculator regression (19 Dec 2026)', () => {
  it('exact target: 60/80 = 75.0%, needed 0, can miss 0', () => {
    const r = calculateAttendance(60, 80);
    expect(r.percentage).toBe(75);
    expect(r.classesNeeded).toBe(0);
    expect(r.classesCanMiss).toBe(0);
  });

  it('below target: 70/100 at 75% needs 20 straight classes (90/120 = 75%)', () => {
    const r = calculateAttendance(70, 100, 75);
    expect(r.percentage).toBe(70);
    expect(r.classesNeeded).toBe(20);
    expect(r.classesCanMiss).toBe(0);
  });

  it('above target: 90/100 at 75% can miss 20 (90/120 = 75%), not 21', () => {
    const r = calculateAttendance(90, 100, 75);
    expect(r.classesNeeded).toBe(0);
    expect(r.classesCanMiss).toBe(20);
  });

  it('rounded display must not hide below-target: 1499/2000 shows 75.0 but still needs 4', () => {
    // 1499/2000 = 74.95% -> displays 75.0.
    // Hand-check: need x with (1499+x)/(2000+x)>=0.75 -> 1499+x>=1500+0.75x -> 0.25x>=1 -> x>=4.
    const r = calculateAttendance(1499, 2000, 75);
    expect(r.percentage).toBe(75);
    expect(r.classesNeeded).toBe(4);
    expect(r.classesCanMiss).toBe(0);
  });

  it('float guard: 0/1 at 80% needs exactly 4 (4/5 = 80%), not 5', () => {
    expect(calculateAttendance(0, 1, 80).classesNeeded).toBe(4);
  });

  it('rejects attended>total, zero total, fractional, negative, target 0/100', () => {
    expect(() => calculateAttendance(81, 80)).toThrow();
    expect(() => calculateAttendance(0, 0)).toThrow();
    expect(() => calculateAttendance(10.5, 80)).toThrow();
    expect(() => calculateAttendance(-1, 80)).toThrow();
    expect(() => calculateAttendance(60, 80, 0)).toThrow();
    expect(() => calculateAttendance(60, 80, 100)).toThrow();
    expect(() => calculateAttendance(60, 80, Number.NaN)).toThrow();
  });
});

describe('break-even-calculator regression (19 Dec 2026)', () => {
  const base = { fixedCosts: 50_000, variableCostPerUnit: 100, sellingPricePerUnit: 250 };

  it('hand-check: margin 150, ratio 60%, 334 units, revenue 83,500', () => {
    const r = calculateBreakEven(base);
    expect(r.possible).toBe(true);
    expect(r.contributionMarginPerUnit).toBe(150);
    expect(r.contributionMarginRatioPercent).toBe(60);
    expect(r.breakEvenUnits).toBe(334); // 50000/150=333.33 -> up
    expect(r.breakEvenRevenue).toBe(83_500);
  });

  it('exact division does not round up: fixed 45,000 / margin 150 = 300 units', () => {
    expect(calculateBreakEven({ ...base, fixedCosts: 45_000 }).breakEvenUnits).toBe(300);
  });

  it('zero fixed costs break even at 0 units', () => {
    const r = calculateBreakEven({ ...base, fixedCosts: 0 });
    expect(r.possible).toBe(true);
    expect(r.breakEvenUnits).toBe(0);
    expect(r.breakEvenRevenue).toBe(0);
  });

  it('price at or below variable cost is impossible, never negative units', () => {
    for (const price of [100, 99, 0]) {
      const r = calculateBreakEven({ ...base, sellingPricePerUnit: price });
      expect(r.possible).toBe(false);
      expect(r.breakEvenUnits).toBeNull();
      expect(r.breakEvenRevenue).toBeNull();
    }
  });

  it('target profit: (50,000+30,000)/150 = 533.33 -> 534 units; impossible -> null', () => {
    expect(unitsForTargetProfit(base, 30_000)).toBe(534);
    expect(unitsForTargetProfit({ ...base, sellingPricePerUnit: 100 }, 30_000)).toBeNull();
  });

  it('profit at 500 units: revenue 125,000, cost 100,000, profit 25,000; at 334 units profit is 100', () => {
    expect(profitAtUnits({ ...base, units: 500 })).toEqual({
      revenue: 125_000,
      totalCost: 100_000,
      profit: 25_000,
    });
    // 334*250=83,500; 50,000+334*100=83,400; profit 100 (first profitable volume).
    expect(profitAtUnits({ ...base, units: 334 }).profit).toBe(100);
    expect(profitAtUnits({ ...base, units: 333 }).profit).toBe(-50);
  });

  it('rejects negative/NaN/Infinity inputs and fractional units', () => {
    expect(() => calculateBreakEven({ ...base, fixedCosts: -1 })).toThrow();
    expect(() => calculateBreakEven({ ...base, variableCostPerUnit: Number.NaN })).toThrow();
    expect(() => calculateBreakEven({ ...base, sellingPricePerUnit: Infinity })).toThrow();
    expect(() => profitAtUnits({ ...base, units: 10.5 })).toThrow();
    expect(() => unitsForTargetProfit(base, -5)).toThrow();
  });
});
