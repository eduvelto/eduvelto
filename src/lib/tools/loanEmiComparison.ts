// Eduvelto — Loan & EMI Comparison Calculator logic (2 Dec 2026).
//
// Reducing-balance EMI (shared engine — the formula lives in
// src/lib/tools/emiEngine.ts and is NOT repeated here):
//   EMI = P × r × (1+r)ⁿ ÷ ((1+r)ⁿ − 1), r = monthly rate, n = months.
// Flat-rate EMI (shown only for comparison):
//   EMI = (P + P × annual rate × years) ÷ n.
//
// Verified facts baked in here:
// - Bangladesh Bank processing-fee caps (BRPD Circular No. 11, 2021):
//   loan ≤ ৳50 lakh → up to 0.50%, max ৳15,000; above ৳50 lakh →
//   up to 0.30%, max ৳20,000. No separate application fee.
// - Average advance rate of scheduled banks ≈ 11.80% (Sep 2026,
//   Bangladesh Bank) — the default yardstick rate, never a quote.
// - Indicative home-loan starting rates, re-checked 2 Dec 2026:
//   EBL from 9.5%, Standard Chartered / MTB / Prime Bank 10.5%,
//   City Bank / Dhaka Bank 11%, DBBL 11.5%, BRAC Bank 11.97%,
//   Bank Asia 13.5%, Janata Bank 14%. Rates are floating (Bangladesh
//   Bank withdrew the SMART reference system, May 2024); each bank
//   declares its own rates.
// Pure logic: no React, no network, no storage.

import { calculateEmi } from './emiEngine';

/** Average advance rate of scheduled banks, Sep 2026 (Bangladesh Bank). */
export const AVERAGE_ADVANCE_RATE_PERCENT = 11.8;

/** Processing-fee cap tier boundary: ৳50 lakh. */
export const PROCESSING_FEE_TIER_BOUNDARY = 5_000_000;
/** At or below ৳50 lakh: up to 0.50%, capped at ৳15,000. */
export const PROCESSING_FEE_LOW_RATE_PERCENT = 0.5;
export const PROCESSING_FEE_LOW_CAP = 15_000;
/** Above ৳50 lakh: up to 0.30%, capped at ৳20,000. */
export const PROCESSING_FEE_HIGH_RATE_PERCENT = 0.3;
export const PROCESSING_FEE_HIGH_CAP = 20_000;

/** Bangladesh Bank circular behind the processing-fee caps. */
export const PROCESSING_FEE_CIRCULAR = 'BRPD Circular No. 11, 2021';

export interface IndicativeBankRate {
  bank: string;
  /** Indicative starting rate in percent per year. */
  ratePercent: number;
}

/** Indicative home-loan starting rates — Dec 2026, confirm with the bank. */
export const INDICATIVE_HOME_LOAN_RATES: IndicativeBankRate[] = [
  { bank: 'EBL', ratePercent: 9.5 },
  { bank: 'Standard Chartered', ratePercent: 10.5 },
  { bank: 'MTB', ratePercent: 10.5 },
  { bank: 'Prime Bank', ratePercent: 10.5 },
  { bank: 'City Bank', ratePercent: 11 },
  { bank: 'Dhaka Bank', ratePercent: 11 },
  { bank: 'DBBL', ratePercent: 11.5 },
  { bank: 'BRAC Bank', ratePercent: 11.97 },
  { bank: 'Bank Asia', ratePercent: 13.5 },
  { bank: 'Janata Bank', ratePercent: 14 },
];

export interface LoanTerms {
  /** Loan principal (amount borrowed). Must be >= 0. */
  principal: number;
  /** Annual interest rate in percent. Must be >= 0. */
  annualRatePercent: number;
  /** Number of monthly payments. Must be a positive integer. */
  months: number;
}

export interface LoanComparisonInput extends LoanTerms {
  /**
   * One-off processing fee. Optional — when omitted, the Bangladesh Bank
   * cap for the loan amount is used (see processingFee()).
   */
  processingFee?: number;
}

export interface LoanComparisonRow {
  index: number;
  principal: number;
  annualRatePercent: number;
  months: number;
  /** Monthly instalment (reducing balance). */
  emi: number;
  /** Total interest over the term (EMI × months − principal). */
  totalInterest: number;
  /** Total of the instalments (EMI × months). */
  totalPayment: number;
  /** One-off processing fee used for this loan. */
  processingFee: number;
  /** Everything paid in total: instalments + processing fee. */
  totalCost: number;
  /** True when this loan has the lowest total interest of the set. */
  cheapestByTotalInterest: boolean;
  /** True when this loan has the lowest total cost of the set. */
  cheapestByTotalCost: boolean;
}

export interface ScheduleRow {
  month: number;
  emi: number;
  principalPart: number;
  interestPart: number;
  remainingBalance: number;
}

export interface FlatRateResult {
  /** Monthly instalment under the flat-rate method. */
  emi: number;
  /** Total of the instalments (EMI × months). */
  totalPayment: number;
  /** Total interest under the flat-rate method. */
  totalInterest: number;
}

/** Round money to two decimals (half away from zero via Math.round). */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function validateTerms(principal: number, annualRatePercent: number, months: number): void {
  if (!Number.isFinite(principal) || principal < 0) {
    throw new Error('principal must be a number of 0 or more');
  }
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 100) {
    throw new Error('annualRatePercent must be between 0 and 100');
  }
  if (!Number.isFinite(months) || months <= 0 || !Number.isInteger(months) || months > 1200) {
    throw new Error('months must be a positive integer up to 1200');
  }
}

/**
 * Reducing-balance EMI for one loan. At 0% the EMI is simply P ÷ n.
 *
 * Hand-check: ৳10,00,000 at 12%/yr over 60 months -> r = 0.01,
 * (1.01)^60 ≈ 1.8166967, EMI = 1000000 × 0.01 × 1.8166967 ÷ 0.8166967
 * ≈ 22,244.45; total interest ≈ 3,34,667.
 */
export function emi(principal: number, annualRatePercent: number, months: number): number {
  validateTerms(principal, annualRatePercent, months);
  return calculateEmi({ principal, annualRatePercent, months }).emi;
}

/** Total interest (reducing balance) for one loan. */
export function totalInterest(principal: number, annualRatePercent: number, months: number): number {
  validateTerms(principal, annualRatePercent, months);
  return calculateEmi({ principal, annualRatePercent, months }).totalInterest;
}

/** Total of the instalments (reducing balance) for one loan. */
export function totalPayment(principal: number, annualRatePercent: number, months: number): number {
  validateTerms(principal, annualRatePercent, months);
  return calculateEmi({ principal, annualRatePercent, months }).totalPayment;
}

/**
 * Flat-rate EMI, for comparison only: interest is charged on the FULL
 * principal for the whole term, so it always costs more than the
 * reducing-balance EMI at the same rate.
 *
 * Hand-check: ৳10,00,000 at 12%/yr flat over 60 months ->
 * interest = 1000000 × 12% × 5 = 6,00,000; EMI = 16,00,000 ÷ 60
 * = 26,666.67 (vs 22,244.45 reducing-balance).
 */
export function flatRateEmi(
  principal: number,
  annualRatePercent: number,
  months: number,
): FlatRateResult {
  validateTerms(principal, annualRatePercent, months);
  const interest = (principal * annualRatePercent * months) / 100 / 12;
  const total = principal + interest;
  if (!Number.isFinite(interest) || !Number.isFinite(total)) {
    throw new Error('result is too large to show exactly');
  }
  return {
    emi: roundMoney(total / months),
    totalPayment: roundMoney(total),
    totalInterest: roundMoney(interest),
  };
}

/**
 * Bangladesh Bank processing-fee cap (BRPD Circular No. 11, 2021):
 * ≤ ৳50 lakh → 0.50% capped at ৳15,000; above → 0.30% capped at ৳20,000.
 *
 * Hand-checks: ৳10,00,000 → 0.5% = 5,000 (under the cap);
 * ৳50,00,000 → 0.5% = 25,000 → capped at 15,000;
 * ৳1,00,00,000 → 0.3% = 30,000 → capped at 20,000.
 */
export function processingFee(amount: number): number {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('amount must be a number of 0 or more');
  }
  if (amount <= PROCESSING_FEE_TIER_BOUNDARY) {
    return roundMoney(
      Math.min((amount * PROCESSING_FEE_LOW_RATE_PERCENT) / 100, PROCESSING_FEE_LOW_CAP),
    );
  }
  return roundMoney(
    Math.min((amount * PROCESSING_FEE_HIGH_RATE_PERCENT) / 100, PROCESSING_FEE_HIGH_CAP),
  );
}

/**
 * Month-by-month amortisation schedule (reducing balance). The last
 * month is adjusted so the remaining balance lands exactly on 0.
 *
 * Hand-check (first month of the ৳10,00,000 / 12% / 60-month loan):
 * interest = 10,00,000 × 1% = 10,000; principal part = 22,244.45 −
 * 10,000 = 12,244.45; remaining = 9,87,755.55.
 */
export function buildSchedule(
  principal: number,
  annualRatePercent: number,
  months: number,
): ScheduleRow[] {
  validateTerms(principal, annualRatePercent, months);
  const monthlyEmi = emi(principal, annualRatePercent, months);
  const monthlyRate = annualRatePercent / 100 / 12;
  const rows: ScheduleRow[] = [];
  let balance = principal;
  for (let month = 1; month <= months; month += 1) {
    const interestPart = roundMoney(balance * monthlyRate);
    if (month === months) {
      // Last month: clear whatever is left, so the balance ends at 0.
      const principalPart = roundMoney(balance);
      rows.push({
        month,
        emi: roundMoney(principalPart + interestPart),
        principalPart,
        interestPart,
        remainingBalance: 0,
      });
    } else {
      const principalPart = roundMoney(monthlyEmi - interestPart);
      balance = roundMoney(balance - principalPart);
      rows.push({ month, emi: monthlyEmi, principalPart, interestPart, remainingBalance: balance });
    }
  }
  return rows;
}

/**
 * Compare 1–3 loans side by side. Each row carries its EMI, total
 * interest, total payment and total cost (instalments + processing
 * fee), plus flags for the cheapest loan by total interest and by
 * total cost. Throws when given 0 loans or more than 3.
 */
export function compareLoans(loans: LoanComparisonInput[]): LoanComparisonRow[] {
  if (!Array.isArray(loans) || loans.length === 0 || loans.length > 3) {
    throw new Error('compareLoans needs between 1 and 3 loans');
  }
  const rows: LoanComparisonRow[] = loans.map((loan, index) => {
    validateTerms(loan.principal, loan.annualRatePercent, loan.months);
    const fee =
      loan.processingFee === undefined ? processingFee(loan.principal) : loan.processingFee;
    if (!Number.isFinite(fee) || fee < 0) {
      throw new Error('processingFee must be a number of 0 or more');
    }
    const result = calculateEmi({
      principal: loan.principal,
      annualRatePercent: loan.annualRatePercent,
      months: loan.months,
    });
    return {
      index,
      principal: loan.principal,
      annualRatePercent: loan.annualRatePercent,
      months: loan.months,
      emi: result.emi,
      totalInterest: result.totalInterest,
      totalPayment: result.totalPayment,
      processingFee: roundMoney(fee),
      totalCost: roundMoney(result.totalPayment + fee),
      cheapestByTotalInterest: false,
      cheapestByTotalCost: false,
    };
  });
  const minInterest = Math.min(...rows.map((row) => row.totalInterest));
  const minCost = Math.min(...rows.map((row) => row.totalCost));
  for (const row of rows) {
    row.cheapestByTotalInterest = row.totalInterest === minInterest;
    row.cheapestByTotalCost = row.totalCost === minCost;
  }
  return rows;
}

/** Amortisation schedule as CSV text (month, EMI, principal, interest, balance). */
export function buildScheduleCsv(rows: ScheduleRow[]): string {
  const header = 'Month,EMI,Principal,Interest,Remaining Balance';
  const lines = rows.map(
    (row) =>
      `${row.month},${row.emi.toFixed(2)},${row.principalPart.toFixed(2)},${row.interestPart.toFixed(2)},${row.remainingBalance.toFixed(2)}`,
  );
  return [header, ...lines].join('\n');
}
