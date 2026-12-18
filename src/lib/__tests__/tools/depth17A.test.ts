import { describe, expect, it } from 'vitest';
import { aprCalculatorSpec } from '../../tools/specs/aprCalculator';
import { fitraCalculatorSpec } from '../../tools/specs/fitraCalculator';
import { incomeTaxRebateCalculatorSpec } from '../../tools/specs/incomeTaxRebateCalculator';
import { pensionCalculatorSpec } from '../../tools/specs/pensionCalculator';
import { landTaxCalculatorSpec } from '../../tools/specs/landTaxCalculator';
import { vehicleTaxCalculatorSpec } from '../../tools/specs/vehicleTaxCalculator';
import { workHoursCalculatorSpec } from '../../tools/specs/workHoursCalculator';
import { internetDataUsageCalculatorSpec } from '../../tools/specs/internetDataUsageCalculator';
import { TOOL_GUIDE_SECTIONS } from '../../toolsGuides';

// Depth17 slice A: apr / fitra / income-tax-rebate / pension / land-tax /
// vehicle-tax / work-hours / internet-data-usage. Rates and slabs are
// untouched — guards, validation and honesty wording only.

const specs = [
  aprCalculatorSpec,
  fitraCalculatorSpec,
  incomeTaxRebateCalculatorSpec,
  pensionCalculatorSpec,
  landTaxCalculatorSpec,
  vehicleTaxCalculatorSpec,
  workHoursCalculatorSpec,
  internetDataUsageCalculatorSpec,
];

describe('depth17A examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
  it('guide examples recompute', () => {
    // Work-hours guide: 09:00-19:30, 60 min break -> 9.5 h, 1.5 h overtime.
    const wh = workHoursCalculatorSpec.compute({ start: '09:00', end: '19:30', breakMinutes: 60 });
    expect(wh.ok && wh.headline).toBe('9.5');
    if (wh.ok) expect(wh.tiles[0].value).toBe('1.5');
    // Pension guide gratuity: 22,500 x 230 = 5,175,000.
    const pen = pensionCalculatorSpec.compute({ lastBasicPay: 50000, serviceYears: 25, pensionRatePercent: 90 });
    if (pen.ok) expect(pen.tiles.map((t) => t.value)).toContain('৳5,175,000');
    // Vehicle guide: monthly average and extra-car tax for the 1500cc band.
    const veh = vehicleTaxCalculatorSpec.compute({ engineCC: '1500' });
    if (veh.ok) {
      expect(veh.tiles.map((t) => t.value)).toContain('৳2,083.33');
      expect(veh.tiles.map((t) => t.value)).toContain('৳37,500');
    }
  });
});

describe('depth17A blank / Bangla-digit / boolean inputs (all 8)', () => {
  it('blank numeric field is an error, never silently 0', () => {
    // 0 is in-range for APR rate, rebate income/investment, work-hours
    // break and streaming hours, so blank-as-zero previously produced
    // a false ok result there.
    expect(aprCalculatorSpec.compute({ rate: '', frequency: '12' }).ok).toBe(false);
    expect(incomeTaxRebateCalculatorSpec.compute({ taxableIncome: '', investment: 200000 }).ok).toBe(false);
    expect(incomeTaxRebateCalculatorSpec.compute({ taxableIncome: 1000000, investment: '' }).ok).toBe(false);
    expect(workHoursCalculatorSpec.compute({ start: '09:00', end: '18:00', breakMinutes: '' }).ok).toBe(false);
    expect(internetDataUsageCalculatorSpec.compute({ hours: '', quality: 'hd', days: 30 }).ok).toBe(false);
    expect(fitraCalculatorSpec.compute({ perPersonAmount: 110, members: '' }).ok).toBe(false);
    expect(pensionCalculatorSpec.compute({ lastBasicPay: '', serviceYears: 25, pensionRatePercent: 90 }).ok).toBe(false);
    expect(landTaxCalculatorSpec.compute({ areaDecimal: '', landCategory: '10' }).ok).toBe(false);
    expect(vehicleTaxCalculatorSpec.compute({ engineCC: '' }).ok).toBe(false);
    expect(internetDataUsageCalculatorSpec.compute({ hours: 2, quality: 'hd', days: '' }).ok).toBe(false);
  });
  it('Bangla digits compute the same as Latin digits', () => {
    const apr = aprCalculatorSpec.compute({ rate: '১২', frequency: '১২' });
    expect(apr.ok && apr.headline).toBe('12.68%');
    const fitra = fitraCalculatorSpec.compute({ perPersonAmount: '১১০', members: '৫' });
    expect(fitra.ok && fitra.headline).toBe('৳550');
    const rebate = incomeTaxRebateCalculatorSpec.compute({ taxableIncome: '১০০০০০০', investment: '২০০০০০' });
    expect(rebate.ok && rebate.headline).toBe('৳20,000');
    const pension = pensionCalculatorSpec.compute({ lastBasicPay: '৫০০০০', serviceYears: '২৫', pensionRatePercent: '৯০' });
    expect(pension.ok && pension.headline).toBe('৳22,500');
    const land = landTaxCalculatorSpec.compute({ areaDecimal: '১০', landCategory: '১০' });
    expect(land.ok && land.headline).toBe('৳100');
    const vehicle = vehicleTaxCalculatorSpec.compute({ engineCC: '১৫০০' });
    expect(vehicle.ok && vehicle.headline).toBe('৳25,000');
    // The bn placeholder itself shows ০৯:০০ — Bangla times must parse.
    const wh = workHoursCalculatorSpec.compute({ start: '০৯:০০', end: '১৮:০০', breakMinutes: '৬০' });
    expect(wh.ok && wh.headline).toBe('8');
    const net = internetDataUsageCalculatorSpec.compute({ hours: '২', quality: 'hd', days: '৩০' });
    expect(net.ok && net.headline).toBe('180 GB');
  });
  it('booleans are not numbers (true must not become 1)', () => {
    expect(aprCalculatorSpec.compute({ rate: true, frequency: '12' }).ok).toBe(false);
    expect(fitraCalculatorSpec.compute({ perPersonAmount: 110, members: true }).ok).toBe(false);
    expect(incomeTaxRebateCalculatorSpec.compute({ taxableIncome: true, investment: 200000 }).ok).toBe(false);
    expect(pensionCalculatorSpec.compute({ lastBasicPay: 50000, serviceYears: true, pensionRatePercent: 90 }).ok).toBe(false);
    expect(landTaxCalculatorSpec.compute({ areaDecimal: true, landCategory: '10' }).ok).toBe(false);
    expect(vehicleTaxCalculatorSpec.compute({ engineCC: true }).ok).toBe(false);
    expect(workHoursCalculatorSpec.compute({ start: '09:00', end: '18:00', breakMinutes: true }).ok).toBe(false);
    expect(internetDataUsageCalculatorSpec.compute({ hours: true, quality: 'hd', days: 30 }).ok).toBe(false);
    expect(internetDataUsageCalculatorSpec.compute({ hours: 2, quality: 'hd', days: true }).ok).toBe(false);
  });
  it('NaN / Infinity / huge / negative stay errors', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, 1e308, -5]) {
      expect(aprCalculatorSpec.compute({ rate: bad, frequency: '12' }).ok).toBe(false);
      expect(fitraCalculatorSpec.compute({ perPersonAmount: bad, members: 5 }).ok).toBe(false);
      expect(incomeTaxRebateCalculatorSpec.compute({ taxableIncome: bad, investment: 1 }).ok).toBe(false);
      expect(pensionCalculatorSpec.compute({ lastBasicPay: bad, serviceYears: 25, pensionRatePercent: 90 }).ok).toBe(false);
      expect(landTaxCalculatorSpec.compute({ areaDecimal: bad, landCategory: '10' }).ok).toBe(false);
      expect(workHoursCalculatorSpec.compute({ start: '09:00', end: '18:00', breakMinutes: bad }).ok).toBe(false);
      expect(internetDataUsageCalculatorSpec.compute({ hours: bad, quality: 'hd', days: 30 }).ok).toBe(false);
    }
  });
  it('prototype keys are not valid select values (no NaN headlines)', () => {
    // 'toString' in {} is true via the prototype chain.
    expect(landTaxCalculatorSpec.compute({ areaDecimal: 10, landCategory: 'toString' }).ok).toBe(false);
    expect(vehicleTaxCalculatorSpec.compute({ engineCC: 'constructor' }).ok).toBe(false);
    expect(internetDataUsageCalculatorSpec.compute({ hours: 2, quality: 'toString', days: 30 }).ok).toBe(false);
  });
});

describe('depth17A apr', () => {
  it('tiny non-zero rate does not headline as 0%', () => {
    const r = aprCalculatorSpec.compute({ rate: 0.001, frequency: '12' });
    expect(r.ok && r.headline).not.toBe('0%');
  });
  it('zero rate: effective rate is zero at any frequency, note says so', () => {
    const r = aprCalculatorSpec.compute({ rate: 0, frequency: '365' });
    expect(r.ok && r.headline).toBe('0%');
    if (r.ok) expect(r.note?.en).toContain('zero');
  });
});

describe('depth17A income tax rebate', () => {
  it('tiny non-zero rebate does not display as ৳0', () => {
    const r = incomeTaxRebateCalculatorSpec.compute({ taxableIncome: 0.1, investment: 100 });
    expect(r.ok && r.headline).toBe('৳0.003');
  });
  it('zero income or zero investment legitimately gives ৳0', () => {
    const r = incomeTaxRebateCalculatorSpec.compute({ taxableIncome: 0, investment: 200000 });
    expect(r.ok && r.headline).toBe('৳0');
  });
});

describe('depth17A fractional counts', () => {
  it('fitra members, pension years, break minutes and streaming days must be whole', () => {
    expect(fitraCalculatorSpec.compute({ perPersonAmount: 110, members: 2.5 }).ok).toBe(false);
    expect(pensionCalculatorSpec.compute({ lastBasicPay: 50000, serviceYears: 25.5, pensionRatePercent: 90 }).ok).toBe(false);
    expect(workHoursCalculatorSpec.compute({ start: '09:00', end: '18:00', breakMinutes: 30.5 }).ok).toBe(false);
    expect(internetDataUsageCalculatorSpec.compute({ hours: 2, quality: 'hd', days: 30.5 }).ok).toBe(false);
  });
});

describe('depth17A land tax agricultural exemption boundary', () => {
  it('exempt up to 25 bigha (825 decimals), error above instead of false ৳0', () => {
    const at = landTaxCalculatorSpec.compute({ areaDecimal: 825, landCategory: '0' });
    expect(at.ok && at.headline).toBe('৳0');
    expect(landTaxCalculatorSpec.compute({ areaDecimal: 826, landCategory: '0' }).ok).toBe(false);
    expect(landTaxCalculatorSpec.compute({ areaDecimal: 100000, landCategory: '0' }).ok).toBe(false);
  });
  it('rate schedule is marked not-yet-confirmed against the official gazette (18 Dec 2026)', () => {
    // Act verified, schedule partial: no official-rate claim until a
    // readable gazette schedule confirms it. Rates themselves unchanged.
    expect(landTaxCalculatorSpec.sourceNote?.bn).toContain('সরকারি গেজেটের সঙ্গে মিলিয়ে নিশ্চিত করা হয়নি');
    expect(landTaxCalculatorSpec.sourceNote?.en).toContain('not yet been confirmed against the official gazette');
    const r = landTaxCalculatorSpec.compute({ areaDecimal: 10, landCategory: '10' });
    if (r.ok) {
      expect(r.note?.bn).toContain('সরকারি গেজেটের সঙ্গে মিলিয়ে নিশ্চিত করা হয়নি');
      expect(r.note?.en).toContain('not yet been confirmed against the official gazette');
    }
    const guide = TOOL_GUIDE_SECTIONS['land-tax-calculator'];
    expect(guide.bn.formula).toContain('সরকারি গেজেটের সঙ্গে মিলিয়ে নিশ্চিত করা হয়নি');
    expect(guide.en.formula).toContain('not yet been confirmed against the official gazette');
    expect(guide.bn.faq.map((f) => f.a).join(' ')).toContain('নিশ্চিত করা হয়নি');
    expect(guide.en.faq.map((f) => f.a).join(' ')).toContain('not yet been confirmed');
    // Reported rates still the ones in the table — marking, not guessing.
    for (const [cat, headline] of [['10', '৳100'], ['60', '৳600'], ['300', '৳3,000']] as const) {
      const out = landTaxCalculatorSpec.compute({ areaDecimal: 10, landCategory: cat });
      expect(out.ok && out.headline).toBe(headline);
    }
  });
  it('tile values are language-neutral', () => {
    const r = landTaxCalculatorSpec.compute({ areaDecimal: 10, landCategory: '10' });
    expect(r.ok).toBe(true);
    if (r.ok) for (const tile of r.tiles) expect(tile.value).not.toMatch(/[অ-হা-ৌ]/);
  });
});

describe('depth17A vehicle tax / internet data tiles and tiny values', () => {
  it('vehicle band tile is language-neutral', () => {
    const r = vehicleTaxCalculatorSpec.compute({ engineCC: '1500' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.tiles[0].value).toBe('≤1500');
      for (const tile of r.tiles) expect(tile.value).not.toMatch(/[অ-হা-ৌ]/);
    }
  });
  it('internet tiles are language-neutral and tiny usage is not 0 GB', () => {
    const r = internetDataUsageCalculatorSpec.compute({ hours: 2, quality: 'hd', days: 30 });
    expect(r.ok).toBe(true);
    if (r.ok) for (const tile of r.tiles) expect(tile.value).not.toMatch(/[অ-হা-ৌ]/);
    const tiny = internetDataUsageCalculatorSpec.compute({ hours: 0.001, quality: 'low', days: 1 });
    expect(tiny.ok && tiny.headline).not.toBe('0 GB');
    const zero = internetDataUsageCalculatorSpec.compute({ hours: 0, quality: 'hd', days: 30 });
    expect(zero.ok && zero.headline).toBe('0 GB');
  });
});

describe('phase2c dated rates (Finance Act 2026)', () => {
  it('rebate AY2026-27: lowest of 3% income, 10% investment, ৳7,50,000', () => {
    const r = incomeTaxRebateCalculatorSpec.compute({ taxableIncome: 1000000, investment: 200000 });
    expect(r.ok && r.headline).toBe('৳20,000');
    const capped = incomeTaxRebateCalculatorSpec.compute({ taxableIncome: 100000000, investment: 10000000 });
    expect(capped.ok && capped.headline).toBe('৳750,000');
  });
  it('vehicle AIT bands from 1 July 2026', () => {
    expect(vehicleTaxCalculatorSpec.compute({ engineCC: '3000' })).toMatchObject({ ok: true, headline: '৳200,000' });
    expect(vehicleTaxCalculatorSpec.compute({ engineCC: '3500' })).toMatchObject({ ok: true, headline: '৳250,000' });
    expect(vehicleTaxCalculatorSpec.compute({ engineCC: '4500' })).toMatchObject({ ok: true, headline: '৳400,000' });
    expect(vehicleTaxCalculatorSpec.compute({ engineCC: '4501' })).toMatchObject({ ok: true, headline: '৳500,000' });
  });
});
