import { describe, expect, it } from 'vitest';
import { forceConverterSpec } from '../../tools/specs/forceConverter';
import { friendshipCalculatorSpec } from '../../tools/specs/friendshipCalculator';
import { futureValueCalculatorSpec } from '../../tools/specs/futureValueCalculator';
import { gardenSoilCalculatorSpec } from '../../tools/specs/gardenSoilCalculator';
import { gratuityCalculatorSpec } from '../../tools/specs/gratuityCalculator';
import { heatIndexCalculatorSpec } from '../../tools/specs/heatIndexCalculator';
import { homeLoanEmiCalculatorSpec } from '../../tools/specs/homeLoanEmiCalculator';
import { hourlyToSalaryConverterSpec } from '../../tools/specs/hourlyToSalaryConverter';

// Depth19 slice C: force / friendship / future-value / garden-soil /
// gratuity / heat-index / home-loan-emi / hourly-to-salary.
// Dated gratuity/home-loan rules and rates are untouched — guards,
// validation and honesty wording only. Friendship stays entertainment.

const specs = [
  forceConverterSpec,
  friendshipCalculatorSpec,
  futureValueCalculatorSpec,
  gardenSoilCalculatorSpec,
  gratuityCalculatorSpec,
  heatIndexCalculatorSpec,
  homeLoanEmiCalculatorSpec,
  hourlyToSalaryConverterSpec,
];

describe('depth19C examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
  it('guide examples recompute (tiles quoted in the bn+en guides)', () => {
    const fv = futureValueCalculatorSpec.compute({ presentValue: 100000, annualRate: 8, years: 5 });
    if (fv.ok) expect(fv.tiles[0].value).toBe('৳46,932.81');
    const soil = gardenSoilCalculatorSpec.compute({ length: 2, width: 1, depth: 30 });
    if (soil.ok) expect(soil.tiles.map((t) => t.value)).toEqual(['600 L', '15', '2 m²']);
    const grat = gratuityCalculatorSpec.compute({ monthlyBasic: 30000, years: 12 });
    if (grat.ok) expect(grat.tiles.map((t) => t.value)).toEqual(['৳45,000', '12', '45 দিন/বছর']);
    const heat = heatIndexCalculatorSpec.compute({ tempC: 32, humidity: 70 });
    if (heat.ok) {
      expect(heat.tiles[0].value).toBe('104.74°F');
      expect(heat.note?.en).toContain('8.41 °C hotter');
    }
    const home = homeLoanEmiCalculatorSpec.compute({ loanAmount: 3000000, annualRate: 9.5, tenureYears: 20 });
    if (home.ok) expect(home.tiles.map((t) => t.value)).toEqual(['৳3,711,344.55', '৳6,711,344.55', '240']);
    const hourly = hourlyToSalaryConverterSpec.compute({ hourlyRate: 500, hoursPerWeek: 40, weeksPerYear: 52 });
    if (hourly.ok) expect(hourly.tiles.map((t) => t.value)).toEqual(['৳86,666.67', '৳20,000']);
    const friend = friendshipCalculatorSpec.compute({ name1: 'Ali', name2: 'Hasan' });
    if (friend.ok) {
      expect(friend.tiles[0].value).toContain('Growing friendship');
      expect(friend.note?.en).toContain('ENTERTAINMENT');
    }
  });
});

describe('depth19C blank / Bangla-digit / boolean inputs', () => {
  it('blank numeric field is an error, never silently 0', () => {
    expect(forceConverterSpec.compute({ value: '', from: 'N', to: 'lbf' }).ok).toBe(false);
    expect(futureValueCalculatorSpec.compute({ presentValue: '', annualRate: 8, years: 5 }).ok).toBe(false);
    expect(futureValueCalculatorSpec.compute({ presentValue: 100000, annualRate: '', years: 5 }).ok).toBe(false);
    expect(gardenSoilCalculatorSpec.compute({ length: '', width: 1, depth: 30 }).ok).toBe(false);
    expect(gratuityCalculatorSpec.compute({ monthlyBasic: '', years: 12 }).ok).toBe(false);
    expect(heatIndexCalculatorSpec.compute({ tempC: '', humidity: 70 }).ok).toBe(false);
    expect(heatIndexCalculatorSpec.compute({ tempC: 32, humidity: '' }).ok).toBe(false);
    expect(homeLoanEmiCalculatorSpec.compute({ loanAmount: 3000000, annualRate: '', tenureYears: 20 }).ok).toBe(false);
    expect(hourlyToSalaryConverterSpec.compute({ hourlyRate: '', hoursPerWeek: 40, weeksPerYear: 52 }).ok).toBe(false);
    expect(hourlyToSalaryConverterSpec.compute({ hourlyRate: 500, hoursPerWeek: '', weeksPerYear: 52 }).ok).toBe(false);
    expect(friendshipCalculatorSpec.compute({ name1: '', name2: 'Hasan' }).ok).toBe(false);
  });
  it('boolean is never coerced to 1 or to a name', () => {
    expect(forceConverterSpec.compute({ value: true, from: 'N', to: 'lbf' }).ok).toBe(false);
    expect(futureValueCalculatorSpec.compute({ presentValue: 100000, annualRate: true, years: 5 }).ok).toBe(false);
    expect(gardenSoilCalculatorSpec.compute({ length: true, width: true, depth: true }).ok).toBe(false);
    expect(gratuityCalculatorSpec.compute({ monthlyBasic: true, years: true }).ok).toBe(false);
    expect(heatIndexCalculatorSpec.compute({ tempC: true, humidity: 70 }).ok).toBe(false);
    expect(homeLoanEmiCalculatorSpec.compute({ loanAmount: true, annualRate: 9.5, tenureYears: 20 }).ok).toBe(false);
    expect(hourlyToSalaryConverterSpec.compute({ hourlyRate: true, hoursPerWeek: 40, weeksPerYear: 52 }).ok).toBe(false);
    expect(friendshipCalculatorSpec.compute({ name1: true, name2: 'Hasan' }).ok).toBe(false);
    expect(friendshipCalculatorSpec.compute({ name1: { toString: () => 'Ali' } as unknown as string, name2: 'Hasan' }).ok).toBe(false);
  });
  it('Bangla digits are accepted like Latin digits', () => {
    expect(forceConverterSpec.compute({ value: '১০০', from: 'N', to: 'lbf' })).toMatchObject({ ok: true, headline: '22.48' });
    expect(futureValueCalculatorSpec.compute({ presentValue: '১০০০০০', annualRate: '৮', years: '৫' })).toMatchObject({ ok: true, headline: '৳146,932.81' });
    expect(gardenSoilCalculatorSpec.compute({ length: '২', width: '১', depth: '৩০' })).toMatchObject({ ok: true, headline: '0.6 m³' });
    expect(gratuityCalculatorSpec.compute({ monthlyBasic: '৩০০০০', years: '১২' })).toMatchObject({ ok: true, headline: '৳540,000' });
    expect(heatIndexCalculatorSpec.compute({ tempC: '৩২', humidity: '৭০' })).toMatchObject({ ok: true, headline: '40.41°C' });
    expect(homeLoanEmiCalculatorSpec.compute({ loanAmount: '৩০০০০০০', annualRate: '৯.৫', tenureYears: '২০' })).toMatchObject({ ok: true, headline: '৳27,963.94' });
    expect(hourlyToSalaryConverterSpec.compute({ hourlyRate: '৫০০', hoursPerWeek: '৪০', weeksPerYear: '৫২' })).toMatchObject({ ok: true, headline: '৳1,040,000' });
    expect(friendshipCalculatorSpec.compute({ name1: 'আলী', name2: 'হাসান' }).ok).toBe(true);
  });
});

describe('depth19C force converter', () => {
  it('exact factors: 1 kgf = 9.80665 N, 1 lbf = 16 ozf, 1 N = 100000 dyn', () => {
    expect(forceConverterSpec.compute({ value: 1, from: 'kgf', to: 'N' })).toMatchObject({ headline: '9.81' });
    expect(forceConverterSpec.compute({ value: 1, from: 'lbf', to: 'ozf' })).toMatchObject({ headline: '16' });
    expect(forceConverterSpec.compute({ value: 1, from: 'N', to: 'dyn' })).toMatchObject({ headline: '100,000' });
  });
  it('prototype-chain select values are rejected', () => {
    for (const bad of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
      expect(forceConverterSpec.compute({ value: 100, from: bad, to: 'N' }).ok, bad).toBe(false);
      expect(forceConverterSpec.compute({ value: 100, from: 'N', to: bad }).ok, bad).toBe(false);
    }
  });
  it('tiny factor/result never display as 0; zero and negatives handled', () => {
    const r = forceConverterSpec.compute({ value: 1, from: 'dyn', to: 'kN' });
    if (r.ok) {
      expect(r.headline).toBe('0.00000001');
      expect(r.tiles[2].value).toContain('1e-8');
      expect(r.tiles[2].value).not.toContain('= 0 ');
    }
    expect(forceConverterSpec.compute({ value: 0, from: 'N', to: 'lbf' })).toMatchObject({ ok: true, headline: '0' });
    expect(forceConverterSpec.compute({ value: -1, from: 'N', to: 'lbf' }).ok).toBe(false);
    expect(forceConverterSpec.compute({ value: 1e308, from: 'kN', to: 'dyn' }).ok).toBe(false);
    expect(forceConverterSpec.compute({ value: Number.POSITIVE_INFINITY, from: 'N', to: 'lbf' }).ok).toBe(false);
    expect(forceConverterSpec.compute({ value: Number.NaN, from: 'N', to: 'lbf' }).ok).toBe(false);
  });
});

describe('depth19C friendship (entertainment)', () => {
  it('deterministic, digits-only names rejected in both scripts', () => {
    const a = friendshipCalculatorSpec.compute({ name1: 'Ali', name2: 'Hasan' });
    const b = friendshipCalculatorSpec.compute({ name1: 'ali', name2: 'hasan' });
    expect(a.ok && a.headline).toBe(b.ok && b.headline);
    expect(friendshipCalculatorSpec.compute({ name1: '123', name2: 'Hasan' }).ok).toBe(false);
    expect(friendshipCalculatorSpec.compute({ name1: '১২৩', name2: 'হাসান' }).ok).toBe(false);
    expect(friendshipCalculatorSpec.compute({ name1: '!!!', name2: 'Hasan' }).ok).toBe(false);
    expect(friendshipCalculatorSpec.sourceNote.en).toContain('5–100');
  });
});

describe('depth19C finance / soil / heat edge cases', () => {
  it('tiny money results never display as fake 0', () => {
    expect(futureValueCalculatorSpec.compute({ presentValue: 0.001, annualRate: 0, years: 1 })).toMatchObject({ headline: '৳0.001' });
    expect(gratuityCalculatorSpec.compute({ monthlyBasic: 0.001, years: 1 })).toMatchObject({ headline: '৳0.001' });
    expect(hourlyToSalaryConverterSpec.compute({ hourlyRate: 0.001, hoursPerWeek: 1, weeksPerYear: 1 })).toMatchObject({ headline: '৳0.001' });
    const home = homeLoanEmiCalculatorSpec.compute({ loanAmount: 0.01, annualRate: 0, tenureYears: 1 });
    if (home.ok) expect(home.headline).not.toBe('৳0');
  });
  it('Infinity / overflow guarded everywhere', () => {
    expect(futureValueCalculatorSpec.compute({ presentValue: Number.POSITIVE_INFINITY, annualRate: 8, years: 5 }).ok).toBe(false);
    expect(gardenSoilCalculatorSpec.compute({ length: Number.POSITIVE_INFINITY, width: 1, depth: 30 }).ok).toBe(false);
    expect(gratuityCalculatorSpec.compute({ monthlyBasic: 1e308, years: 12 }).ok).toBe(false);
    expect(heatIndexCalculatorSpec.compute({ tempC: Number.POSITIVE_INFINITY, humidity: 70 }).ok).toBe(false);
    expect(homeLoanEmiCalculatorSpec.compute({ loanAmount: Number.POSITIVE_INFINITY, annualRate: 9.5, tenureYears: 20 }).ok).toBe(false);
    expect(hourlyToSalaryConverterSpec.compute({ hourlyRate: 1e308, hoursPerWeek: 168, weeksPerYear: 52 }).ok).toBe(false);
  });
  it('garden soil: exact bag count does not ceil up on float dust', () => {
    // 0.1 × 0.2 m at 200 cm = exactly 40 L = 1 bag (was 2).
    const r = gardenSoilCalculatorSpec.compute({ length: 0.1, width: 0.2, depth: 200 });
    if (r.ok) expect(r.tiles.map((t) => t.value)).toEqual(['40 L', '1', '0.02 m²']);
    expect(gardenSoilCalculatorSpec.compute({ length: 0, width: 1, depth: 30 }).ok).toBe(false);
    expect(gardenSoilCalculatorSpec.compute({ length: -2, width: 1, depth: 30 }).ok).toBe(false);
  });
  it('gratuity part-year rule: over six months counts, exactly six does not', () => {
    expect(gratuityCalculatorSpec.compute({ monthlyBasic: 30000, years: 0.4 }).ok).toBe(false);
    expect(gratuityCalculatorSpec.compute({ monthlyBasic: 30000, years: 0.6 })).toMatchObject({ headline: '৳30,000' });
    // 10.5 -> 10 years at 30 days; 10.6 -> 11 years at 45 days (rates unchanged).
    expect(gratuityCalculatorSpec.compute({ monthlyBasic: 30000, years: 10.5 })).toMatchObject({ headline: '৳300,000' });
    expect(gratuityCalculatorSpec.compute({ monthlyBasic: 30000, years: 10.6 })).toMatchObject({ headline: '৳495,000' });
    expect(gratuityCalculatorSpec.compute({ monthlyBasic: -1, years: 12 }).ok).toBe(false);
  });
  it('heat index rated range, adjustment and edge wording', () => {
    expect(heatIndexCalculatorSpec.compute({ tempC: 26.6, humidity: 70 }).ok).toBe(false);
    expect(heatIndexCalculatorSpec.compute({ tempC: 32, humidity: 39 }).ok).toBe(false);
    expect(heatIndexCalculatorSpec.compute({ tempC: 51, humidity: 70 }).ok).toBe(false);
    // 30 °C / 90% includes the NWS high-humidity adjustment.
    expect(heatIndexCalculatorSpec.compute({ tempC: 30, humidity: 90 })).toMatchObject({ headline: '40.77°C' });
    // At the rated edge the regression sits fractionally below air temp;
    // the note must not claim it feels hotter by a negative amount.
    const edge = heatIndexCalculatorSpec.compute({ tempC: 26.7, humidity: 40 });
    if (edge.ok) {
      expect(edge.note?.en).toContain('about the same');
      expect(edge.note?.en).not.toContain('-0');
    }
  });
  it('home loan tenure is whole years; 0% rate splits principal evenly', () => {
    expect(homeLoanEmiCalculatorSpec.compute({ loanAmount: 3000000, annualRate: 9.5, tenureYears: 1.04 }).ok).toBe(false);
    expect(homeLoanEmiCalculatorSpec.compute({ loanAmount: 120000, annualRate: 0, tenureYears: 1 })).toMatchObject({ headline: '৳10,000' });
    expect(homeLoanEmiCalculatorSpec.compute({ loanAmount: 3000000, annualRate: -1, tenureYears: 20 }).ok).toBe(false);
  });
  it('hourly caps and ranges', () => {
    expect(hourlyToSalaryConverterSpec.compute({ hourlyRate: 500, hoursPerWeek: 169, weeksPerYear: 52 }).ok).toBe(false);
    expect(hourlyToSalaryConverterSpec.compute({ hourlyRate: 500, hoursPerWeek: 40, weeksPerYear: 53 }).ok).toBe(false);
    expect(hourlyToSalaryConverterSpec.compute({ hourlyRate: -500, hoursPerWeek: 40, weeksPerYear: 52 }).ok).toBe(false);
    expect(futureValueCalculatorSpec.compute({ presentValue: 100000, annualRate: 31, years: 5 }).ok).toBe(false);
    expect(futureValueCalculatorSpec.compute({ presentValue: 100000, annualRate: 8, years: 0 }).ok).toBe(false);
  });
});
