// Eduvelto — Overtime Pay Calculator logic (2 Dec 2026).
//
// Formula: ordinary hourly rate = monthly basic wage ÷ divisor
//          overtime pay = hourly rate × multiplier × overtime hours.
// Default divisor 208 = 26 working days × 8 hours per day (the common
// way an ordinary hourly rate is worked out from a monthly basic).
//
// Verified facts baked in here:
// - Bangladesh Labour Act 2006 §108: overtime is paid at TWICE the
//   ordinary rate of basic wage (multiplier 2).
// - The divisor and multiplier are user-editable because employers and
//   contracts vary — the Labour Act rate is the default, not a promise
//   about any one contract. The result is an estimate; the user's
//   employer's contract and the Labour Act as it applies to them
//   are final.
// Pure logic: no React, no network, no storage.

/** Bangladesh Labour Act 2006 §108: overtime at twice the ordinary rate. */
export const LABOUR_ACT_OVERTIME_MULTIPLIER = 2;

/** Default divisor: 26 working days × 8 hours = 208 hours per month. */
export const DEFAULT_HOURS_DIVISOR = 208;

/** Working days per month behind the 208-hour divisor. */
export const WORKING_DAYS_PER_MONTH = 26;

/** Hours in a standard working day. */
export const HOURS_PER_WORKING_DAY = 8;

export interface OvertimePayInput {
  /** Monthly basic wage in BDT. Must be >= 0. */
  monthlyBasic: number;
  /** Overtime hours worked. Must be >= 0. */
  overtimeHours: number;
  /** Overtime multiplier (default 2 — Labour Act 2006 §108). Must be > 0. */
  multiplier?: number;
  /** Hours divisor for the ordinary hourly rate (default 208). Must be > 0. */
  divisor?: number;
}

export interface OvertimePayResult {
  /** Ordinary hourly rate = monthly basic ÷ divisor. */
  ordinaryHourlyRate: number;
  /** Overtime hourly rate = ordinary rate × multiplier. */
  overtimeHourlyRate: number;
  /** Total overtime pay = overtime rate × overtime hours. */
  overtimePay: number;
  /** Multiplier actually used. */
  multiplier: number;
  /** Divisor actually used. */
  divisor: number;
}

/** Round money to two decimals (half away from zero via Math.round). */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Work out overtime pay from a monthly basic wage and overtime hours.
 *
 * Hand-check: basic ৳20,000, 20 hours, multiplier 2, divisor 208:
 * hourly = 20000 ÷ 208 = 96.1538… → ৳96.15;
 * overtime rate = 96.1538… × 2 = 192.3076…;
 * pay = 192.3076… × 20 = ৳3,846.15.
 */
export function calculateOvertimePay(input: OvertimePayInput): OvertimePayResult {
  const multiplier = input.multiplier ?? LABOUR_ACT_OVERTIME_MULTIPLIER;
  const divisor = input.divisor ?? DEFAULT_HOURS_DIVISOR;
  if (!Number.isFinite(input.monthlyBasic) || input.monthlyBasic < 0) {
    throw new Error('monthlyBasic must be a number of 0 or more');
  }
  if (!Number.isFinite(input.overtimeHours) || input.overtimeHours < 0) {
    throw new Error('overtimeHours must be a number of 0 or more');
  }
  if (input.overtimeHours > 744) {
    throw new Error('overtimeHours cannot exceed 744 (the hours in a 31-day month)');
  }
  if (!Number.isFinite(multiplier) || multiplier <= 0) {
    throw new Error('multiplier must be a number greater than 0');
  }
  if (!Number.isFinite(divisor) || divisor <= 0) {
    throw new Error('divisor must be a number greater than 0');
  }
  const ordinaryHourlyRate = input.monthlyBasic / divisor;
  const overtimeHourlyRate = ordinaryHourlyRate * multiplier;
  const result = {
    ordinaryHourlyRate: roundMoney(ordinaryHourlyRate),
    overtimeHourlyRate: roundMoney(overtimeHourlyRate),
    overtimePay: roundMoney(overtimeHourlyRate * input.overtimeHours),
    multiplier,
    divisor,
  };
  if (![result.ordinaryHourlyRate, result.overtimeHourlyRate, result.overtimePay].every(Number.isFinite)) {
    throw new Error('result is too large to show exactly');
  }
  return result;
}
