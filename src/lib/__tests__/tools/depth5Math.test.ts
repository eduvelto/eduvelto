import { describe, expect, it } from 'vitest';
import { averageOf, parseNumberList, simplifyRatio, solveQuadratic, solveRatio } from '../../tools/mathTools';
import { fuelCost, distanceForBudget, monthsToReachTarget, savingsGoalMonthly } from '../../tools/financeNew';
import { calculateTip } from '../../tools/tipCalculator';
import { settleUp, splitByShares, splitEqually } from '../../tools/expenseSplitter';
import { convertCurrency, formatRate } from '../../tools/currencyConvert';

describe('depth5 average / ratio / quadratic', () => {
  it('parseNumberList: Bangla digits ok, hex/Infinity rejected, cap enforced', () => {
    expect(parseNumberList('১০, ২০, ৩০')).toEqual([10, 20, 30]);
    expect(parseNumberList('0x10, 5')).toBeNull();
    expect(parseNumberList('Infinity, 5')).toBeNull();
    expect(parseNumberList(Array(10001).fill('1').join(','))).toBeNull();
  });
  it('averageOf: huge values keep a finite mean; tiny mean is not 0', () => {
    const r = averageOf([1e308, 1e308]);
    expect(r?.mean).toBe(1e308);
    expect(Number.isFinite(r?.sum)).toBe(false); // sum honestly too large
    expect(averageOf([0.0000001])?.mean).toBeCloseTo(1e-7, 12);
    expect(averageOf([Number.NaN])).toBeNull();
    expect(averageOf([])).toBeNull();
  });
  it('simplifyRatio: decimals, signs, zero', () => {
    expect(simplifyRatio(1.5, 2.5)?.text).toBe('3 : 5');
    expect(simplifyRatio(12, 18)?.text).toBe('2 : 3');
    expect(simplifyRatio(-4, 6)?.text).toBe('-2 : 3');
    expect(simplifyRatio(0, 5)).toBeNull();
    expect(simplifyRatio(0.1, 0.3)?.text).toBe('1 : 3');
  });
  it('solveRatio: no intermediate overflow, tiny result preserved', () => {
    expect(solveRatio(1e200, 1e200, 1e200)).toBe(1e200);
    expect(solveRatio(3, 4, 9)).toBe(12);
    expect(solveRatio(1e7, 1, 1)).toBeCloseTo(1e-7, 12);
    expect(solveRatio(0, 4, 9)).toBeNull();
  });
  it('solveQuadratic: scaled huge coefficients, complex im positive, bn+en steps', () => {
    const huge = solveQuadratic(1e200, -3e200, 2e200);
    expect(huge?.nature).toBe('two-real');
    expect(huge?.roots.map((r) => r.re).sort()).toEqual([1, 2]);
    const cx = solveQuadratic(-1, 0, -1);
    expect(cx?.nature).toBe('complex');
    expect(cx?.roots[0].im).toBe(1);
    expect(cx?.roots[1].im).toBe(-1);
    expect(cx?.stepsEn.join(' ')).toMatch(/no real roots/);
    expect(solveQuadratic(1, -2, 1)?.nature).toBe('one-real');
    expect(solveQuadratic(0, 2, 1)).toBeNull();
    expect(solveQuadratic(Number.NaN, 1, 1)).toBeNull();
  });
});

describe('depth5 fuel / savings', () => {
  it('fuelCost rejects Infinity and fractional trips; tiny litres not 0', () => {
    expect(() => fuelCost({ distanceKm: Infinity, mileageKmPerLitre: 10, pricePerLitre: 165 })).toThrow();
    expect(() => fuelCost({ distanceKm: 100, mileageKmPerLitre: 10, pricePerLitre: 165, tripsPerMonth: 2.5 })).toThrow(/whole number/);
    expect(fuelCost({ distanceKm: 0.04, mileageKmPerLitre: 10, pricePerLitre: 165 }).litres).toBeCloseTo(0.004, 6);
    expect(() => distanceForBudget(100, 10, 0)).toThrow(/more than 0/);
  });
  it('savings: fractional months and absurd reverse horizon rejected', () => {
    expect(() => savingsGoalMonthly({ target: 120000, months: 1.5 })).toThrow(/whole number/);
    expect(() => monthsToReachTarget(1e12, 1, 0)).toThrow(/too long/);
    expect(monthsToReachTarget(120000, 5000, 0)).toBe(24);
  });
});

describe('depth5 tip / expense / currency', () => {
  it('tip: remainder stated, absurd percent and overflow rejected', () => {
    const r = calculateTip({ bill: 100, tipPercent: 0, people: 3 });
    expect(r.perPerson).toBe(33.33);
    expect(r.perPersonRemainder).toBe(0.01);
    expect(() => calculateTip({ bill: 100, tipPercent: 1001, people: 1 })).toThrow(/at most 1000/);
    expect(() => calculateTip({ bill: 1e308, tipPercent: 1000, people: 1 })).toThrow(/too large/);
  });
  it('expense: cent-exact equal amounts, drift never to a zero share, settle exact', () => {
    expect(splitEqually(100, 3).amounts).toEqual([33.34, 33.33, 33.33]);
    const shares = splitByShares(100, [1, 1, 1, 0]);
    expect(shares.amounts[3]).toBe(0);
    expect(shares.amounts.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 2);
    const settled = settleUp([
      { name: 'A', paid: 100 },
      { name: 'B', paid: 0 },
      { name: 'C', paid: 0 },
    ]);
    const paidBack = settled.transfers.reduce((a, t) => a + t.amount, 0);
    expect(paidBack).toBeCloseTo(66.66, 2);
    expect(settled.balances.reduce((a, b) => a + b.net, 0)).toBeCloseTo(0, 2);
  });
  it('currency: user rate only, overflow null, small reverse rate visible', () => {
    expect(convertCurrency(100, 121.5)?.result).toBe(12150);
    expect(convertCurrency(1e308, 10)).toBeNull();
    expect(convertCurrency(-5, 10)).toBeNull();
    expect(convertCurrency(100, 0)).toBeNull();
    expect(formatRate(0.0000004)).toBe('4e-7');
    expect(formatRate(121.5)).toBe('121.5');
  });
});
