import { describe, expect, it } from 'vitest';
import { bikeLoanEmiCalculatorSpec } from '../../tools/specs/bikeLoanEmiCalculator';
import { cagrCalculatorSpec } from '../../tools/specs/cagrCalculator';
import { carLoanEmiCalculatorSpec } from '../../tools/specs/carLoanEmiCalculator';
import { childEducationFundCalculatorSpec } from '../../tools/specs/childEducationFundCalculator';
import { creditCardEmiCalculatorSpec } from '../../tools/specs/creditCardEmiCalculator';
import { debtToIncomeRatioCalculatorSpec } from '../../tools/specs/debtToIncomeRatioCalculator';
import { educationLoanEmiCalculatorSpec } from '../../tools/specs/educationLoanEmiCalculator';
import { emergencyFundCalculatorSpec } from '../../tools/specs/emergencyFundCalculator';

// Depth18 slice A: bike-loan / cagr / car-loan / child-education-fund /
// credit-card-emi / debt-to-income / education-loan / emergency-fund.
// Rates and ranges are untouched — guards, validation and honesty
// wording only.

const specs = [
  bikeLoanEmiCalculatorSpec,
  cagrCalculatorSpec,
  carLoanEmiCalculatorSpec,
  childEducationFundCalculatorSpec,
  creditCardEmiCalculatorSpec,
  debtToIncomeRatioCalculatorSpec,
  educationLoanEmiCalculatorSpec,
  emergencyFundCalculatorSpec,
];

describe('depth18A examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
  it('guide examples recompute (tiles quoted in the bn+en guides)', () => {
    const bike = bikeLoanEmiCalculatorSpec.compute({ loanAmount: 180000, annualRate: 13, tenureYears: 3 });
    if (bike.ok) expect(bike.tiles.map((t) => t.value)).toEqual(['৳38,336.81', '৳218,336.81', '36']);
    const car = carLoanEmiCalculatorSpec.compute({ loanAmount: 1200000, annualRate: 11, tenureYears: 5 });
    if (car.ok) expect(car.tiles.map((t) => t.value)).toEqual(['৳365,454.46', '৳1,565,454.46', '60']);
    const credit = creditCardEmiCalculatorSpec.compute({ amount: 50000, annualRate: 24, months: 12 });
    if (credit.ok) expect(credit.tiles.map((t) => t.value)).toEqual(['৳56,735.76', '৳6,735.76', '৳50,000']);
    const cagr = cagrCalculatorSpec.compute({ start: 10000, end: 18000, years: 6 });
    if (cagr.ok) expect(cagr.tiles.map((t) => t.value)).toEqual(['80%', '1.8×', '৳18,000']);
    const child = childEducationFundCalculatorSpec.compute({ cost: 100000, years: 10, inflation: 8, ret: 10 });
    if (child.ok) expect(child.tiles.map((t) => t.value)).toEqual(['৳1,045.22', '৳125,426.51', '115.89%']);
    const edu = educationLoanEmiCalculatorSpec.compute({
      loanAmount: 500000, annualRate: 10, moratoriumMonths: 12, tenureMonths: 60,
    });
    if (edu.ok) {
      // Total interest includes the moratorium interest:
      // total paid ৳701,152.48 − original loan ৳500,000.
      expect(edu.tiles.map((t) => t.value)).toEqual(['৳550,000', '৳50,000', '৳701,152.48', '৳201,152.48']);
    }
    const dti = debtToIncomeRatioCalculatorSpec.compute({ monthlyDebt: 15000, grossIncome: 60000 });
    if (dti.ok) expect(dti.tiles[2].value).toContain('Healthy');
    const fund = emergencyFundCalculatorSpec.compute({ expenses: 40000, months: '6' });
    if (fund.ok) expect(fund.tiles.map((t) => t.value)).toEqual(['৳40,000', '6', '৳20,000']);
  });
});

describe('depth18A blank / Bangla-digit / boolean inputs (all 8)', () => {
  it('blank numeric field is an error, never silently 0', () => {
    // 0 is in-range for the EMI rates, child inflation/return, DTI debt
    // and the education moratorium, so blank-as-zero previously
    // produced a false ok result there.
    expect(bikeLoanEmiCalculatorSpec.compute({ loanAmount: 180000, annualRate: '', tenureYears: 3 }).ok).toBe(false);
    expect(carLoanEmiCalculatorSpec.compute({ loanAmount: 1200000, annualRate: '', tenureYears: 5 }).ok).toBe(false);
    expect(childEducationFundCalculatorSpec.compute({ cost: 100000, years: 10, inflation: '', ret: 10 }).ok).toBe(false);
    expect(childEducationFundCalculatorSpec.compute({ cost: 100000, years: 10, inflation: 8, ret: '' }).ok).toBe(false);
    expect(debtToIncomeRatioCalculatorSpec.compute({ monthlyDebt: '', grossIncome: 60000 }).ok).toBe(false);
    expect(educationLoanEmiCalculatorSpec.compute({
      loanAmount: 500000, annualRate: '', moratoriumMonths: 12, tenureMonths: 60,
    }).ok).toBe(false);
    expect(educationLoanEmiCalculatorSpec.compute({
      loanAmount: 500000, annualRate: 10, moratoriumMonths: '', tenureMonths: 60,
    }).ok).toBe(false);
    expect(bikeLoanEmiCalculatorSpec.compute({ loanAmount: '', annualRate: 13, tenureYears: 3 }).ok).toBe(false);
    expect(cagrCalculatorSpec.compute({ start: '', end: 18000, years: 6 }).ok).toBe(false);
    expect(cagrCalculatorSpec.compute({ start: 10000, end: '', years: 6 }).ok).toBe(false);
    expect(cagrCalculatorSpec.compute({ start: 10000, end: 18000, years: '' }).ok).toBe(false);
    expect(creditCardEmiCalculatorSpec.compute({ amount: '', annualRate: 24, months: 12 }).ok).toBe(false);
    expect(emergencyFundCalculatorSpec.compute({ expenses: '', months: '6' }).ok).toBe(false);
    expect(emergencyFundCalculatorSpec.compute({ expenses: 40000, months: '' }).ok).toBe(false);
  });
  it('Bangla digits compute the same as Latin digits', () => {
    const bike = bikeLoanEmiCalculatorSpec.compute({ loanAmount: '১৮০০০০', annualRate: '১৩', tenureYears: '৩' });
    expect(bike.ok && bike.headline).toBe('৳6,064.91');
    const cagr = cagrCalculatorSpec.compute({ start: '১০০০০', end: '১৮০০০', years: '৬' });
    expect(cagr.ok && cagr.headline).toBe('10.29%');
    const car = carLoanEmiCalculatorSpec.compute({ loanAmount: '১২০০০০০', annualRate: '১১', tenureYears: '৫' });
    expect(car.ok && car.headline).toBe('৳26,090.91');
    const child = childEducationFundCalculatorSpec.compute({ cost: '১০০০০০', years: '১০', inflation: '৮', ret: '১০' });
    expect(child.ok && child.headline).toBe('৳215,892.5');
    const credit = creditCardEmiCalculatorSpec.compute({ amount: '৫০০০০', annualRate: '২৪', months: '১২' });
    expect(credit.ok && credit.headline).toBe('৳4,727.98');
    const dti = debtToIncomeRatioCalculatorSpec.compute({ monthlyDebt: '১৫০০০', grossIncome: '৬০০০০' });
    expect(dti.ok && dti.headline).toBe('25%');
    const edu = educationLoanEmiCalculatorSpec.compute({
      loanAmount: '৫০০০০০', annualRate: '১০', moratoriumMonths: '১২', tenureMonths: '৬০',
    });
    expect(edu.ok && edu.headline).toBe('৳11,685.87');
    const fund = emergencyFundCalculatorSpec.compute({ expenses: '৪০০০০', months: '৬' });
    expect(fund.ok && fund.headline).toBe('৳240,000');
  });
  it('booleans are not numbers (true must not become 1)', () => {
    expect(bikeLoanEmiCalculatorSpec.compute({ loanAmount: true, annualRate: 13, tenureYears: 3 }).ok).toBe(false);
    expect(bikeLoanEmiCalculatorSpec.compute({ loanAmount: 180000, annualRate: true, tenureYears: 3 }).ok).toBe(false);
    expect(cagrCalculatorSpec.compute({ start: true, end: 18000, years: 6 }).ok).toBe(false);
    expect(carLoanEmiCalculatorSpec.compute({ loanAmount: 1200000, annualRate: 11, tenureYears: true }).ok).toBe(false);
    expect(childEducationFundCalculatorSpec.compute({ cost: true, years: 10, inflation: 8, ret: 10 }).ok).toBe(false);
    expect(childEducationFundCalculatorSpec.compute({ cost: 100000, years: true, inflation: 8, ret: 10 }).ok).toBe(false);
    expect(creditCardEmiCalculatorSpec.compute({ amount: 50000, annualRate: 24, months: true }).ok).toBe(false);
    expect(debtToIncomeRatioCalculatorSpec.compute({ monthlyDebt: true, grossIncome: 60000 }).ok).toBe(false);
    expect(debtToIncomeRatioCalculatorSpec.compute({ monthlyDebt: 15000, grossIncome: true }).ok).toBe(false);
    expect(educationLoanEmiCalculatorSpec.compute({
      loanAmount: true, annualRate: 10, moratoriumMonths: 12, tenureMonths: 60,
    }).ok).toBe(false);
    expect(emergencyFundCalculatorSpec.compute({ expenses: true, months: '6' }).ok).toBe(false);
    expect(emergencyFundCalculatorSpec.compute({ expenses: 40000, months: true }).ok).toBe(false);
  });
  it('NaN / Infinity / huge / negative stay errors', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, 1e308, -5]) {
      expect(bikeLoanEmiCalculatorSpec.compute({ loanAmount: bad, annualRate: 13, tenureYears: 3 }).ok).toBe(false);
      expect(cagrCalculatorSpec.compute({ start: bad, end: 18000, years: 6 }).ok).toBe(false);
      expect(carLoanEmiCalculatorSpec.compute({ loanAmount: 1200000, annualRate: bad, tenureYears: 5 }).ok).toBe(false);
      expect(childEducationFundCalculatorSpec.compute({ cost: bad, years: 10, inflation: 8, ret: 10 }).ok).toBe(false);
      expect(creditCardEmiCalculatorSpec.compute({ amount: bad, annualRate: 24, months: 12 }).ok).toBe(false);
      expect(debtToIncomeRatioCalculatorSpec.compute({ monthlyDebt: bad, grossIncome: 60000 }).ok).toBe(false);
      expect(debtToIncomeRatioCalculatorSpec.compute({ monthlyDebt: 15000, grossIncome: bad }).ok).toBe(false);
      expect(educationLoanEmiCalculatorSpec.compute({
        loanAmount: bad, annualRate: 10, moratoriumMonths: 12, tenureMonths: 60,
      }).ok).toBe(false);
      expect(emergencyFundCalculatorSpec.compute({ expenses: bad, months: '6' }).ok).toBe(false);
    }
  });
  it('prototype keys are not valid select values (no NaN headlines)', () => {
    expect(emergencyFundCalculatorSpec.compute({ expenses: 40000, months: 'constructor' }).ok).toBe(false);
    expect(emergencyFundCalculatorSpec.compute({ expenses: 40000, months: 'toString' }).ok).toBe(false);
  });
});

describe('depth18A fractional counts and legitimate zeros', () => {
  it('tenures, moratorium and child-fund years must be whole; CAGR years may be fractional', () => {
    expect(bikeLoanEmiCalculatorSpec.compute({ loanAmount: 180000, annualRate: 13, tenureYears: 2.5 }).ok).toBe(false);
    expect(carLoanEmiCalculatorSpec.compute({ loanAmount: 1200000, annualRate: 11, tenureYears: 2.5 }).ok).toBe(false);
    expect(creditCardEmiCalculatorSpec.compute({ amount: 50000, annualRate: 24, months: 12.5 }).ok).toBe(false);
    expect(childEducationFundCalculatorSpec.compute({ cost: 100000, years: 2.5, inflation: 8, ret: 10 }).ok).toBe(false);
    expect(educationLoanEmiCalculatorSpec.compute({
      loanAmount: 500000, annualRate: 10, moratoriumMonths: 12.5, tenureMonths: 60,
    }).ok).toBe(false);
    expect(cagrCalculatorSpec.compute({ start: 10000, end: 18000, years: 6.5 }).ok).toBe(true);
  });
  it('legitimate zeros still compute (0% rate, no debt, no moratorium)', () => {
    const bike = bikeLoanEmiCalculatorSpec.compute({ loanAmount: 180000, annualRate: 0, tenureYears: 3 });
    expect(bike.ok && bike.headline).toBe('৳5,000');
    const dti = debtToIncomeRatioCalculatorSpec.compute({ monthlyDebt: 0, grossIncome: 60000 });
    expect(dti.ok && dti.headline).toBe('0%');
    const edu = educationLoanEmiCalculatorSpec.compute({
      loanAmount: 500000, annualRate: 0, moratoriumMonths: 0, tenureMonths: 50,
    });
    expect(edu.ok && edu.headline).toBe('৳10,000');
    const child = childEducationFundCalculatorSpec.compute({ cost: 100000, years: 10, inflation: 0, ret: 0 });
    expect(child.ok && child.headline).toBe('৳100,000');
  });
});

describe('depth18A tiny values never display as fake 0', () => {
  it('tiny EMI / fund / cost amounts keep decimals', () => {
    const bike = bikeLoanEmiCalculatorSpec.compute({ loanAmount: 0.01, annualRate: 0, tenureYears: 1 });
    expect(bike.ok && bike.headline).not.toBe('৳0');
    const child = childEducationFundCalculatorSpec.compute({ cost: 0.001, years: 1, inflation: 0, ret: 0 });
    expect(child.ok && child.headline).toBe('৳0.001');
    const edu = educationLoanEmiCalculatorSpec.compute({
      loanAmount: 0.01, annualRate: 0, moratoriumMonths: 0, tenureMonths: 6,
    });
    expect(edu.ok && edu.headline).not.toBe('৳0');
    const fund = emergencyFundCalculatorSpec.compute({ expenses: 0.0001, months: '3' });
    expect(fund.ok && fund.headline).toBe('৳0.0003');
  });
  it('tiny CAGR / DTI percentages and a near-1 growth factor keep decimals', () => {
    const cagr = cagrCalculatorSpec.compute({ start: 10000, end: 10001, years: 100 });
    expect(cagr.ok && cagr.headline).not.toBe('0%');
    if (cagr.ok) expect(cagr.tiles[1].value).toBe('1.0001×');
    const dti = debtToIncomeRatioCalculatorSpec.compute({ monthlyDebt: 0.01, grossIncome: 100000000 });
    expect(dti.ok && dti.headline).toBe('0.00000001%');
  });
  it('emergency-fund tile values are language-neutral', () => {
    const r = emergencyFundCalculatorSpec.compute({ expenses: 40000, months: '6' });
    expect(r.ok).toBe(true);
    if (r.ok) for (const tile of r.tiles) expect(tile.value).not.toMatch(/[অ-হা-ৌ]/);
  });
});

describe('phase2c credit card 0% EMI', () => {
  it('0% rate splits the amount evenly with no interest', () => {
    const r = creditCardEmiCalculatorSpec.compute({ amount: 50000, annualRate: 0, months: 10 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('৳5,000');
      expect(r.tiles.map((t) => t.value)).toContain('৳0');
    }
  });
  it('negative rate still rejected', () => {
    expect(creditCardEmiCalculatorSpec.compute({ amount: 50000, annualRate: -1, months: 10 }).ok).toBe(false);
  });
});
