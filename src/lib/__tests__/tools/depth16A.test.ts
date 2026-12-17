import { describe, expect, it } from 'vitest';
import { effectiveAnnualRateCalculatorSpec } from '../../tools/specs/effectiveAnnualRateCalculator';
import { goldLoanCalculatorSpec } from '../../tools/specs/goldLoanCalculator';
import { houseRentAllowanceCalculatorSpec } from '../../tools/specs/houseRentAllowanceCalculator';
import { leaveEncashmentCalculatorSpec } from '../../tools/specs/leaveEncashmentCalculator';
import { mobileRechargeCalculatorSpec } from '../../tools/specs/mobileRechargeCalculator';
import { rentIncreaseCalculatorSpec } from '../../tools/specs/rentIncreaseCalculator';
import { busFareCalculatorSpec } from '../../tools/specs/busFareCalculator';
import { gasCylinderCostCalculatorSpec } from '../../tools/specs/gasCylinderCostCalculator';

// Depth16 slice A: effective-rate / gold-loan / HRA / leave-encashment /
// mobile-recharge / rent-increase / bus-fare / gas-cylinder.

const specs = [
  effectiveAnnualRateCalculatorSpec,
  goldLoanCalculatorSpec,
  houseRentAllowanceCalculatorSpec,
  leaveEncashmentCalculatorSpec,
  mobileRechargeCalculatorSpec,
  rentIncreaseCalculatorSpec,
  busFareCalculatorSpec,
  gasCylinderCostCalculatorSpec,
];

describe('depth16A examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
  it('guide examples recompute', () => {
    // Leave guide: 45,000 basic, 20 days -> 30,000. Gas guide: 1,500 x 1.5.
    const leave = leaveEncashmentCalculatorSpec.compute({ basicPay: 45000, unusedDays: 20 });
    expect(leave.ok && leave.headline).toBe('৳30,000');
    const gas = gasCylinderCostCalculatorSpec.compute({ cylinderPrice: 1500, cylindersPerMonth: 1.5 });
    expect(gas.ok && gas.headline).toBe('৳2,250');
    if (gas.ok) expect(gas.tiles.map((t) => t.value)).toContain('৳75');
  });
});

describe('depth16A blank / Bangla-digit / boolean inputs (all 8)', () => {
  it('blank numeric field is an error, never silently 0', () => {
    // 0 is in-range for EAR nominal, mobile deduction and rent increase,
    // so blank-as-zero previously produced a false ok result there.
    expect(effectiveAnnualRateCalculatorSpec.compute({ nominalRate: '', compounding: '12' }).ok).toBe(false);
    expect(mobileRechargeCalculatorSpec.compute({ rechargeAmount: 100, deductionPercent: '' }).ok).toBe(false);
    expect(rentIncreaseCalculatorSpec.compute({ currentRent: 10000, increasePercent: '' }).ok).toBe(false);
    expect(goldLoanCalculatorSpec.compute({ goldWeightGrams: '', pricePerGram: 12000, ltvPercent: 70 }).ok).toBe(false);
    expect(houseRentAllowanceCalculatorSpec.compute({ basicPay: '', area: 'dhaka' }).ok).toBe(false);
    expect(leaveEncashmentCalculatorSpec.compute({ basicPay: 30000, unusedDays: '' }).ok).toBe(false);
    expect(busFareCalculatorSpec.compute({ routeType: 'dhaka-city', distanceKm: '' }).ok).toBe(false);
    expect(gasCylinderCostCalculatorSpec.compute({ cylinderPrice: 1200, cylindersPerMonth: '' }).ok).toBe(false);
  });
  it('Bangla digits compute the same as Latin digits', () => {
    const ear = effectiveAnnualRateCalculatorSpec.compute({ nominalRate: '১২', compounding: '১২' });
    expect(ear.ok && ear.headline).toBe('12.68%');
    const gold = goldLoanCalculatorSpec.compute({ goldWeightGrams: '১১.৬৬৪', pricePerGram: '১২০০০', ltvPercent: '৭০' });
    expect(gold.ok && gold.headline).toBe('৳97,977.6');
    const hra = houseRentAllowanceCalculatorSpec.compute({ basicPay: '৩০০০০', area: 'dhaka' });
    expect(hra.ok && hra.headline).toBe('৳16,500');
    const leave = leaveEncashmentCalculatorSpec.compute({ basicPay: '৩০০০০', unusedDays: '৩০' });
    expect(leave.ok && leave.headline).toBe('৳30,000');
    const mobile = mobileRechargeCalculatorSpec.compute({ rechargeAmount: '১০০', deductionPercent: '২৮' });
    expect(mobile.ok && mobile.headline).toBe('৳72');
    const rent = rentIncreaseCalculatorSpec.compute({ currentRent: '১০০০০', increasePercent: '১০' });
    expect(rent.ok && rent.headline).toBe('৳11,000');
    const bus = busFareCalculatorSpec.compute({ routeType: 'dhaka-city', distanceKm: '১০' });
    expect(bus.ok && bus.headline).toBe('৳27');
    const gas = gasCylinderCostCalculatorSpec.compute({ cylinderPrice: '১২০০', cylindersPerMonth: '১' });
    expect(gas.ok && gas.headline).toBe('৳1,200');
  });
  it('booleans are not numbers (true must not become 1)', () => {
    expect(effectiveAnnualRateCalculatorSpec.compute({ nominalRate: true, compounding: '12' }).ok).toBe(false);
    expect(rentIncreaseCalculatorSpec.compute({ currentRent: 10000, increasePercent: true }).ok).toBe(false);
    expect(gasCylinderCostCalculatorSpec.compute({ cylinderPrice: 1200, cylindersPerMonth: true }).ok).toBe(false);
  });
  it('NaN / Infinity / huge / negative stay errors', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, 1e308, -5]) {
      expect(effectiveAnnualRateCalculatorSpec.compute({ nominalRate: bad, compounding: '12' }).ok).toBe(false);
      expect(goldLoanCalculatorSpec.compute({ goldWeightGrams: bad, pricePerGram: 12000, ltvPercent: 70 }).ok).toBe(false);
      expect(busFareCalculatorSpec.compute({ routeType: 'dhaka-city', distanceKm: bad }).ok).toBe(false);
      expect(gasCylinderCostCalculatorSpec.compute({ cylinderPrice: bad, cylindersPerMonth: 1 }).ok).toBe(false);
    }
  });
});

describe('depth16A effective annual rate', () => {
  it('compounding tile is language-neutral (was always Bangla text)', () => {
    const r = effectiveAnnualRateCalculatorSpec.compute({ nominalRate: 12, compounding: '12' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.tiles[1].value).toBe('12');
      for (const tile of r.tiles) expect(tile.value).not.toMatch(/[অ-হা-ৌ]/);
    }
  });
  it('tiny non-zero rate does not headline as 0%', () => {
    const r = effectiveAnnualRateCalculatorSpec.compute({ nominalRate: 0.001, compounding: '12' });
    expect(r.ok && r.headline).not.toBe('0%');
  });
  it('zero nominal rate: effective equals nominal at any compounding', () => {
    const r = effectiveAnnualRateCalculatorSpec.compute({ nominalRate: 0, compounding: '365' });
    expect(r.ok && r.headline).toBe('0%');
    if (r.ok) expect(r.note?.en).toContain('zero');
  });
});

describe('depth16A mobile recharge / rent increase tiny values', () => {
  it('tiny deducted amount does not display as ৳0', () => {
    const r = mobileRechargeCalculatorSpec.compute({ rechargeAmount: 10, deductionPercent: 0.01 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.tiles[1].value).not.toBe('৳0');
  });
  it('tiny rent increase does not display as ৳0', () => {
    const r = rentIncreaseCalculatorSpec.compute({ currentRent: 100, increasePercent: 0.001 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.tiles[1].value).not.toBe('৳0');
  });
});

describe('depth16A leave encashment', () => {
  it('fractional leave days are rejected', () => {
    expect(leaveEncashmentCalculatorSpec.compute({ basicPay: 30000, unusedDays: 2.5 }).ok).toBe(false);
  });
  it('copy text does not claim rounded per-day pay multiplies exactly', () => {
    const r = leaveEncashmentCalculatorSpec.compute({ basicPay: 1000, unusedDays: 365 });
    expect(r.ok && r.headline).toBe('৳12,166.67');
    if (r.ok) expect(r.copyText).toContain('÷ 30');
  });
});

describe('depth16A bus fare', () => {
  it('float ceil: 20 km city bus is ৳54, not ৳55', () => {
    // 2.70 x 20 = 54.00000000000005 in floats; ceil must not add a taka.
    const r = busFareCalculatorSpec.compute({ routeType: 'dhaka-city', distanceKm: 20 });
    expect(r.ok && r.headline).toBe('৳54');
    const inter = busFareCalculatorSpec.compute({ routeType: 'inter-district', distanceKm: 25 });
    expect(inter.ok && inter.headline).toBe('৳60');
  });
  it('DTCA bus and minibus keep their different minimum fares', () => {
    // 2 km x 2.60 = 5.20, below both minima: bus ৳10, minibus ৳8.
    const bus = busFareCalculatorSpec.compute({ routeType: 'dtca-bus', distanceKm: 2 });
    expect(bus.ok && bus.headline).toBe('৳10');
    const mini = busFareCalculatorSpec.compute({ routeType: 'dtca-minibus', distanceKm: 2 });
    expect(mini.ok && mini.headline).toBe('৳8');
    // Above the minimum both use the same per-km rate.
    const bus10 = busFareCalculatorSpec.compute({ routeType: 'dtca-bus', distanceKm: 10 });
    const mini10 = busFareCalculatorSpec.compute({ routeType: 'dtca-minibus', distanceKm: 10 });
    expect(bus10.ok && bus10.headline).toBe('৳26');
    expect(mini10.ok && mini10.headline).toBe('৳26');
  });
  it('guide minimum-fare example recomputes (2 km city = ৳10)', () => {
    const r = busFareCalculatorSpec.compute({ routeType: 'dhaka-city', distanceKm: 2 });
    expect(r.ok && r.headline).toBe('৳10');
    if (r.ok) expect(r.copyText).toContain('minimum fare');
  });
});
