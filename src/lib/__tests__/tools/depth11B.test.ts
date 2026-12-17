// Depth-11 slice B: gold / gas / overtime / mess-meal / blood-pressure /
// pace / probability / standard-deviation edge cases (17 Dec 2026).
import { describe, expect, it } from 'vitest';
import { calculateGoldValue, weightToGrams } from '../../tools/goldValue';
import { breakEvenM3, compareGasBill, meteredBill, prepaidDaysRemaining } from '../../tools/gasBill';
import { calculateOvertimePay } from '../../tools/overtimePay';
import { calculateMessMeal } from '../../tools/messMeal';
import { classifyBloodPressure } from '../../tools/healthVitals';
import { calculatePace, formatPace, paceForTarget, timeForPace } from '../../tools/bodyMetrics';
import { probabilityOf, standardDeviationOf } from '../../tools/mathTools';

describe('gold value depth', () => {
  it('rejects zero weight instead of a fake ৳0 headline', () => {
    expect(() => calculateGoldValue({ bhori: 0, ana: 0, ratti: 0, grams: 0, ratePerBhori: 150000, karat: 22 }))
      .toThrow(/weight/i);
  });
  it('rejects overflowing weight/value with an honest too-large error', () => {
    expect(() => weightToGrams({ bhori: 1e307 })).toThrow(/too large/i);
    expect(() => calculateGoldValue({ bhori: 1e308, ratePerBhori: 1e308, karat: 24 })).toThrow(/too large/i);
    expect(() => calculateGoldValue({ bhori: 2, ratePerBhori: 1e308, karat: 24 })).toThrow(/too large/i);
  });
  it('keeps the worked example exact', () => {
    const r = calculateGoldValue({ bhori: 2, ratePerBhori: 150000, karat: 22 });
    expect(r.valueBdt).toBe(275000);
    expect(r.grams).toBe(23.328);
  });
});

describe('gas bill depth', () => {
  it('rejects an unknown burner instead of silently billing single', () => {
    expect(() => compareGasBill('triple' as never, 70)).toThrow(/burner/i);
  });
  it('rejects overflowing metered / break-even / prepaid results', () => {
    expect(() => meteredBill(1e308)).toThrow(/too large/i);
    expect(() => breakEvenM3('double', { doubleBurnerMonthly: 1080, singleBurnerMonthly: 990, meteredRatePerM3: 1e-308 }))
      .toThrow(/too large/i);
    expect(() => prepaidDaysRemaining(1e308, 1e-308)).toThrow(/too large/i);
  });
  it('keeps examples exact', () => {
    expect(compareGasBill('double', 70)).toMatchObject({ fixed: 1080, metered: 1260, cheaper: 'fixed', breakEvenM3: 60 });
    expect(prepaidDaysRemaining(900, 2)).toBe(25);
  });
});

describe('overtime pay depth', () => {
  it('rejects overflowing pay and impossible monthly hours', () => {
    expect(() => calculateOvertimePay({ monthlyBasic: 1e308, overtimeHours: 20 })).toThrow(/too large/i);
    expect(() => calculateOvertimePay({ monthlyBasic: 20000, overtimeHours: 20, divisor: 1e-308 })).toThrow(/too large/i);
    expect(() => calculateOvertimePay({ monthlyBasic: 20000, overtimeHours: 745 })).toThrow(/744/);
  });
  it('keeps the Labour Act example exact', () => {
    expect(calculateOvertimePay({ monthlyBasic: 20000, overtimeHours: 20 }).overtimePay).toBe(3846.15);
  });
});

describe('mess meal depth', () => {
  it('allocates paisa-exact shares that sum to the real totals', () => {
    const r = calculateMessMeal({
      bazarCost: 100, sharedCost: 100,
      members: [
        { name: 'A', meals: 1, deposit: 0 },
        { name: 'B', meals: 1, deposit: 0 },
        { name: 'C', meals: 1, deposit: 0 },
      ],
    });
    const sum = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) * 100) / 100;
    expect(sum(r.members.map((m) => m.mealCost))).toBe(100);
    expect(sum(r.members.map((m) => m.sharedShare))).toBe(100);
    expect(sum(r.members.map((m) => m.totalCost))).toBe(200);
    // Rounded display can no longer claim ৳67 × 3 for a ৳200 account.
    expect(r.members.map((m) => m.totalCost)).toEqual([66.67, 66.67, 66.66]);
  });
  it('keeps the exact example unchanged', () => {
    const r = calculateMessMeal({
      bazarCost: 18000, sharedCost: 3000,
      members: [
        { name: 'A', meals: 60, deposit: 4000 },
        { name: 'B', meals: 50, deposit: 4000 },
        { name: 'C', meals: 40, deposit: 4000 },
      ],
    });
    expect(r.mealRate).toBe(120);
    expect(r.members[0].totalCost).toBe(8200);
    expect(r.members[0].balance).toBe(-4200);
  });
});

describe('blood pressure depth', () => {
  it('rejects fractional readings (mmHg readings are whole numbers)', () => {
    expect(() => classifyBloodPressure(119.5, 79.5)).toThrow(/whole/i);
  });
  it('reports pulse pressure and mean arterial pressure', () => {
    const r = classifyBloodPressure(120, 80);
    expect(r.category).toBe('stage1'); // diastolic 80 is stage 1
    expect(r.pulsePressure).toBe(40);
    expect(r.meanArterialPressure).toBe(93.33);
    expect(classifyBloodPressure(118, 76).category).toBe('normal');
    expect(classifyBloodPressure(180, 120).category).toBe('stage2');
    expect(classifyBloodPressure(181, 70).category).toBe('crisis');
  });
});

describe('pace depth', () => {
  it('rejects overflowing pace/speed instead of Infinity:NaN', () => {
    expect(() => calculatePace({ distanceKm: 1e-308, hours: 1, minutes: 0, seconds: 0 })).toThrow(/too large/i);
    expect(() => calculatePace({ distanceKm: 1e308, hours: 0, minutes: 0, seconds: 1 })).toThrow(/too large/i);
    expect(() => timeForPace(1e308, 1e308)).toThrow(/too large/i);
    expect(() => formatPace(-1.5)).toThrow();
    expect(() => formatPace(Number.NaN)).toThrow();
  });
  it('keeps the 5 km / 30 min example exact', () => {
    const r = calculatePace({ distanceKm: 5, hours: 0, minutes: 30, seconds: 0 });
    expect(r.paceFormatted).toBe('6:00');
    expect(r.speedKmh).toBe(10);
    expect(paceForTarget(5, 25).paceFormatted).toBe('5:00');
    expect(timeForPace(10, 6)).toBe(60);
  });
});

describe('probability depth', () => {
  it('gives the simplified fraction and odds', () => {
    const r = probabilityOf(2, 6);
    expect(r).toMatchObject({ simplifiedNum: 1, simplifiedDen: 3 });
    expect(probabilityOf(1, 6)).toMatchObject({ simplifiedNum: 1, simplifiedDen: 6, oddsAgainst: 5 });
    expect(probabilityOf(6, 6)?.oddsAgainst).toBe(0);
    expect(probabilityOf(0, 6)?.oddsAgainst).toBeNull();
  });
  it('rejects counts beyond exact integer range', () => {
    expect(probabilityOf(1e20, 3e20)).toBeNull();
  });
  it('never rounds a tiny probability to a fake zero', () => {
    expect(probabilityOf(1, 1_000_000_000)?.percent).toBeGreaterThan(0);
  });
});

describe('standard deviation depth', () => {
  it('handles huge equal values without Infinity', () => {
    const r = standardDeviationOf([1e308, 1e308]);
    expect(r).toMatchObject({ mean: 1e308, populationSd: 0, populationVariance: 0 });
  });
  it('returns null when the variance itself cannot be represented', () => {
    expect(standardDeviationOf([1e308, -1e308])).toBeNull();
  });
  it('reports sum of squared deviations for worked steps', () => {
    const r = standardDeviationOf([2, 4, 4, 4, 5, 5, 7, 9]);
    expect(r?.mean).toBe(5);
    expect(r?.sumSquaredDeviations).toBe(32);
    expect(r?.populationSd).toBe(2);
  });
});
