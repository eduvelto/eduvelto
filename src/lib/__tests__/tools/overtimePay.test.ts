// Overtime Pay Calculator — unit tests.
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import {
  DEFAULT_HOURS_DIVISOR,
  LABOUR_ACT_OVERTIME_MULTIPLIER,
  calculateOvertimePay,
} from '../../tools/overtimePay';

describe('calculateOvertimePay — worked example from the spec', () => {
  it('basic ৳20,000, 20 hrs, 2×, ÷208 -> ৳3,846.15', () => {
    // Hourly = 20000 ÷ 208 = 96.1538… -> ৳96.15.
    // Overtime rate = 96.1538… × 2 = 192.3076… -> ৳192.31.
    // Pay = 192.3076… × 20 = ৳3,846.15.
    const r = calculateOvertimePay({ monthlyBasic: 20000, overtimeHours: 20 });
    expect(r.ordinaryHourlyRate).toBe(96.15);
    expect(r.overtimeHourlyRate).toBe(192.31);
    expect(r.overtimePay).toBe(3846.15);
    expect(r.multiplier).toBe(2);
    expect(r.divisor).toBe(208);
  });

  it('zero hours pays zero', () => {
    const r = calculateOvertimePay({ monthlyBasic: 20000, overtimeHours: 0 });
    expect(r.overtimePay).toBe(0);
    expect(r.ordinaryHourlyRate).toBe(96.15);
  });

  it('custom multiplier 1.5× and custom divisor 176 change the result', () => {
    // Hourly = 20000 ÷ 176 = 113.6363… -> 113.64.
    // Overtime rate = 113.6363… × 1.5 = 170.4545… -> 170.45.
    // Pay = 170.4545… × 10 = ৳1,704.55.
    const r = calculateOvertimePay({
      monthlyBasic: 20000,
      overtimeHours: 10,
      multiplier: 1.5,
      divisor: 176,
    });
    expect(r.ordinaryHourlyRate).toBe(113.64);
    expect(r.overtimeHourlyRate).toBe(170.45);
    expect(r.overtimePay).toBe(1704.55);
  });
});

describe('overtime constants', () => {
  it('Labour Act 2006 §108 multiplier is 2 and the default divisor is 208', () => {
    expect(LABOUR_ACT_OVERTIME_MULTIPLIER).toBe(2);
    expect(DEFAULT_HOURS_DIVISOR).toBe(208);
  });
});

describe('calculateOvertimePay validation', () => {
  it('rejects negative basic or hours, and a zero multiplier or divisor', () => {
    expect(() => calculateOvertimePay({ monthlyBasic: -1, overtimeHours: 10 })).toThrow(/monthlyBasic/);
    expect(() => calculateOvertimePay({ monthlyBasic: 20000, overtimeHours: -1 })).toThrow(/overtimeHours/);
    expect(() => calculateOvertimePay({ monthlyBasic: 20000, overtimeHours: 10, multiplier: 0 })).toThrow(/multiplier/);
    expect(() => calculateOvertimePay({ monthlyBasic: 20000, overtimeHours: 10, divisor: 0 })).toThrow(/divisor/);
  });
});
