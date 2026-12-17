import { describe, expect, it } from 'vitest';
import { rentVsBuyCalculatorSpec } from '../../tools/specs/rentVsBuyCalculator';
import { retirementCorpusCalculatorSpec } from '../../tools/specs/retirementCorpusCalculator';
import { revisionSchedulerSpec } from '../../tools/specs/revisionScheduler';
import { ringSizeConverterSpec } from '../../tools/specs/ringSizeConverter';
import { ruleOf72CalculatorSpec } from '../../tools/specs/ruleOf72Calculator';
import { salaryBreakdownCalculatorSpec } from '../../tools/specs/salaryBreakdownCalculator';
import { salaryGrowthProjectorSpec } from '../../tools/specs/salaryGrowthProjector';
import { salaryIncrementCalculatorSpec } from '../../tools/specs/salaryIncrementCalculator';

// Depth21 slice B: rent-vs-buy / retirement-corpus / revision-scheduler /
// ring-size / rule-of-72 / salary-breakdown / salary-growth /
// salary-increment. No select fields in this slice, so no
// prototype-chain values to reject; the 4% rule source and ring table
// are dated guidance — untouched.

const specs = [
  rentVsBuyCalculatorSpec,
  retirementCorpusCalculatorSpec,
  revisionSchedulerSpec,
  ringSizeConverterSpec,
  ruleOf72CalculatorSpec,
  salaryBreakdownCalculatorSpec,
  salaryGrowthProjectorSpec,
  salaryIncrementCalculatorSpec,
];

const rentBase = { rent: 25000, price: 5000000, downPct: 20, rate: 12, tenure: 20, maintenance: 3000, years: 5 };
const bdBase = {
  basicPay: 30000, houseRent: 15000, medicalAllowance: 1500, conveyanceAllowance: 1000,
  otherAllowances: 0, taxDeduction: 0, pfDeduction: 0,
};

describe('depth21B examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
});

describe('depth21B blank/boolean/non-finite are not numbers', () => {
  it('blank is invalid, never 0 with ok:true', () => {
    expect(rentVsBuyCalculatorSpec.compute({ ...rentBase, rent: '' }).ok).toBe(false);
    expect(retirementCorpusCalculatorSpec.compute({ annualExpenses: '', withdrawalRate: 4 }).ok).toBe(false);
    expect(revisionSchedulerSpec.compute({ startDate: '2026-12-03', topics: '' }).ok).toBe(false);
    expect(revisionSchedulerSpec.compute({ startDate: '', topics: 5 }).ok).toBe(false);
    expect(ringSizeConverterSpec.compute({ circumference: '' }).ok).toBe(false);
    expect(ruleOf72CalculatorSpec.compute({ rate: '' }).ok).toBe(false);
    expect(salaryBreakdownCalculatorSpec.compute({ ...bdBase, otherAllowances: '' }).ok).toBe(false);
    expect(salaryGrowthProjectorSpec.compute({ currentSalary: '', incrementPct: 8, years: 5 }).ok).toBe(false);
    expect(salaryIncrementCalculatorSpec.compute({ oldSalary: 50000, percent: '' }).ok).toBe(false);
  });
  it('booleans are not 1', () => {
    expect(rentVsBuyCalculatorSpec.compute({ ...rentBase, rent: true }).ok).toBe(false);
    expect(retirementCorpusCalculatorSpec.compute({ annualExpenses: 600000, withdrawalRate: true }).ok).toBe(false);
    expect(revisionSchedulerSpec.compute({ startDate: '2026-12-03', topics: true }).ok).toBe(false);
    expect(revisionSchedulerSpec.compute({ startDate: true, topics: 5 }).ok).toBe(false);
    expect(ringSizeConverterSpec.compute({ circumference: true }).ok).toBe(false);
    expect(ruleOf72CalculatorSpec.compute({ rate: true }).ok).toBe(false);
    expect(salaryBreakdownCalculatorSpec.compute({ ...bdBase, basicPay: true }).ok).toBe(false);
    expect(salaryGrowthProjectorSpec.compute({ currentSalary: 50000, incrementPct: 8, years: true }).ok).toBe(false);
    expect(salaryIncrementCalculatorSpec.compute({ oldSalary: true, percent: 10 }).ok).toBe(false);
  });
  it('NaN, Infinity and 1e308 are rejected everywhere', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, 1e308]) {
      expect(rentVsBuyCalculatorSpec.compute({ ...rentBase, price: bad }).ok).toBe(false);
      expect(retirementCorpusCalculatorSpec.compute({ annualExpenses: bad, withdrawalRate: 4 }).ok).toBe(false);
      expect(revisionSchedulerSpec.compute({ startDate: '2026-12-03', topics: bad }).ok).toBe(false);
      expect(ringSizeConverterSpec.compute({ circumference: bad }).ok).toBe(false);
      expect(ruleOf72CalculatorSpec.compute({ rate: bad }).ok).toBe(false);
      expect(salaryBreakdownCalculatorSpec.compute({ ...bdBase, basicPay: bad }).ok).toBe(false);
      expect(salaryGrowthProjectorSpec.compute({ currentSalary: bad, incrementPct: 8, years: 5 }).ok).toBe(false);
      expect(salaryIncrementCalculatorSpec.compute({ oldSalary: bad, percent: 10 }).ok).toBe(false);
    }
  });
  it('Bangla digits are accepted', () => {
    const rent = rentVsBuyCalculatorSpec.compute({ ...rentBase, rent: '২৫০০০' });
    expect(rent.ok && rent.headline).toBe('৳38,710.11');
    const retire = retirementCorpusCalculatorSpec.compute({ annualExpenses: '৬০০০০০', withdrawalRate: '৪' });
    expect(retire.ok && retire.headline).toBe('৳15,000,000');
    const rev = revisionSchedulerSpec.compute({ startDate: '২০২৬-১২-০৩', topics: '৫' });
    expect(rev.ok && rev.headline).toBe('2026-12-04');
    const ring = ringSizeConverterSpec.compute({ circumference: '৫২' });
    expect(ring.ok && ring.headline).toBe('US 6');
    const r72 = ruleOf72CalculatorSpec.compute({ rate: '৮' });
    expect(r72.ok && r72.headline).toBe('9');
    const bd = salaryBreakdownCalculatorSpec.compute({ ...bdBase, basicPay: '৩০০০০' });
    expect(bd.ok && bd.headline).toBe('৳47,500');
    const growth = salaryGrowthProjectorSpec.compute({ currentSalary: '৫০০০০', incrementPct: '৮', years: '৫' });
    expect(growth.ok && growth.headline).toBe('৳73,466.4');
    const incr = salaryIncrementCalculatorSpec.compute({ oldSalary: '৫০০০০', percent: '১০' });
    expect(incr.ok && incr.headline).toBe('৳55,000');
  });
});

describe('depth21B tool-specific fixes', () => {
  it('rent vs buy: exact tie is Equal, not renting wins by ৳0; tiny saving shown', () => {
    const tie = rentVsBuyCalculatorSpec.compute({
      rent: 1000, price: 12000, downPct: 100, rate: 0, tenure: 1, maintenance: 0, years: 1,
    });
    expect(tie.ok && tie.headline).toBe('৳0');
    if (tie.ok) {
      expect(tie.headlineLabel.en).toBe('Both cost the same per month');
      expect(tie.tiles[3].value).toBe('সমান / Equal');
      expect(tie.copyText).toContain('both cost the same');
    }
    const tiny = rentVsBuyCalculatorSpec.compute({
      rent: 0, price: 0.001, downPct: 100, rate: 0, tenure: 1, maintenance: 0, years: 1,
    });
    expect(tiny.ok && tiny.headline).toBe('৳0.0000833');
    if (tiny.ok) expect(tiny.tiles[1].value).toBe('৳0.001');
  });
  it('retirement: note names the chosen rate, not always the 4% rule', () => {
    const r = retirementCorpusCalculatorSpec.compute({ annualExpenses: 600000, withdrawalRate: 3 });
    if (r.ok) {
      expect(r.note?.en).toContain('3% withdrawal rate');
      expect(r.note?.en).not.toContain('4% rule');
      expect(r.note?.bn).toContain('৩%');
    }
  });
  it('revision: early years and year 9999 overflow format correctly', () => {
    const early = revisionSchedulerSpec.compute({ startDate: '0099-12-03', topics: 5 });
    expect(early.ok && early.headline).toBe('0099-12-04');
    if (early.ok) {
      expect(early.tiles[4].value).toBe('0100-01-02');
      expect(early.tiles[0].label.bn).toContain('(১ দিন পর)');
    }
    const late = revisionSchedulerSpec.compute({ startDate: '9999-12-25', topics: 1 });
    if (late.ok) {
      expect(late.tiles[4].value).toBe('10000-01-24');
      expect(late.copyText).toContain('1 topic from');
    }
    expect(revisionSchedulerSpec.compute({ startDate: '2026-02-30', topics: 5 }).ok).toBe(false);
  });
  it('ring: exact midpoint rounds up to the larger size', () => {
    const mid = ringSizeConverterSpec.compute({ circumference: 52.5 });
    expect(mid.ok && mid.headline).toBe('US 6½');
    const mid2 = ringSizeConverterSpec.compute({ circumference: 44.85 });
    expect(mid2.ok && mid2.headline).toBe('US 3½');
    const below = ringSizeConverterSpec.compute({ circumference: 52.4 });
    expect(below.ok && below.headline).toBe('US 6');
  });
  it('rule of 72: near-crossover difference does not display as fake 0', () => {
    const r = ruleOf72CalculatorSpec.compute({ rate: 7.85 });
    if (r.ok) {
      expect(r.tiles[1].value).not.toBe('0');
      expect(Number.parseFloat(r.tiles[1].value)).toBeGreaterThan(0);
    }
  });
  it('salary breakdown: tiny pay does not display as fake ৳0', () => {
    const r = salaryBreakdownCalculatorSpec.compute({
      basicPay: 0.001, houseRent: 0, medicalAllowance: 0, conveyanceAllowance: 0,
      otherAllowances: 0, taxDeduction: 0, pfDeduction: 0,
    });
    expect(r.ok && r.headline).toBe('৳0.001');
  });
  it('salary growth: one year is singular in label and copy', () => {
    const r = salaryGrowthProjectorSpec.compute({ currentSalary: 50000, incrementPct: 8, years: 1 });
    if (r.ok) {
      expect(r.headlineLabel.en).toBe('Monthly salary in 1 year');
      expect(r.copyText).toContain('Salary in 1 year:');
    }
  });
  it('salary increment: a pay cut is labelled a decrease; error names both bounds', () => {
    const cut = salaryIncrementCalculatorSpec.compute({ oldSalary: 50000, percent: -10 });
    expect(cut.ok && cut.headline).toBe('৳45,000');
    if (cut.ok) {
      expect(cut.tiles[0].label.en).toBe('Monthly decrease');
      expect(cut.tiles[0].value).toBe('৳5,000');
      expect(cut.tiles[1].label.en).toBe('Annual decrease');
      expect(cut.copyText).toContain('−৳5,000');
      expect(cut.copyText).not.toContain('+-');
    }
    const over = salaryIncrementCalculatorSpec.compute({ oldSalary: 50000, percent: 1001 });
    expect(over.ok).toBe(false);
    if (!over.ok) expect(over.error.en).toContain('at most 1000%');
    const tiny = salaryIncrementCalculatorSpec.compute({ oldSalary: 0.001, percent: 10 });
    expect(tiny.ok && tiny.headline).toBe('৳0.0011');
  });
});
