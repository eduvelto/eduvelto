import { describe, expect, it } from 'vitest';
import { paintNeededCalculatorSpec } from '../../tools/specs/paintNeededCalculator';
import { percentageCalculatorSpec } from '../../tools/specs/percentageCalculator';
import { periodTrackerSpec } from '../../tools/specs/periodTracker';
import { personalLoanEmiCalculatorSpec } from '../../tools/specs/personalLoanEmiCalculator';
import { phoneNumberValidatorSpec } from '../../tools/specs/phoneNumberValidator';
import { plasterCalculatorSpec } from '../../tools/specs/plasterCalculator';
import { pregnancyWeekCalculatorSpec } from '../../tools/specs/pregnancyWeekCalculator';
import { presentValueCalculatorSpec } from '../../tools/specs/presentValueCalculator';

// Depth20 slice C: paint / percentage / period / personal-loan-emi /
// phone-validator / plaster / pregnancy-week / present-value.
// Period & pregnancy results stay estimates, not medical advice.

const specs = [
  paintNeededCalculatorSpec,
  percentageCalculatorSpec,
  periodTrackerSpec,
  personalLoanEmiCalculatorSpec,
  phoneNumberValidatorSpec,
  plasterCalculatorSpec,
  pregnancyWeekCalculatorSpec,
  presentValueCalculatorSpec,
];

describe('depth20C examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
});

describe('depth20C blank / boolean / Bangla-digit inputs', () => {
  it('blank numeric field is an error, never silently 0', () => {
    expect(percentageCalculatorSpec.compute({ mode: 'of', x: '', y: 200 }).ok).toBe(false);
    expect(personalLoanEmiCalculatorSpec.compute({ loanAmount: 500000, annualRate: '', tenureYears: 3 }).ok).toBe(false);
    expect(presentValueCalculatorSpec.compute({ futureValue: '', annualRate: 8, years: 5 }).ok).toBe(false);
    expect(presentValueCalculatorSpec.compute({ futureValue: 200000, annualRate: '', years: 5 }).ok).toBe(false);
    expect(paintNeededCalculatorSpec.compute({ area: '', coats: 2, coverage: 10 }).ok).toBe(false);
    expect(periodTrackerSpec.compute({ lastPeriod: '2026-11-20', cycleLength: '' }).ok).toBe(false);
    expect(phoneNumberValidatorSpec.compute({ phoneNumber: '' }).ok).toBe(false);
  });
  it('boolean is not 1', () => {
    expect(paintNeededCalculatorSpec.compute({ area: true, coats: true, coverage: true }).ok).toBe(false);
    expect(percentageCalculatorSpec.compute({ mode: 'of', x: true, y: 200 }).ok).toBe(false);
    expect(periodTrackerSpec.compute({ lastPeriod: '2026-11-20', cycleLength: true }).ok).toBe(false);
    expect(personalLoanEmiCalculatorSpec.compute({ loanAmount: true, annualRate: true, tenureYears: true }).ok).toBe(false);
    expect(phoneNumberValidatorSpec.compute({ phoneNumber: true }).ok).toBe(false);
    expect(plasterCalculatorSpec.compute({ wallAreaSqFt: true, thicknessMm: '12', mixRatio: '1:4' }).ok).toBe(false);
    expect(plasterCalculatorSpec.compute({ wallAreaSqFt: 100, thicknessMm: true, mixRatio: '1:4' }).ok).toBe(false);
    expect(pregnancyWeekCalculatorSpec.compute({ lmpDate: true, asOfDate: '2026-12-03' }).ok).toBe(false);
    expect(presentValueCalculatorSpec.compute({ futureValue: true, annualRate: true, years: true }).ok).toBe(false);
  });
  it('Bangla digits are accepted everywhere', () => {
    expect(paintNeededCalculatorSpec.compute({ area: '৪০', coats: '২', coverage: '১০' })).toMatchObject({ ok: true, headline: '8 L' });
    expect(percentageCalculatorSpec.compute({ mode: 'of', x: '২৫', y: '২০০' })).toMatchObject({ ok: true, headline: '50' });
    expect(periodTrackerSpec.compute({ lastPeriod: '২০২৬-১১-২০', cycleLength: '২৮' })).toMatchObject({ ok: true, headline: '18 Dec 2026' });
    expect(personalLoanEmiCalculatorSpec.compute({ loanAmount: '৫,০০,০০০', annualRate: '১৪', tenureYears: '৩' })).toMatchObject({ ok: true, headline: '৳17,088.81' });
    expect(plasterCalculatorSpec.compute({ wallAreaSqFt: '১০০', thicknessMm: '১২', mixRatio: '১:৪' })).toMatchObject({ ok: true, headline: '0.84' });
    expect(pregnancyWeekCalculatorSpec.compute({ lmpDate: '২০২৬-০৯-০১', asOfDate: '২০২৬-১২-০৩' })).toMatchObject({ ok: true, headline: '13 সপ্তাহ, 2 দিন' });
    expect(presentValueCalculatorSpec.compute({ futureValue: '২০০০০০', annualRate: '৮', years: '৫' })).toMatchObject({ ok: true, headline: '৳136,116.64' });
  });
  it('prototype-chain select values are rejected', () => {
    expect(percentageCalculatorSpec.compute({ mode: 'constructor', x: 25, y: 200 }).ok).toBe(false);
    expect(percentageCalculatorSpec.compute({ mode: '__proto__', x: 25, y: 200 }).ok).toBe(false);
    expect(percentageCalculatorSpec.compute({ x: 25, y: 200 }).ok).toBe(false);
    expect(plasterCalculatorSpec.compute({ wallAreaSqFt: 100, thicknessMm: '12', mixRatio: 'constructor' }).ok).toBe(false);
    expect(plasterCalculatorSpec.compute({ wallAreaSqFt: 100, thicknessMm: '__proto__', mixRatio: '1:4' }).ok).toBe(false);
  });
});

describe('depth20C tool-specific fixes', () => {
  it('paint: float ceil does not overbuy an exact litre', () => {
    // 2.1 / 0.3 is exactly 7, float gives 7.000000000000001.
    const r = paintNeededCalculatorSpec.compute({ area: 2.1, coats: 1, coverage: 0.3 });
    expect(r).toMatchObject({ ok: true, headline: '7 L' });
  });
  it('paint: tiny exact amount is not a fake 0', () => {
    const r = paintNeededCalculatorSpec.compute({ area: 0.001, coats: 1, coverage: 10 });
    expect(r.ok && r.tiles[1].value).toBe('0.0001 L');
    expect(paintNeededCalculatorSpec.compute({ area: 1e308, coats: 10, coverage: 1e308 }).ok).toBe(false);
  });
  it('percentage: tiny result and huge inputs stay honest', () => {
    const r = percentageCalculatorSpec.compute({ mode: 'is', x: 1, y: 1e12 });
    expect(r.ok && r.headline).not.toBe('0%');
    expect(percentageCalculatorSpec.compute({ mode: 'of', x: Number.NaN, y: 200 }).ok).toBe(false);
    expect(percentageCalculatorSpec.compute({ mode: 'of', x: 25, y: Number.POSITIVE_INFINITY }).ok).toBe(false);
  });
  it('period: impossible and fractional inputs rejected', () => {
    expect(periodTrackerSpec.compute({ lastPeriod: '2026-02-30', cycleLength: 28 }).ok).toBe(false);
    expect(periodTrackerSpec.compute({ lastPeriod: '2026-11-20', cycleLength: 28.5 }).ok).toBe(false);
    expect(periodTrackerSpec.compute({ lastPeriod: '2026-11-20', cycleLength: Number.NaN }).ok).toBe(false);
  });
  it('personal loan: tenure must be whole months, tiny rate interest not fake 0', () => {
    expect(personalLoanEmiCalculatorSpec.compute({ loanAmount: 500000, annualRate: 14, tenureYears: 1.04 }).ok).toBe(false);
    const half = personalLoanEmiCalculatorSpec.compute({ loanAmount: 500000, annualRate: 14, tenureYears: 1.5 });
    expect(half.ok && half.tiles[2].value).toBe('18');
    const tiny = personalLoanEmiCalculatorSpec.compute({ loanAmount: 500000, annualRate: 1e-9, tenureYears: 3 });
    expect(tiny.ok && tiny.tiles[0].value).not.toBe('৳0');
  });
  it('phone: Bangla digits, +880 shape, separators, 880/00880 forms', () => {
    const bn = phoneNumberValidatorSpec.compute({ phoneNumber: '০১৭১২৩৪৫৬৭৮' });
    expect(bn.ok && bn.tiles[1].value).toContain('Grameenphone');
    const intl = phoneNumberValidatorSpec.compute({ phoneNumber: '+8801712345678' });
    expect(intl.ok && intl.tiles[1].value).toBe('+880');
    expect(intl.ok && intl.tiles.some((t) => t.value.includes('Grameenphone'))).toBe(true);
    // +880 with an invalid Bangladeshi subscriber part is not valid.
    expect(phoneNumberValidatorSpec.compute({ phoneNumber: '+8801212345678' }).ok).toBe(false);
    expect(phoneNumberValidatorSpec.compute({ phoneNumber: '+88001712345678' }).ok).toBe(false);
    // E.164 country codes never start with 0.
    expect(phoneNumberValidatorSpec.compute({ phoneNumber: '+01234567' }).ok).toBe(false);
    expect(phoneNumberValidatorSpec.compute({ phoneNumber: '8801712345678' }).ok).toBe(true);
    expect(phoneNumberValidatorSpec.compute({ phoneNumber: '008801712345678' }).ok).toBe(true);
    expect(phoneNumberValidatorSpec.compute({ phoneNumber: '(017) 1234-5678' }).ok).toBe(true);
  });
  it('plaster: whole-bags-to-buy tile rounds up', () => {
    const r = plasterCalculatorSpec.compute({ wallAreaSqFt: 100, thicknessMm: '12', mixRatio: '1:4' });
    expect(r.ok && r.tiles[1].value).toBe('1');
    expect(r.ok && r.tiles[1].label.en).toBe('Whole bags to buy');
  });
  it('pregnancy: impossible/reversed/overlong dates and past-due note', () => {
    expect(pregnancyWeekCalculatorSpec.compute({ lmpDate: '2026-02-30', asOfDate: '2026-12-03' }).ok).toBe(false);
    expect(pregnancyWeekCalculatorSpec.compute({ lmpDate: '2026-12-03', asOfDate: '2026-09-01' }).ok).toBe(false);
    expect(pregnancyWeekCalculatorSpec.compute({ lmpDate: '2026-01-01', asOfDate: '2027-06-01' }).ok).toBe(false);
    const past = pregnancyWeekCalculatorSpec.compute({ lmpDate: '2026-01-01', asOfDate: '2026-10-20' });
    expect(past.ok && past.note?.en).toContain('due date has passed');
    const boundary = pregnancyWeekCalculatorSpec.compute({ lmpDate: '2026-01-01', asOfDate: '2026-04-09' });
    expect(boundary).toMatchObject({ ok: true, headline: '14 সপ্তাহ, 0 দিন' });
    expect(boundary.ok && boundary.tiles[0].value).toBe('দ্বিতীয় ত্রৈমাসিক');
  });
  it('present value: tiny PV is not a fake ৳0', () => {
    const r = presentValueCalculatorSpec.compute({ futureValue: 1, annualRate: 30, years: 40 });
    expect(r.ok && r.headline).not.toBe('৳0');
    expect(presentValueCalculatorSpec.compute({ futureValue: Number.POSITIVE_INFINITY, annualRate: 8, years: 5 }).ok).toBe(false);
  });
});
