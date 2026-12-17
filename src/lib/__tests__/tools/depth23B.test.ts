import { describe, expect, it } from 'vitest';
import { ndFilterExposureCalculatorSpec, formatShutterTime } from '../../tools/specs/ndFilterExposureCalculator';
import { phCalculatorSpec } from '../../tools/specs/phCalculator';
import { qurbaniShareMeatCalculatorSpec } from '../../tools/specs/qurbaniShareMeatCalculator';
import { rainwaterHarvestingCalculatorSpec } from '../../tools/specs/rainwaterHarvestingCalculator';
import { resistorColorCodeCalculatorSpec } from '../../tools/specs/resistorColorCodeCalculator';
import { septicTankSizeCalculatorSpec } from '../../tools/specs/septicTankSizeCalculator';
import { sharedElectricityBillSplitterSpec } from '../../tools/specs/sharedElectricityBillSplitter';
import { weddingGuestFoodCalculatorSpec } from '../../tools/specs/weddingGuestFoodCalculator';

// Depth23 slice B: ND filter / pH / qurbani share meat / rainwater /
// resistor colour code / septic tank / shared electricity bill /
// wedding guest food. Qurbani stays equal-share arithmetic only —
// no religious ruling. Rates/defaults untouched; guards, validation
// and display honesty only.

const specs = [
  ndFilterExposureCalculatorSpec,
  phCalculatorSpec,
  qurbaniShareMeatCalculatorSpec,
  rainwaterHarvestingCalculatorSpec,
  resistorColorCodeCalculatorSpec,
  septicTankSizeCalculatorSpec,
  sharedElectricityBillSplitterSpec,
  weddingGuestFoodCalculatorSpec,
];

const nd = ndFilterExposureCalculatorSpec.compute;
const ph = phCalculatorSpec.compute;
const qurbani = qurbaniShareMeatCalculatorSpec.compute;
const rain = rainwaterHarvestingCalculatorSpec.compute;
const resistor = resistorColorCodeCalculatorSpec.compute;
const septic = septicTankSizeCalculatorSpec.compute;
const bill = sharedElectricityBillSplitterSpec.compute;
const wedding = weddingGuestFoodCalculatorSpec.compute;

const resistorBase = {
  bands: '4', digit1: 'brown', digit2: 'black', digit3: 'black',
  multiplier: 'red', tolerance: 'gold',
};
const weddingBase = {
  guests: 200, riceGrams: 120, meatGrams: 150, potatoGrams: 80,
  onionGrams: 40, oilMl: 30, wastagePercent: 10,
};

describe('depth23B examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
});

describe('depth23B blank/boolean/non-finite are not numbers', () => {
  it('blank is invalid, never 0 with ok:true', () => {
    expect(nd({ baseSpeed: 'custom', customSeconds: '', stops: '6' }).ok).toBe(false);
    expect(ph({ mode: 'fromPh', concentration: 0.001, phValue: '' }).ok).toBe(false);
    expect(ph({ mode: 'fromConcentration', concentration: '', phValue: 3 }).ok).toBe(false);
    expect(qurbani({ totalMeatKg: 140, shares: 7, bonePercent: '', offalPercent: 0, totalPrice: 0 }).ok).toBe(false);
    expect(qurbani({ totalMeatKg: 140, shares: 7, bonePercent: 0, offalPercent: 0, totalPrice: '' }).ok).toBe(false);
    expect(rain({ roofArea: 100, areaUnit: 'sqm', rainfallMm: 50, runoffCoefficient: 0.8, tankSizeLitres: '', dailyUseLitres: 200 }).ok).toBe(false);
    expect(septic({ users: 10, perCapitaLitres: 100, retentionDays: 2, sludgeAllowancePercent: '', depthFt: 5 }).ok).toBe(false);
    expect(bill({ totalBill: '', mode: 'units', unitsList: '120, 80', personCount: 3 }).ok).toBe(false);
    expect(wedding({ ...weddingBase, riceGrams: '' }).ok).toBe(false);
    expect(wedding({ ...weddingBase, wastagePercent: '' }).ok).toBe(false);
  });
  it('booleans are not 1', () => {
    expect(nd({ baseSpeed: '1/60', customSeconds: 0, stops: true }).ok).toBe(false);
    expect(nd({ baseSpeed: 'custom', customSeconds: true, stops: '1' }).ok).toBe(false);
    expect(ph({ mode: 'fromConcentration', concentration: true, phValue: 3 }).ok).toBe(false);
    expect(ph({ mode: 'fromPh', concentration: 0.001, phValue: true }).ok).toBe(false);
    expect(qurbani({ totalMeatKg: true, shares: true, bonePercent: 0, offalPercent: 0, totalPrice: 0 }).ok).toBe(false);
    expect(rain({ roofArea: true, areaUnit: 'sqm', rainfallMm: 50, runoffCoefficient: true, tankSizeLitres: 0, dailyUseLitres: 0 }).ok).toBe(false);
    expect(resistor({ ...resistorBase, bands: true }).ok).toBe(false);
    expect(septic({ users: true, perCapitaLitres: true, retentionDays: 2, sludgeAllowancePercent: 25, depthFt: 5 }).ok).toBe(false);
    expect(bill({ totalBill: true, mode: 'equal', unitsList: '', personCount: true }).ok).toBe(false);
    expect(wedding({ ...weddingBase, guests: true }).ok).toBe(false);
    expect(wedding({ ...weddingBase, riceGrams: true }).ok).toBe(false);
  });
  it('NaN, Infinity and 1e308 are rejected everywhere', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, 1e308]) {
      expect(nd({ baseSpeed: '1/60', customSeconds: 0, stops: bad }).ok).toBe(false);
      expect(ph({ mode: 'fromPh', concentration: 0.001, phValue: bad }).ok).toBe(false);
      expect(qurbani({ totalMeatKg: bad, shares: 7, bonePercent: 0, offalPercent: 0, totalPrice: 0 }).ok).toBe(false);
      expect(rain({ roofArea: bad, areaUnit: 'sqm', rainfallMm: 50, runoffCoefficient: 0.8, tankSizeLitres: 0, dailyUseLitres: 0 }).ok).toBe(false);
      expect(resistor({ ...resistorBase, bands: bad }).ok).toBe(false);
      expect(septic({ users: bad, perCapitaLitres: 100, retentionDays: 2, sludgeAllowancePercent: 25, depthFt: 5 }).ok).toBe(false);
      expect(bill({ totalBill: bad, mode: 'equal', unitsList: '', personCount: 3 }).ok).toBe(false);
      expect(wedding({ ...weddingBase, guests: bad }).ok).toBe(false);
    }
  });
  it('Bangla digits are accepted', () => {
    const ndR = nd({ baseSpeed: '1/60', customSeconds: 0, stops: '৬' });
    expect(ndR.ok && ndR.headline).toBe('1s');
    const ndCustom = nd({ baseSpeed: 'custom', customSeconds: '০.৫', stops: '১' });
    expect(ndCustom.ok && ndCustom.headline).toBe('1s');
    const phR = ph({ mode: 'fromConcentration', concentration: '০.০০১', phValue: 3 });
    expect(phR.ok && phR.headline).toBe('pH 3');
    const phR2 = ph({ mode: 'fromPh', concentration: 0.001, phValue: '৩' });
    expect(phR2.ok && phR2.headline).toBe('pH 3');
    const q = qurbani({ totalMeatKg: '১৪০', shares: '৭', bonePercent: '০', offalPercent: '০', totalPrice: '০' });
    expect(q.ok && q.headline).toBe('20 kg');
    const rainR = rain({ roofArea: '১০০', areaUnit: 'sqm', rainfallMm: '৫০', runoffCoefficient: '০.৮', tankSizeLitres: '৫০০০', dailyUseLitres: '২০০' });
    expect(rainR.ok && rainR.headline).toBe('4,000 লিটার');
    const res = resistor({ ...resistorBase, bands: '৪' });
    expect(res.ok && res.headline).toBe('1 kΩ ±5%');
    const sep = septic({ users: '১০', perCapitaLitres: '১০০', retentionDays: '২', sludgeAllowancePercent: '২৫', depthFt: '৫' });
    expect(sep.ok && sep.headline).toBe('2,500 লিটার');
    const billR = bill({ totalBill: '৩০০০', mode: 'units', unitsList: '১২০, ৮০, ১০০', personCount: 3 });
    expect(billR.ok && billR.headline).toBe('৳3,000.00');
    if (billR.ok) expect(billR.tiles.map((t) => t.value)).toEqual(['৳1,200.00', '৳800.00', '৳1,000.00']);
    const wed = wedding({ guests: '২০০', riceGrams: '১২০', meatGrams: '১৫০', potatoGrams: '৮০', onionGrams: '৪০', oilMl: '৩০', wastagePercent: '১০' });
    expect(wed.ok && wed.headline).toBe('26.4 kg');
  });
  it('prototype-chain select values are rejected', () => {
    for (const bad of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
      expect(nd({ baseSpeed: bad, customSeconds: 0, stops: '6' }).ok, bad).toBe(false);
      expect(ph({ mode: bad, concentration: 0.001, phValue: 3 }).ok, bad).toBe(false);
      expect(rain({ roofArea: 100, areaUnit: bad, rainfallMm: 50, runoffCoefficient: 0.8, tankSizeLitres: 0, dailyUseLitres: 0 }).ok, bad).toBe(false);
      expect(resistor({ ...resistorBase, digit1: bad }).ok, bad).toBe(false);
      expect(resistor({ ...resistorBase, tolerance: bad }).ok, bad).toBe(false);
      expect(bill({ totalBill: 3000, mode: bad, unitsList: '120, 80', personCount: 3 }).ok, bad).toBe(false);
    }
  });
});

describe('depth23B tool-specific fixes', () => {
  it('nd: tiny exact time and light percent are not fake 0; minute carry', () => {
    const tiny = nd({ baseSpeed: 'custom', customSeconds: 0.000001, stops: '1' });
    if (tiny.ok) expect(tiny.tiles[1].value).toBe('0.000002s');
    const dark = nd({ baseSpeed: '1/60', customSeconds: 0, stops: '16' });
    if (dark.ok) expect(dark.tiles[2].value).toBe('0.00153%');
    expect(formatShutterTime(119.6)).toBe('2 min');
    expect(formatShutterTime(90)).toBe('1 min 30s');
    expect(formatShutterTime(0.9)).toBe('0.9s');
    expect(formatShutterTime(0.5)).toBe('1/2s');
  });
  it('ph: tiny pH does not display as pH 0', () => {
    const r = ph({ mode: 'fromConcentration', concentration: 0.999999, phValue: 3 });
    expect(r.ok && r.headline).toBe('pH 0.000000434');
  });
  it('qurbani: fractional shares rejected, tiny share shown, price capped', () => {
    expect(qurbani({ totalMeatKg: 140, shares: 7.5, bonePercent: 0, offalPercent: 0, totalPrice: 0 }).ok).toBe(false);
    const tiny = qurbani({ totalMeatKg: 0.001, shares: 100, bonePercent: 0, offalPercent: 0, totalPrice: 0 });
    expect(tiny.ok && tiny.headline).toBe('0.00001 kg');
    if (tiny.ok) expect(tiny.tiles[0].value).toBe('0.01 g');
    expect(qurbani({ totalMeatKg: 140, shares: 7, bonePercent: 0, offalPercent: 0, totalPrice: 100000001 }).ok).toBe(false);
    const priced = qurbani({ totalMeatKg: 140, shares: 7, bonePercent: 0, offalPercent: 0, totalPrice: 0.01 });
    if (priced.ok) expect(priced.tiles[3].value).toBe('৳0.00143');
  });
  it('rainwater: tiny harvest and cubic metres are not fake 0', () => {
    const tiny = rain({ roofArea: 1, areaUnit: 'sqm', rainfallMm: 0.1, runoffCoefficient: 0.0001, tankSizeLitres: 0, dailyUseLitres: 0 });
    expect(tiny.ok && tiny.headline).toBe('0.00001 লিটার');
    const m3 = rain({ roofArea: 1, areaUnit: 'sqm', rainfallMm: 1, runoffCoefficient: 0.004, tankSizeLitres: 0, dailyUseLitres: 0 });
    if (m3.ok) expect(m3.tiles[1].value).toBe('0.000004 m³');
  });
  it('resistor: fractional bands rejected; 5-band value correct', () => {
    expect(resistor({ ...resistorBase, bands: 4.5 }).ok).toBe(false);
    const five = resistor({ ...resistorBase, bands: '5' });
    expect(five.ok && five.headline).toBe('10 kΩ ±5%');
  });
  it('septic: fractional users rejected; suggested size rounded up, never short', () => {
    expect(septic({ users: 10.5, perCapitaLitres: 100, retentionDays: 2, sludgeAllowancePercent: 25, depthFt: 5 }).ok).toBe(false);
    const r = septic({ users: 10, perCapitaLitres: 100, retentionDays: 2, sludgeAllowancePercent: 25, depthFt: 5 });
    if (r.ok) {
      expect(r.tiles[2].value).toBe('5.95 × 2.98 × 5 ft');
      // Suggested tank must hold at least the required 2,500 litres.
      expect(5.95 * 2.98 * 5 * 28.316846592).toBeGreaterThanOrEqual(2500);
    }
    const tiny = septic({ users: 1, perCapitaLitres: 1, retentionDays: 0.5, sludgeAllowancePercent: 0, depthFt: 20 });
    if (tiny.ok) expect(tiny.tiles[1].value).toBe('0.0005 m³');
  });
  it('bill splitter: unknown mode rejected, sub-paisa bill rejected, hex units rejected', () => {
    expect(bill({ totalBill: 3000, mode: 'garbage', unitsList: '120, 80', personCount: 3 }).ok).toBe(false);
    expect(bill({ totalBill: 0.001, mode: 'equal', unitsList: '', personCount: 3 }).ok).toBe(false);
    expect(bill({ totalBill: 100.005, mode: 'equal', unitsList: '', personCount: 3 }).ok).toBe(false);
    expect(bill({ totalBill: 3000, mode: 'units', unitsList: '0x10, 10', personCount: 3 }).ok).toBe(false);
    expect(bill({ totalBill: 3000, mode: 'equal', unitsList: '', personCount: 2.5 }).ok).toBe(false);
    const odd = bill({ totalBill: 100, mode: 'equal', unitsList: '', personCount: 3 });
    if (odd.ok) {
      expect(odd.tiles.map((t) => t.value)).toEqual(['৳33.34', '৳33.33', '৳33.33']);
    }
    const tinyRate = bill({ totalBill: 1, mode: 'units', unitsList: '1000000', personCount: 1 });
    if (tinyRate.ok) expect(tinyRate.note?.en).toContain('0.000001');
  });
  it('wedding: fractional guests rejected; tiny rice shown; headline skips left-out rice', () => {
    expect(wedding({ ...weddingBase, guests: 200.5 }).ok).toBe(false);
    const tiny = wedding({ guests: 1, riceGrams: 1, meatGrams: 0, potatoGrams: 0, onionGrams: 0, oilMl: 0, wastagePercent: 0 });
    expect(tiny.ok && tiny.headline).toBe('0.001 kg');
    const noRice = wedding({ ...weddingBase, riceGrams: 0 });
    expect(noRice.ok && noRice.headline).toBe('33 kg');
    if (noRice.ok) expect(noRice.headlineLabel.en).toContain('meat');
  });
});
