import { describe, expect, it } from 'vitest';
import { calculateInvoice } from '../../tools/invoice';
import { calculateBreakEven, profitAtUnits, unitsForTargetProfit } from '../../tools/breakEven';
import { calculateBudget } from '../../tools/budgetPlanner';
import { calculateCashOutCharge } from '../../tools/bkashNagad';
import { calculateBankEmi, calculateDps, calculateFdr } from '../../tools/bankEmiDpsFdr';
import { compareLoans, flatRateEmi } from '../../tools/loanEmiComparison';
import { planWeddingBudget } from '../../tools/weddingBudget';
import { calculateTimesheetInvoice, parseTimeEntries } from '../../tools/timesheetInvoice';
import { parseLocalizedNumber } from '../../tools/banglaDigits';

const HUGE = 1e308;

describe('depth8 finance slice', () => {
  it('invoice: guide example, tax cap, overflow throws instead of Infinity', () => {
    expect(
      calculateInvoice({
        items: [
          { description: 'a', quantity: 2, unitPrice: 500 },
          { description: 'b', quantity: 3, unitPrice: 200 },
        ],
        taxPercent: 5,
      }),
    ).toEqual({ subtotal: 1600, tax: 80, grandTotal: 1680, lineTotals: [1000, 600] });
    expect(() =>
      calculateInvoice({ items: [{ description: 'a', quantity: 1, unitPrice: 100 }], taxPercent: 101 }),
    ).toThrow(/between 0 and 100/);
    expect(() =>
      calculateInvoice({ items: [{ description: 'a', quantity: HUGE, unitPrice: HUGE }], taxPercent: 0 }),
    ).toThrow(/too large/);
  });

  it('timesheet: guide example, pipe inside description, overflow throws', () => {
    const base = {
      businessName: '', businessLines: '', clientName: '', clientLines: '',
      currencyCode: 'BDT', docNumber: '', date: '', dueDate: '',
    };
    const r = calculateTimesheetInvoice({
      ...base,
      entriesText: '2026-12-01 | 7:30 | Site visit\n2026-12-02 | 2.5 | Report',
      hourlyRate: 1000,
      taxPercent: 5,
    });
    expect(r.totalHours).toBe(10);
    expect(r.subtotal).toBe(10000);
    expect(r.tax).toBe(500);
    expect(r.total).toBe(10500);
    expect(parseTimeEntries('2026-12-01 | 7.5 | Work | phase 2')[0].description).toBe('Work | phase 2');
    expect(() =>
      calculateTimesheetInvoice({ ...base, entriesText: '2026-12-01 | 999999 | x', hourlyRate: HUGE, taxPercent: 0 }),
    ).toThrow(/too large/);
  });

  it('break-even: guide example, tiny margin, overflow throws', () => {
    const input = { fixedCosts: 50000, variableCostPerUnit: 100, sellingPricePerUnit: 250 };
    expect(calculateBreakEven(input).breakEvenUnits).toBe(334);
    expect(unitsForTargetProfit(input, 30000)).toBe(534);
    const tiny = calculateBreakEven({ fixedCosts: 1000, variableCostPerUnit: 100, sellingPricePerUnit: 100.004 });
    expect(tiny.possible).toBe(true);
    expect(tiny.breakEvenUnits).toBe(250000);
    expect(() =>
      calculateBreakEven({ fixedCosts: HUGE, variableCostPerUnit: 0, sellingPricePerUnit: 0.01 }),
    ).toThrow(/too large/);
    expect(() =>
      profitAtUnits({ fixedCosts: 0, variableCostPerUnit: HUGE, sellingPricePerUnit: HUGE, units: 100 }),
    ).toThrow(/too large/);
  });

  it('budget: guide example, income 0, overflow throws', () => {
    const r = calculateBudget({ income: 30000, housing: 10000, food: 8000, transport: 2000, utilities: 1500, other: 2500 });
    expect(r.totalExpenses).toBe(24000);
    expect(r.remaining).toBe(6000);
    expect(r.savingsRate).toBe(20);
    const zero = calculateBudget({ income: 0, housing: 5000, food: 0, transport: 0, utilities: 0, other: 0 });
    expect(zero.remaining).toBe(-5000);
    expect(zero.savingsRate).toBe(0);
    expect(() =>
      calculateBudget({ income: HUGE, housing: HUGE, food: HUGE, transport: 0, utilities: 0, other: 0 }),
    ).toThrow(/too large/);
  });

  it('bkash/nagad: guide example, reverse model, rate cap, overflow', () => {
    // Forward: receive 5,000 in hand, 5,075 leaves the balance.
    expect(calculateCashOutCharge({ amount: 5000, chargeRatePercent: 1.5 })).toEqual({
      charge: 75,
      total: 5075,
    });
    // Reverse (same model): 10,000 in hand at 1.5% needs 10,150 balance.
    expect(calculateCashOutCharge({ amount: 10000, chargeRatePercent: 1.5 }).total).toBe(10150);
    expect(() => calculateCashOutCharge({ amount: 1000, chargeRatePercent: 101 })).toThrow(/between 0 and 100/);
    expect(() => calculateCashOutCharge({ amount: HUGE, chargeRatePercent: 100 })).toThrow(/too large/);
  });

  it('bank EMI/DPS/FDR: guide examples recomputed, caps', () => {
    const emi = calculateBankEmi({ loanAmount: 500000, annualRatePercent: 12, years: 1 });
    expect(emi.emi).toBe(44424.39);
    expect(emi.totalPayment).toBe(533092.73);
    expect(emi.totalInterest).toBe(33092.73);
    const dps = calculateDps({ monthlyDeposit: 5000, annualRatePercent: 8, months: 60 });
    expect(dps.maturityValue).toBe(367384.28);
    expect(dps.interestEarned).toBe(67384.28);
    expect(calculateFdr({ principal: 100000, annualRatePercent: 8, years: 1 })).toEqual({
      maturityValue: 108243.22,
      interestEarned: 8243.22,
    });
    expect(() => calculateBankEmi({ loanAmount: 100000, annualRatePercent: 9, years: 101 })).toThrow(/up to 100/);
    expect(() => calculateBankEmi({ loanAmount: 100000, annualRatePercent: 101, years: 5 })).toThrow(/between 0 and 100/);
    expect(() => calculateDps({ monthlyDeposit: 5000, annualRatePercent: 8, months: 1441 })).toThrow(/up to 1440/);
    expect(() => calculateDps({ monthlyDeposit: 5000, annualRatePercent: 101, months: 60 })).toThrow(/between 0 and 100/);
  });

  it('loan comparison: guide example, rate cap, flat overflow', () => {
    const rows = compareLoans([
      { principal: 1000000, annualRatePercent: 12, months: 60 },
      { principal: 1000000, annualRatePercent: 10, months: 60 },
    ]);
    expect(rows[0].emi).toBe(22244.45);
    expect(rows[0].totalInterest).toBe(334666.86);
    expect(rows[1].emi).toBe(21247.04);
    expect(rows[1].totalInterest).toBe(274822.68);
    expect(rows[1].cheapestByTotalInterest).toBe(true);
    expect(() => compareLoans([{ principal: 100000, annualRatePercent: 101, months: 12 }])).toThrow(
      /between 0 and 100/,
    );
    expect(() => flatRateEmi(HUGE, 100, 1200)).toThrow(/too large/);
  });

  it('wedding: guide example, whole guests, contingency cap, overflow', () => {
    const r = planWeddingBudget({
      guests: 300, perPlateCost: 800, venueCost: 150000, decorationCost: 80000,
      photographyCost: 60000, attireCost: 50000, otherCost: 20000, contingencyPercent: 10,
    });
    expect(r.foodCost).toBe(240000);
    expect(r.subtotal).toBe(600000);
    expect(r.contingencyAmount).toBe(60000);
    expect(r.total).toBe(660000);
    expect(r.costPerGuest).toBe(2200);
    const base = { perPlateCost: 800, venueCost: 0, decorationCost: 0, photographyCost: 0, attireCost: 0 };
    expect(() => planWeddingBudget({ ...base, guests: 2.5 })).toThrow(/whole number/);
    expect(() => planWeddingBudget({ ...base, guests: 300, contingencyPercent: 101 })).toThrow(/between 0 and 100/);
    expect(() => planWeddingBudget({ ...base, guests: 300, perPlateCost: HUGE })).toThrow(/too large/);
  });

  it('Bangla-digit inputs parse for every finance field', () => {
    expect(parseLocalizedNumber('৫০,০০০')).toBe(50000);
    expect(parseLocalizedNumber('১.৫')).toBe(1.5);
    expect(parseLocalizedNumber('')).toBeNull();
    expect(parseLocalizedNumber('abc')).toBeNull();
  });
});
