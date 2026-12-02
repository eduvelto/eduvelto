// Loan & EMI Comparison Calculator — unit tests.
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import {
  AVERAGE_ADVANCE_RATE_PERCENT,
  INDICATIVE_HOME_LOAN_RATES,
  buildSchedule,
  buildScheduleCsv,
  compareLoans,
  emi,
  flatRateEmi,
  processingFee,
  totalInterest,
  totalPayment,
} from '../../tools/loanEmiComparison';

describe('emi (reducing balance) — worked example from the spec', () => {
  it('৳10,00,000 at 12%/yr over 60 months -> EMI ৳22,244.45/mo', () => {
    // r = 0.01, n = 60, (1.01)^60 ≈ 1.8166967.
    // EMI = 1000000 × 0.01 × 1.8166967 ÷ 0.8166967 ≈ 22,244.45.
    expect(emi(1000000, 12, 60)).toBe(22244.45);
  });

  it('total interest ≈ ৳3,34,667 and total payment ≈ ৳13,34,667', () => {
    // Totals come from the unrounded EMI (22,244.4477 × 60 = 13,34,666.86):
    // 13,34,666.86 − 10,00,000 = 3,34,666.86 ≈ 3,34,667 as in the spec.
    expect(totalInterest(1000000, 12, 60)).toBe(334666.86);
    expect(totalPayment(1000000, 12, 60)).toBe(1334666.86);
  });

  it('0% rate -> principal ÷ months', () => {
    // 120,000 ÷ 12 = 10,000; no interest at all.
    expect(emi(120000, 0, 12)).toBe(10000);
    expect(totalInterest(120000, 0, 12)).toBe(0);
  });

  it('short loan: ৳1,00,000 at 12% over 12 months -> ৳8,884.88/mo', () => {
    // r = 0.01, (1.01)^12 ≈ 1.1268250.
    // EMI = 100000 × 0.01 × 1.1268250 ÷ 0.1268250 ≈ 8,884.88.
    expect(emi(100000, 12, 12)).toBe(8884.88);
  });

  it('rejects bad inputs', () => {
    expect(() => emi(-1, 12, 60)).toThrow(/principal/);
    expect(() => emi(100000, -1, 60)).toThrow(/annualRatePercent/);
    expect(() => emi(100000, 12, 0)).toThrow(/months/);
    expect(() => emi(100000, 12, 12.5)).toThrow(/months/);
  });
});

describe('flatRateEmi (comparison only)', () => {
  it('৳10,00,000 at 12% flat over 60 months -> EMI ৳26,666.67, interest ৳6,00,000', () => {
    // Flat interest = 1000000 × 12% × 5 years = 6,00,000.
    // EMI = (10,00,000 + 6,00,000) ÷ 60 = 26,666.67 — dearer than the
    // reducing-balance EMI of 22,244.45 at the same rate.
    const r = flatRateEmi(1000000, 12, 60);
    expect(r.emi).toBe(26666.67);
    expect(r.totalInterest).toBe(600000);
    expect(r.totalPayment).toBe(1600000);
  });

  it('flat-rate interest is always higher than reducing-balance at the same rate', () => {
    expect(flatRateEmi(1000000, 12, 60).totalInterest).toBeGreaterThan(
      totalInterest(1000000, 12, 60),
    );
  });
});

describe('processingFee (Bangladesh Bank caps, BRPD Circular No. 11, 2021)', () => {
  it('৳10,00,000 (≤ ৳50 lakh) -> 0.5% = ৳5,000, under the ৳15,000 cap', () => {
    expect(processingFee(1000000)).toBe(5000);
  });

  it('৳50,00,000 (exactly ৳50 lakh) -> 0.5% = ৳25,000, capped at ৳15,000', () => {
    expect(processingFee(5000000)).toBe(15000);
  });

  it('৳60,00,000 (above ৳50 lakh) -> 0.3% = ৳18,000, under the ৳20,000 cap', () => {
    expect(processingFee(6000000)).toBe(18000);
  });

  it('৳1,00,00,000 -> 0.3% = ৳30,000, capped at ৳20,000', () => {
    expect(processingFee(10000000)).toBe(20000);
  });

  it('zero loan -> zero fee; negative amount rejected', () => {
    expect(processingFee(0)).toBe(0);
    expect(() => processingFee(-1)).toThrow(/amount/);
  });
});

describe('buildSchedule (amortisation)', () => {
  it('first month of the worked example: interest ৳10,000, principal ৳12,244.45', () => {
    // Month 1: interest = 10,00,000 × 1% = 10,000;
    // principal = 22,244.45 − 10,000 = 12,244.45;
    // remaining = 10,00,000 − 12,244.45 = 9,87,755.55.
    const rows = buildSchedule(1000000, 12, 60);
    expect(rows).toHaveLength(60);
    expect(rows[0]).toEqual({
      month: 1,
      emi: 22244.45,
      principalPart: 12244.45,
      interestPart: 10000,
      remainingBalance: 987755.55,
    });
  });

  it('last month ends at exactly zero and principal parts sum to the loan', () => {
    const rows = buildSchedule(1000000, 12, 60);
    expect(rows[59].remainingBalance).toBe(0);
    const principalSum = rows.reduce((sum, row) => sum + row.principalPart, 0);
    expect(Math.round(principalSum * 100) / 100).toBe(1000000);
  });

  it('interest parts shrink over time (reducing balance)', () => {
    const rows = buildSchedule(1000000, 12, 60);
    expect(rows[0].interestPart).toBeGreaterThan(rows[30].interestPart);
    expect(rows[30].interestPart).toBeGreaterThan(rows[59].interestPart);
  });

  it('0% schedule splits the principal evenly', () => {
    const rows = buildSchedule(120000, 0, 12);
    expect(rows).toHaveLength(12);
    expect(rows[0]).toEqual({
      month: 1,
      emi: 10000,
      principalPart: 10000,
      interestPart: 0,
      remainingBalance: 110000,
    });
    expect(rows[11].remainingBalance).toBe(0);
  });
});

describe('compareLoans (up to 3)', () => {
  it('flags the cheapest loan by total interest and by total cost', () => {
    // Same amount and term; the 9.5% loan must beat the 12% loan.
    // 12%: EMI 22,244.45, interest 3,34,666.86, fee 5,000, cost 13,39,666.86.
    // 9.5%: r = 0.095/12 ≈ 0.0079167, (1+r)^60 ≈ 1.6034;
    // EMI = 1000000 × 0.0079167 × 1.6034 ÷ 0.6034 ≈ 21,001.86;
    // interest = 21,001.8613 × 60 − 1,000,000 = 2,60,111.68.
    const rows = compareLoans([
      { principal: 1000000, annualRatePercent: 12, months: 60 },
      { principal: 1000000, annualRatePercent: 9.5, months: 60 },
    ]);
    expect(rows).toHaveLength(2);
    expect(rows[0].emi).toBe(22244.45);
    expect(rows[0].totalInterest).toBe(334666.86);
    expect(rows[0].processingFee).toBe(5000);
    expect(rows[0].totalCost).toBe(1339666.86);
    expect(rows[0].cheapestByTotalInterest).toBe(false);
    expect(rows[0].cheapestByTotalCost).toBe(false);
    expect(rows[1].emi).toBe(21001.86);
    expect(rows[1].totalInterest).toBe(260111.68);
    expect(rows[1].cheapestByTotalInterest).toBe(true);
    expect(rows[1].cheapestByTotalCost).toBe(true);
  });

  it('a custom processing fee overrides the Bangladesh Bank cap', () => {
    // Same loan twice, only the fee differs: interest is tied, but the
    // zero-fee loan wins on total cost.
    const rows = compareLoans([
      { principal: 1000000, annualRatePercent: 12, months: 60, processingFee: 0 },
      { principal: 1000000, annualRatePercent: 12, months: 60, processingFee: 5000 },
    ]);
    expect(rows[0].cheapestByTotalInterest).toBe(true);
    expect(rows[1].cheapestByTotalInterest).toBe(true);
    expect(rows[0].cheapestByTotalCost).toBe(true);
    expect(rows[1].cheapestByTotalCost).toBe(false);
    // 13,34,666.86 instalments + 5,000 fee = 13,39,666.86.
    expect(rows[1].totalCost).toBe(1339666.86);
  });

  it('a single loan is cheapest by definition', () => {
    const rows = compareLoans([{ principal: 500000, annualRatePercent: 11.8, months: 36 }]);
    expect(rows[0].cheapestByTotalInterest).toBe(true);
    expect(rows[0].cheapestByTotalCost).toBe(true);
  });

  it('rejects 0 loans and more than 3 loans', () => {
    expect(() => compareLoans([])).toThrow(/1 and 3/);
    const four = [
      { principal: 100000, annualRatePercent: 10, months: 12 },
      { principal: 100000, annualRatePercent: 10, months: 12 },
      { principal: 100000, annualRatePercent: 10, months: 12 },
      { principal: 100000, annualRatePercent: 10, months: 12 },
    ];
    expect(() => compareLoans(four)).toThrow(/1 and 3/);
  });
});

describe('buildScheduleCsv', () => {
  it('header plus one line per month, two decimals', () => {
    const csv = buildScheduleCsv(buildSchedule(120000, 0, 2));
    expect(csv).toBe(
      'Month,EMI,Principal,Interest,Remaining Balance\n' +
        '1,60000.00,60000.00,0.00,60000.00\n' +
        '2,60000.00,60000.00,0.00,0.00',
    );
  });
});

describe('indicative rates', () => {
  it('average advance rate yardstick is 11.80% (Sep 2026, Bangladesh Bank)', () => {
    expect(AVERAGE_ADVANCE_RATE_PERCENT).toBe(11.8);
  });

  it('indicative home-loan rates include EBL 9.5% and Janata Bank 14%', () => {
    const byBank = new Map(INDICATIVE_HOME_LOAN_RATES.map((r) => [r.bank, r.ratePercent]));
    expect(byBank.get('EBL')).toBe(9.5);
    expect(byBank.get('Standard Chartered')).toBe(10.5);
    expect(byBank.get('MTB')).toBe(10.5);
    expect(byBank.get('Prime Bank')).toBe(10.5);
    expect(byBank.get('City Bank')).toBe(11);
    expect(byBank.get('Dhaka Bank')).toBe(11);
    expect(byBank.get('DBBL')).toBe(11.5);
    expect(byBank.get('BRAC Bank')).toBe(11.97);
    expect(byBank.get('Bank Asia')).toBe(13.5);
    expect(byBank.get('Janata Bank')).toBe(14);
  });
});
