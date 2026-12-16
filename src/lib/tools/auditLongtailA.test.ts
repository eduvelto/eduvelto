// Regression tests for the long-tail generated-spec audit, slice A
// (alphabetical specs 1-58, acTonnageCalculator..emergencyFundCalculator),
// 17 Dec 2026. Each test pins a bug found by probing compute() with
// zero/negative/NaN/huge/fractional/select-extreme inputs.
import { describe, expect, it } from 'vitest';
import { acronymGeneratorSpec } from './specs/acronymGenerator';
import { angularVelocityConverterSpec } from './specs/angularVelocityConverter';
import { babyAgeCalculatorSpec } from './specs/babyAgeCalculator';
import { batteryLifeCalculatorSpec } from './specs/batteryLifeCalculator';
import { bazarBudgetCalculatorSpec } from './specs/bazarBudgetCalculator';
import { bikeLoanEmiCalculatorSpec } from './specs/bikeLoanEmiCalculator';
import { bloodAlcoholCalculatorSpec } from './specs/bloodAlcoholCalculator';
import { bloodDonationEligibilityCheckerSpec } from './specs/bloodDonationEligibilityChecker';
import { bookReadingGoalCalculatorSpec } from './specs/bookReadingGoalCalculator';
import { brickCalculatorSpec } from './specs/brickCalculator';
import { caesarCipherEncoderSpec } from './specs/caesarCipherEncoder';
import { cagrCalculatorSpec } from './specs/cagrCalculator';
import { calorieBurnCalculatorSpec } from './specs/calorieBurnCalculator';
import { calorieDeficitCalculatorSpec } from './specs/calorieDeficitCalculator';
import { carLoanEmiCalculatorSpec } from './specs/carLoanEmiCalculator';
import { childEducationFundCalculatorSpec } from './specs/childEducationFundCalculator';
import { cholesterolCheckerSpec } from './specs/cholesterolChecker';
import { classPercentileCalculatorSpec } from './specs/classPercentileCalculator';
import { conceptionDateCalculatorSpec } from './specs/conceptionDateCalculator';
import { concreteCalculatorSpec } from './specs/concreteCalculator';
import { creditCardEmiCalculatorSpec } from './specs/creditCardEmiCalculator';
import { cricketEconomyRateCalculatorSpec } from './specs/cricketEconomyRateCalculator';
import { cricketRequiredRunRateCalculatorSpec } from './specs/cricketRequiredRunRateCalculator';
import { cricketRunRateCalculatorSpec } from './specs/cricketRunRateCalculator';
import { cricketStrikeRateCalculatorSpec } from './specs/cricketStrikeRateCalculator';
import { dailyProteinCalculatorSpec } from './specs/dailyProteinCalculator';
import { debtToIncomeRatioCalculatorSpec } from './specs/debtToIncomeRatioCalculator';
import { decibelCalculatorSpec } from './specs/decibelCalculator';
import { densityConverterSpec } from './specs/densityConverter';
import { depreciationCalculatorSpec } from './specs/depreciationCalculator';
import { dewPointCalculatorSpec } from './specs/dewPointCalculator';
import { diabetesRiskCalculatorSpec } from './specs/diabetesRiskCalculator';
import { dividendYieldCalculatorSpec } from './specs/dividendYieldCalculator';
import { downloadTimeCalculatorSpec } from './specs/downloadTimeCalculator';
import { drivingLicenceFeeCalculatorSpec } from './specs/drivingLicenceFeeCalculator';
import { educationLoanEmiCalculatorSpec } from './specs/educationLoanEmiCalculator';
import { electricityUnitCalculatorSpec } from './specs/electricityUnitCalculator';
import { emailValidatorSpec } from './specs/emailValidator';
import { emergencyFundCalculatorSpec } from './specs/emergencyFundCalculator';

describe('audit long-tail A regressions', () => {
  it('acronym: non-letter text errors instead of an empty headline; letters-used counts letters', () => {
    expect(acronymGeneratorSpec.compute({ text: 'বাংলা টেক্সট' }).ok).toBe(false);
    expect(acronymGeneratorSpec.compute({ text: '123 !!!' }).ok).toBe(false);
    const r = acronymGeneratorSpec.compute({ text: '123 !!! Bangladesh' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('B');
      expect(r.tiles[2].value).toBe('1');
    }
  });

  it('caesar: spaces-only text and bogus mode error', () => {
    expect(caesarCipherEncoderSpec.compute({ text: '   ', shift: 3, mode: 'encode' }).ok).toBe(false);
    expect(caesarCipherEncoderSpec.compute({ text: 'Hello', shift: 3, mode: 'bogus' }).ok).toBe(false);
  });

  it('dew point: temperature outside the field range (-40..60) errors, no NaN at -237.7', () => {
    expect(dewPointCalculatorSpec.compute({ tempC: -237.7, humidity: 60 }).ok).toBe(false);
    expect(dewPointCalculatorSpec.compute({ tempC: 1e308, humidity: 60 }).ok).toBe(false);
    expect(dewPointCalculatorSpec.compute({ tempC: 25, humidity: 60 }).ok).toBe(true);
  });

  it('download time: huge size / near-zero speed error instead of Infinity hr NaN min', () => {
    expect(downloadTimeCalculatorSpec.compute({ size: 1e308, sizeUnit: 'MB', speed: 10 }).ok).toBe(false);
    expect(downloadTimeCalculatorSpec.compute({ size: 500, sizeUnit: 'MB', speed: 1e-308 }).ok).toBe(false);
  });

  it('depreciation: double-declining never exceeds cost - salvage (no negative book value)', () => {
    const r1 = depreciationCalculatorSpec.compute({ cost: 100000, salvage: 10000, life: 1, method: 'double-declining' });
    expect(r1.ok).toBe(true);
    if (r1.ok) {
      expect(r1.headline).toBe('৳90,000');
      expect(r1.tiles[0].value).toBe('৳10,000');
    }
    const r2 = depreciationCalculatorSpec.compute({ cost: 100000, salvage: 10000, life: 2, method: 'double-declining' });
    if (r2.ok) expect(r2.tiles[0].value).toBe('৳10,000');
    expect(depreciationCalculatorSpec.compute({ cost: 1e308, salvage: 0, life: 5, method: 'straight-line' }).ok).toBe(false);
  });

  it('cholesterol: zero values are not classified as desirable/optimal', () => {
    expect(cholesterolCheckerSpec.compute({ total: 0, ldl: 0, hdl: 0 }).ok).toBe(false);
    expect(cholesterolCheckerSpec.compute({ total: 220, ldl: 140, hdl: 45 }).ok).toBe(true);
  });

  it('blood donation: impossible weight/age and bogus sex error', () => {
    expect(bloodDonationEligibilityCheckerSpec.compute({ age: 25, weight: 100000, sex: 'male', daysSince: 0 }).ok).toBe(false);
    expect(bloodDonationEligibilityCheckerSpec.compute({ age: 25, weight: 60, sex: 'bogus', daysSince: 100 }).ok).toBe(false);
    expect(bloodDonationEligibilityCheckerSpec.compute({ age: 25, weight: 60, sex: 'male', daysSince: 100 }).ok).toBe(true);
  });

  it('huge inputs error instead of an infinity headline', () => {
    expect(batteryLifeCalculatorSpec.compute({ capacity: 1e308, voltage: 3.7, load: 5, efficiency: 85 }).ok).toBe(false);
    expect(batteryLifeCalculatorSpec.compute({ capacity: 10000, voltage: 3.7, load: 1e-308, efficiency: 85 }).ok).toBe(false);
    expect(bookReadingGoalCalculatorSpec.compute({ books: 1e308, pages: 300 }).ok).toBe(false);
    expect(brickCalculatorSpec.compute({ length: 1e308, height: 3, thickness: '0.25' }).ok).toBe(false);
    expect(brickCalculatorSpec.compute({ length: 5, height: 3, thickness: '5' }).ok).toBe(false);
    expect(concreteCalculatorSpec.compute({ length: 1e308, width: 2, thickness: 10, mix: '1:2:4' }).ok).toBe(false);
    expect(calorieBurnCalculatorSpec.compute({ activity: 'running', weightKg: 1e308, durationMinutes: 30 }).ok).toBe(false);
    expect(calorieBurnCalculatorSpec.compute({ activity: 'running', weightKg: 70, durationMinutes: 100000 }).ok).toBe(false);
    expect(calorieDeficitCalculatorSpec.compute({ tdee: 2200, lossKg: 1e308, deficit: 500 }).ok).toBe(false);
    expect(calorieDeficitCalculatorSpec.compute({ tdee: 2200, lossKg: 5, deficit: 0.001 }).ok).toBe(false);
    expect(childEducationFundCalculatorSpec.compute({ cost: 1e308, years: 10, inflation: 8, ret: 10 }).ok).toBe(false);
    expect(dividendYieldCalculatorSpec.compute({ dividend: 2, price: 50, shares: 1e308 }).ok).toBe(false);
    expect(dividendYieldCalculatorSpec.compute({ dividend: 2, price: 1e-308, shares: 100 }).ok).toBe(false);
    expect(emergencyFundCalculatorSpec.compute({ expenses: 1e308, months: '6' }).ok).toBe(false);
    expect(dailyProteinCalculatorSpec.compute({ weight: 100000, activity: 'moderate' }).ok).toBe(false);
    expect(debtToIncomeRatioCalculatorSpec.compute({ monthlyDebt: 1e308, grossIncome: 60000 }).ok).toBe(false);
    expect(debtToIncomeRatioCalculatorSpec.compute({ monthlyDebt: 15000, grossIncome: 0.001 }).ok).toBe(false);
    expect(classPercentileCalculatorSpec.compute({ rank: 5, total: 1e308 }).ok).toBe(false);
    const bazar = { ...bazarBudgetCalculatorSpec.example.inputs, riceKg: 1e308 };
    expect(bazarBudgetCalculatorSpec.compute(bazar).ok).toBe(false);
  });

  it('cagr: near-zero period errors instead of infinity percent', () => {
    expect(cagrCalculatorSpec.compute({ start: 100, end: 200, years: 0.0001 }).ok).toBe(false);
    expect(cagrCalculatorSpec.compute({ start: 10000, end: 18000, years: 6 }).ok).toBe(true);
  });

  it('decibel and converters: overflowing ratio/result errors', () => {
    expect(decibelCalculatorSpec.compute({ mode: 'power', value1: 1e308, value2: 1e-308 }).ok).toBe(false);
    expect(angularVelocityConverterSpec.compute({ value: 1e308, from: 'rev/s', to: 'deg/s' }).ok).toBe(false);
    expect(densityConverterSpec.compute({ value: 1e308, from: 'oz/in3', to: 'kg/m3' }).ok).toBe(false);
  });

  it('loans: loan above the field maximum and fractional tenure error', () => {
    expect(bikeLoanEmiCalculatorSpec.compute({ loanAmount: 1e308, annualRate: 13, tenureYears: 3 }).ok).toBe(false);
    expect(bikeLoanEmiCalculatorSpec.compute({ loanAmount: 180000, annualRate: 13, tenureYears: 2.5 }).ok).toBe(false);
    expect(carLoanEmiCalculatorSpec.compute({ loanAmount: 1e308, annualRate: 11, tenureYears: 5 }).ok).toBe(false);
    expect(carLoanEmiCalculatorSpec.compute({ loanAmount: 1200000, annualRate: 11, tenureYears: 5.5 }).ok).toBe(false);
    expect(educationLoanEmiCalculatorSpec.compute({ loanAmount: 1e308, annualRate: 10, moratoriumMonths: 12, tenureMonths: 60 }).ok).toBe(false);
    expect(educationLoanEmiCalculatorSpec.compute({ loanAmount: 500000, annualRate: 10, moratoriumMonths: 12, tenureMonths: 60.5 }).ok).toBe(false);
    expect(creditCardEmiCalculatorSpec.compute({ amount: 50000, annualRate: 24, months: 12.5 }).ok).toBe(false);
  });

  it('cricket: fractional runs/balls error in all four rate tools', () => {
    expect(cricketEconomyRateCalculatorSpec.compute({ runsConceded: 30.5, ballsBowled: 24 }).ok).toBe(false);
    expect(cricketEconomyRateCalculatorSpec.compute({ runsConceded: 30, ballsBowled: 24.5 }).ok).toBe(false);
    expect(cricketRequiredRunRateCalculatorSpec.compute({ runsNeeded: 60.5, ballsRemaining: 36 }).ok).toBe(false);
    expect(cricketRunRateCalculatorSpec.compute({ runsScored: 150.5, ballsBowled: 120 }).ok).toBe(false);
    expect(cricketStrikeRateCalculatorSpec.compute({ runsScored: 65.5, ballsFaced: 42 }).ok).toBe(false);
  });

  it('integer-only fields: licence late years and appliance quantity', () => {
    expect(drivingLicenceFeeCalculatorSpec.compute({ licenceType: 'renewal-non-professional', lateYears: 1.5 }).ok).toBe(false);
    expect(electricityUnitCalculatorSpec.compute({ watts: 100, hoursPerDay: 8, quantity: 1.5 }).ok).toBe(false);
  });

  it('email: domain labels may not start or end with a hyphen', () => {
    const bad1 = emailValidatorSpec.compute({ email: 'a@-example.com' });
    const bad2 = emailValidatorSpec.compute({ email: 'a@example-.com' });
    if (bad1.ok) expect(bad1.headline).toBe('ভুল আকারের ইমেইল ঠিকানা');
    if (bad2.ok) expect(bad2.headline).toBe('ভুল আকারের ইমেইল ঠিকানা');
    const good = emailValidatorSpec.compute({ email: 'a@my-example.com' });
    if (good.ok) expect(good.headline).toBe('সঠিক আকারের ইমেইল ঠিকানা');
  });

  it('select validation: diabetes and blood-alcohol bogus options error', () => {
    const base = { ...diabetesRiskCalculatorSpec.example.inputs };
    expect(diabetesRiskCalculatorSpec.compute({ ...base, sex: 'bogus' }).ok).toBe(false);
    expect(diabetesRiskCalculatorSpec.compute({ ...base, activity: 'bogus' }).ok).toBe(false);
    expect(diabetesRiskCalculatorSpec.compute({ ...base, familyHistory: 'bogus' }).ok).toBe(false);
    expect(bloodAlcoholCalculatorSpec.compute({ standardDrinks: 2, weightKg: 70, gender: 'bogus', hoursSinceFirst: 1 }).ok).toBe(false);
  });

  it('dates: baby age over 150 years and out-of-range conception year error', () => {
    expect(babyAgeCalculatorSpec.compute({ birthDate: '1900-01-01', asOfDate: '9999-12-31' }).ok).toBe(false);
    expect(conceptionDateCalculatorSpec.compute({ method: 'due-date', dueDate: '9999-12-31', lastPeriod: '' }).ok).toBe(false);
    expect(babyAgeCalculatorSpec.compute({ birthDate: '2025-06-15', asOfDate: '2026-12-03' }).ok).toBe(true);
  });
});
