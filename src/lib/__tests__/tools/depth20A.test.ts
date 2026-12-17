import { describe, expect, it } from 'vitest';
import { illuminanceConverterSpec } from '../../tools/specs/illuminanceConverter';
import { isbnValidatorSpec } from '../../tools/specs/isbnValidator';
import { leanBodyMassCalculatorSpec } from '../../tools/specs/leanBodyMassCalculator';
import { libraryFineCalculatorSpec } from '../../tools/specs/libraryFineCalculator';
import { loanAffordabilityCalculatorSpec } from '../../tools/specs/loanAffordabilityCalculator';
import { loanBalanceCalculatorSpec } from '../../tools/specs/loanBalanceCalculator';
import { loanEligibilityCalculatorSpec } from '../../tools/specs/loanEligibilityCalculator';
import { loanPrepaymentCalculatorSpec } from '../../tools/specs/loanPrepaymentCalculator';

// Depth20 slice A: illuminance / ISBN / lean body mass / library fine /
// loan affordability, balance, eligibility, prepayment. Guards
// (blank/boolean/Bangla digits/prototype selects), whole-number
// fields, tiny-result formatting and overflow-stable loan algebra.

const specs = [
  illuminanceConverterSpec,
  isbnValidatorSpec,
  leanBodyMassCalculatorSpec,
  libraryFineCalculatorSpec,
  loanAffordabilityCalculatorSpec,
  loanBalanceCalculatorSpec,
  loanEligibilityCalculatorSpec,
  loanPrepaymentCalculatorSpec,
];

describe('depth20A examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
  it('guide examples recompute (tiles quoted in the bn+en guides)', () => {
    const prepay = loanPrepaymentCalculatorSpec.compute({
      amount: 1000000, rate: 12, tenure: 60, extra: 5000,
    });
    if (prepay.ok) {
      expect(prepay.tiles.map((t) => t.value)).toEqual(['৳82,391.5', '46 মাস', '৳22,244.45']);
    }
    const balance = loanBalanceCalculatorSpec.compute({
      principal: 1000000, annualRate: 12, totalMonths: 60, paidMonths: 24,
    });
    if (balance.ok) expect(balance.tiles[0].value).toBe('৳22,244.45');
  });
});

describe('depth20A blank / boolean / Bangla-digit inputs (all 8)', () => {
  it('blank numeric field is an error, never silently 0', () => {
    // 0 is in-range for illuminance value, library days/rate/cap,
    // loan-balance rate/paid, eligibility existing/rate and
    // prepayment rate/extra, so blank-as-zero previously produced a
    // false ok result there.
    expect(illuminanceConverterSpec.compute({ value: '', from: 'fc', to: 'lux' }).ok).toBe(false);
    expect(isbnValidatorSpec.compute({ isbn: '' }).ok).toBe(false);
    expect(leanBodyMassCalculatorSpec.compute({ sex: 'male', weight: '', height: 170 }).ok).toBe(false);
    expect(libraryFineCalculatorSpec.compute({ days: '', rate: 5, cap: 0 }).ok).toBe(false);
    expect(libraryFineCalculatorSpec.compute({ days: 10, rate: '', cap: 0 }).ok).toBe(false);
    expect(libraryFineCalculatorSpec.compute({ days: 10, rate: 5, cap: '' }).ok).toBe(false);
    expect(loanAffordabilityCalculatorSpec.compute({
      monthlyIncome: '', dtiPercent: 40, annualRate: 10, tenureYears: 20,
    }).ok).toBe(false);
    expect(loanBalanceCalculatorSpec.compute({
      principal: 1000000, annualRate: '', totalMonths: 60, paidMonths: 24,
    }).ok).toBe(false);
    expect(loanBalanceCalculatorSpec.compute({
      principal: 1000000, annualRate: 12, totalMonths: 60, paidMonths: '',
    }).ok).toBe(false);
    expect(loanEligibilityCalculatorSpec.compute({
      monthlyIncome: 60000, existingEmi: '', maxEmiPct: 50, annualRate: 12, tenureYears: 5,
    }).ok).toBe(false);
    expect(loanEligibilityCalculatorSpec.compute({
      monthlyIncome: 60000, existingEmi: 5000, maxEmiPct: 50, annualRate: '', tenureYears: 5,
    }).ok).toBe(false);
    expect(loanPrepaymentCalculatorSpec.compute({
      amount: 1000000, rate: '', tenure: 60, extra: 5000,
    }).ok).toBe(false);
    expect(loanPrepaymentCalculatorSpec.compute({
      amount: 1000000, rate: 12, tenure: 60, extra: '',
    }).ok).toBe(false);
  });
  it('boolean is not 1', () => {
    expect(illuminanceConverterSpec.compute({ value: true, from: 'fc', to: 'lux' }).ok).toBe(false);
    expect(isbnValidatorSpec.compute({ isbn: true }).ok).toBe(false);
    expect(isbnValidatorSpec.compute({ isbn: ['978-3-16-148410-0'] as unknown as string }).ok).toBe(false);
    expect(leanBodyMassCalculatorSpec.compute({ sex: 'male', weight: true, height: 170 }).ok).toBe(false);
    expect(libraryFineCalculatorSpec.compute({ days: true, rate: 5, cap: 0 }).ok).toBe(false);
    expect(loanAffordabilityCalculatorSpec.compute({
      monthlyIncome: true, dtiPercent: 40, annualRate: 10, tenureYears: 20,
    }).ok).toBe(false);
    expect(loanBalanceCalculatorSpec.compute({
      principal: true, annualRate: 12, totalMonths: 60, paidMonths: 24,
    }).ok).toBe(false);
    expect(loanEligibilityCalculatorSpec.compute({
      monthlyIncome: true, existingEmi: 0, maxEmiPct: 50, annualRate: 12, tenureYears: 5,
    }).ok).toBe(false);
    expect(loanPrepaymentCalculatorSpec.compute({
      amount: true, rate: 12, tenure: 60, extra: 5000,
    }).ok).toBe(false);
  });
  it('Bangla digits are accepted', () => {
    const ill = illuminanceConverterSpec.compute({ value: '১০০', from: 'fc', to: 'lux' });
    expect(ill.ok && ill.headline).toBe('1,076.39 lx');
    const isbn = isbnValidatorSpec.compute({ isbn: '৯৭৮-৩-১৬-১৪৮৪১০-০' });
    expect(isbn.ok && isbn.headline).toBe('Valid ISBN-13');
    const lbm = leanBodyMassCalculatorSpec.compute({ sex: 'male', weight: '৭০', height: '১৭০' });
    expect(lbm.ok && lbm.headline).toBe('54.68 kg');
    const fine = libraryFineCalculatorSpec.compute({ days: '১০', rate: '৫', cap: '০' });
    expect(fine.ok && fine.headline).toBe('৳50');
    const afford = loanAffordabilityCalculatorSpec.compute({
      monthlyIncome: '৬০০০০', dtiPercent: '৪০', annualRate: '১০', tenureYears: '২০',
    });
    expect(afford.ok && afford.headline).toBe('৳2,486,990.85');
    const balance = loanBalanceCalculatorSpec.compute({
      principal: '১০০০০০০', annualRate: '১২', totalMonths: '৬০', paidMonths: '২৪',
    });
    expect(balance.ok && balance.headline).toBe('৳669,724.82');
    const elig = loanEligibilityCalculatorSpec.compute({
      monthlyIncome: '৬০০০০', existingEmi: '৫০০০', maxEmiPct: '৫০', annualRate: '১২', tenureYears: '৫',
    });
    expect(elig.ok && elig.headline).toBe('৳1,123,875.96');
    const prepay = loanPrepaymentCalculatorSpec.compute({
      amount: '১০০০০০০', rate: '১২', tenure: '৬০', extra: '৫০০০',
    });
    expect(prepay.ok && prepay.headline).toBe('14 মাস');
  });
  it('NaN / Infinity / negative inputs are errors', () => {
    expect(illuminanceConverterSpec.compute({ value: Number.NaN, from: 'fc', to: 'lux' }).ok).toBe(false);
    expect(illuminanceConverterSpec.compute({ value: -1, from: 'fc', to: 'lux' }).ok).toBe(false);
    expect(leanBodyMassCalculatorSpec.compute({ sex: 'male', weight: Number.POSITIVE_INFINITY, height: 170 }).ok).toBe(false);
    expect(libraryFineCalculatorSpec.compute({ days: 10, rate: -5, cap: 0 }).ok).toBe(false);
    expect(loanAffordabilityCalculatorSpec.compute({
      monthlyIncome: 60000, dtiPercent: 40, annualRate: Number.NaN, tenureYears: 20,
    }).ok).toBe(false);
    expect(loanBalanceCalculatorSpec.compute({
      principal: 1000000, annualRate: 101, totalMonths: 60, paidMonths: 24,
    }).ok).toBe(false);
    expect(loanEligibilityCalculatorSpec.compute({
      monthlyIncome: 60000, existingEmi: 5000, maxEmiPct: 50, annualRate: 12, tenureYears: -5,
    }).ok).toBe(false);
    expect(loanPrepaymentCalculatorSpec.compute({
      amount: 1000000, rate: 12, tenure: 60, extra: -1,
    }).ok).toBe(false);
  });
});

describe('depth20A illuminance converter', () => {
  it('prototype-chain select values are rejected', () => {
    expect(illuminanceConverterSpec.compute({ value: 100, from: 'constructor', to: 'lux' }).ok).toBe(false);
    expect(illuminanceConverterSpec.compute({ value: 100, from: 'fc', to: '__proto__' }).ok).toBe(false);
    expect(leanBodyMassCalculatorSpec.compute({ sex: 'constructor', weight: 70, height: 170 }).ok).toBe(false);
  });
  it('tiny results and the sub-1 factor do not round to a fake value', () => {
    const tiny = illuminanceConverterSpec.compute({ value: 1, from: 'lux', to: 'phot' });
    expect(tiny.ok && tiny.headline).toBe('0.0001 ph');
    const factor = illuminanceConverterSpec.compute({ value: 1, from: 'lux', to: 'fc' });
    if (factor.ok) expect(factor.tiles[2].value).toContain('0.092903');
  });
  it('overflow is an error, not an Infinity headline', () => {
    expect(illuminanceConverterSpec.compute({ value: 1e308, from: 'phot', to: 'lux' }).ok).toBe(false);
  });
});

describe('depth20A ISBN validator', () => {
  it('ISBN-10 with X check digit validates; wrong check digit is Invalid, not an error', () => {
    const x = isbnValidatorSpec.compute({ isbn: '0-8044-2957-X' });
    expect(x.ok && x.headline).toBe('Valid ISBN-10');
    const bad = isbnValidatorSpec.compute({ isbn: '978-3-16-148410-1' });
    expect(bad.ok && bad.headline).toBe('Invalid ISBN-13');
    if (bad.ok) expect(bad.tiles[2].value).toBe('0');
  });
});

describe('depth20A lean body mass', () => {
  it('formula outside its range is an honest error', () => {
    // Boer gives LBM above total weight here — must not show fat < 0.
    expect(leanBodyMassCalculatorSpec.compute({ sex: 'female', weight: 30, height: 220 }).ok).toBe(false);
  });
});

describe('depth20A library fine', () => {
  it('fractional overdue days are rejected; tiny fines are not a fake ৳0', () => {
    expect(libraryFineCalculatorSpec.compute({ days: 1.5, rate: 5, cap: 0 }).ok).toBe(false);
    const tiny = libraryFineCalculatorSpec.compute({ days: 1, rate: 0.001, cap: 0 });
    expect(tiny.ok && tiny.headline).toBe('৳0.001');
  });
  it('capped copy text does not claim days × rate equals the cap', () => {
    const capped = libraryFineCalculatorSpec.compute({ days: 30, rate: 5, cap: 100 });
    expect(capped.ok && capped.headline).toBe('৳100');
    if (capped.ok) expect(capped.copyText).toContain('capped at ৳100');
  });
  it('overflow is an error', () => {
    expect(libraryFineCalculatorSpec.compute({ days: 1e308, rate: 1e308, cap: 0 }).ok).toBe(false);
  });
});

describe('depth20A loan affordability / eligibility whole years', () => {
  it('fractional tenure years are rejected (no fractional-month loans)', () => {
    expect(loanAffordabilityCalculatorSpec.compute({
      monthlyIncome: 60000, dtiPercent: 40, annualRate: 10, tenureYears: 1.5,
    }).ok).toBe(false);
    expect(loanEligibilityCalculatorSpec.compute({
      monthlyIncome: 60000, existingEmi: 5000, maxEmiPct: 50, annualRate: 12, tenureYears: 1.5,
    }).ok).toBe(false);
  });
  it('eligibility EMI share below the 1% field minimum is rejected', () => {
    expect(loanEligibilityCalculatorSpec.compute({
      monthlyIncome: 60000, existingEmi: 0, maxEmiPct: 0.5, annualRate: 12, tenureYears: 5,
    }).ok).toBe(false);
  });
  it('tiny affordable EMI is not a fake ৳0', () => {
    const tiny = loanAffordabilityCalculatorSpec.compute({
      monthlyIncome: 0.01, dtiPercent: 10, annualRate: 10, tenureYears: 20,
    });
    if (tiny.ok) expect(tiny.tiles[0].value).toBe('৳0.001');
    else throw new Error('expected ok');
  });
  it('eligibility overflow is an error, not a ৳Infinity headline', () => {
    expect(loanEligibilityCalculatorSpec.compute({
      monthlyIncome: 1e308, existingEmi: 0, maxEmiPct: 100, annualRate: 0, tenureYears: 30,
    }).ok).toBe(false);
  });
});

describe('depth20A loan balance stable algebra', () => {
  it('huge principal at 100% over 600 months stays finite (was ৳Infinity)', () => {
    const r = loanBalanceCalculatorSpec.compute({
      principal: 1e308, annualRate: 100, totalMonths: 600, paidMonths: 0,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).not.toContain('Infinity');
      expect(r.headline).not.toContain('NaN');
    }
  });
  it('fully paid balance is ৳0 and tiny balances are not a fake ৳0', () => {
    const done = loanBalanceCalculatorSpec.compute({
      principal: 1000000, annualRate: 12, totalMonths: 60, paidMonths: 60,
    });
    expect(done.ok && done.headline).toBe('৳0');
    const tiny = loanBalanceCalculatorSpec.compute({
      principal: 0.001, annualRate: 0, totalMonths: 10, paidMonths: 0,
    });
    expect(tiny.ok && tiny.headline).toBe('৳0.001');
  });
});

describe('depth20A loan prepayment exact payoff', () => {
  it('tiny loans run their full tenure (was snapped done after 1 month)', () => {
    const tiny = loanPrepaymentCalculatorSpec.compute({
      amount: 0.005, rate: 0, tenure: 60, extra: 0,
    });
    expect(tiny.ok && tiny.headline).toBe('0 মাস');
    if (tiny.ok) expect(tiny.tiles[1].value).toBe('60 মাস');
    const small = loanPrepaymentCalculatorSpec.compute({
      amount: 1, rate: 0, tenure: 600, extra: 0,
    });
    if (small.ok) expect(small.tiles[1].value).toBe('600 মাস');
    else throw new Error('expected ok');
  });
  it('high-rate long-tenure base loan ends at its tenure (was the 1200-month cap)', () => {
    const r = loanPrepaymentCalculatorSpec.compute({
      amount: 1000000, rate: 100, tenure: 600, extra: 5000,
    });
    expect(r.ok && r.headline).toBe('564 মাস');
    if (r.ok) expect(r.tiles[1].value).toBe('36 মাস');
  });
  it('unshowable interest totals are an error, not a NaN tile', () => {
    expect(loanPrepaymentCalculatorSpec.compute({
      amount: 1e308, rate: 100, tenure: 600, extra: 0,
    }).ok).toBe(false);
  });
});
