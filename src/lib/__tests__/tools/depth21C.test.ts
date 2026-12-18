import { describe, expect, it } from 'vitest';
import { salaryNetPayCalculatorSpec } from '../../tools/specs/salaryNetPayCalculator';
import { sanchayapatraCalculatorSpec } from '../../tools/specs/sanchayapatraCalculator';
import { savingsRateCalculatorSpec } from '../../tools/specs/savingsRateCalculator';
import { sentenceCounterSpec } from '../../tools/specs/sentenceCounter';
import { sleepDebtCalculatorSpec } from '../../tools/specs/sleepDebtCalculator';
import { smokingCostCalculatorSpec } from '../../tools/specs/smokingCostCalculator';
import { solarPanelCalculatorSpec } from '../../tools/specs/solarPanelCalculator';
import { steelWeightCalculatorSpec } from '../../tools/specs/steelWeightCalculator';

// Depth21 slice C: salary-net-pay / sanchayapatra / savings-rate /
// sentence-counter / sleep-debt / smoking-cost / solar-panel /
// steel-weight. Sanchayapatra rates are dated (Jul–Dec 2026) and
// untouched — guards, validation and display honesty only.

const specs = [
  salaryNetPayCalculatorSpec,
  sanchayapatraCalculatorSpec,
  savingsRateCalculatorSpec,
  sentenceCounterSpec,
  sleepDebtCalculatorSpec,
  smokingCostCalculatorSpec,
  solarPanelCalculatorSpec,
  steelWeightCalculatorSpec,
];

describe('depth21C examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
});

describe('depth21C blank/boolean/non-finite are not numbers', () => {
  it('blank is invalid, never 0 with ok:true', () => {
    expect(salaryNetPayCalculatorSpec.compute({ monthlyGross: '' }).ok).toBe(false);
    expect(sanchayapatraCalculatorSpec.compute({ scheme: 'five-year', amount: '' }).ok).toBe(false);
    expect(savingsRateCalculatorSpec.compute({ monthlyIncome: 60000, monthlyExpenses: '' }).ok).toBe(false);
    expect(sleepDebtCalculatorSpec.compute({ hours: '', nights: 7, target: '8' }).ok).toBe(false);
    expect(smokingCostCalculatorSpec.compute({ perDay: '', price: 12, years: 5, sex: 'male' }).ok).toBe(false);
    expect(solarPanelCalculatorSpec.compute({ dailyKwh: '', sunHours: 4.5, panelWatts: 400 }).ok).toBe(false);
    expect(steelWeightCalculatorSpec.compute({ diameterMm: '12', lengthM: '', quantity: 1 }).ok).toBe(false);
    expect(sentenceCounterSpec.compute({ text: '' }).ok).toBe(false);
    expect(sentenceCounterSpec.compute({ text: 123 }).ok).toBe(false);
  });
  it('booleans are not 1', () => {
    expect(salaryNetPayCalculatorSpec.compute({ monthlyGross: true }).ok).toBe(false);
    expect(sanchayapatraCalculatorSpec.compute({ scheme: 'five-year', amount: true }).ok).toBe(false);
    expect(savingsRateCalculatorSpec.compute({ monthlyIncome: true, monthlyExpenses: 0 }).ok).toBe(false);
    expect(sleepDebtCalculatorSpec.compute({ hours: true, nights: 7, target: '8' }).ok).toBe(false);
    expect(smokingCostCalculatorSpec.compute({ perDay: true, price: true, years: true, sex: 'male' }).ok).toBe(false);
    expect(solarPanelCalculatorSpec.compute({ dailyKwh: true, sunHours: true, panelWatts: true }).ok).toBe(false);
    expect(steelWeightCalculatorSpec.compute({ diameterMm: '12', lengthM: true, quantity: true }).ok).toBe(false);
  });
  it('NaN, Infinity and 1e308 are rejected or guarded everywhere', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, 1e308]) {
      expect(salaryNetPayCalculatorSpec.compute({ monthlyGross: bad }).ok).toBe(false);
      expect(sanchayapatraCalculatorSpec.compute({ scheme: 'five-year', amount: bad }).ok).toBe(false);
      expect(savingsRateCalculatorSpec.compute({ monthlyIncome: bad, monthlyExpenses: 0 }).ok).toBe(false);
      expect(sleepDebtCalculatorSpec.compute({ hours: bad, nights: 7, target: '8' }).ok).toBe(false);
      expect(smokingCostCalculatorSpec.compute({ perDay: bad, price: 12, years: 5, sex: 'male' }).ok).toBe(false);
      expect(steelWeightCalculatorSpec.compute({ diameterMm: '12', lengthM: bad, quantity: 1 }).ok).toBe(false);
    }
    expect(solarPanelCalculatorSpec.compute({ dailyKwh: Number.NaN, sunHours: 4.5, panelWatts: 400 }).ok).toBe(false);
    expect(solarPanelCalculatorSpec.compute({ dailyKwh: Number.POSITIVE_INFINITY, sunHours: 4.5, panelWatts: 400 }).ok).toBe(false);
  });
  it('Bangla digits are accepted', () => {
    const salary = salaryNetPayCalculatorSpec.compute({ monthlyGross: '৫০০০০' });
    expect(salary.ok && salary.headline).toBe('৳48,125');
    const sanch = sanchayapatraCalculatorSpec.compute({ scheme: 'five-year', amount: '১০০০০০' });
    expect(sanch.ok && sanch.headline).toBe('৳53,235');
    const savings = savingsRateCalculatorSpec.compute({ monthlyIncome: '৬০০০০', monthlyExpenses: '৪৫০০০' });
    expect(savings.ok && savings.headline).toBe('25%');
    const sleep = sleepDebtCalculatorSpec.compute({ hours: '৬', nights: '৭', target: '৮' });
    expect(sleep.ok && sleep.headline).toBe('14 ঘণ্টা');
    const smoking = smokingCostCalculatorSpec.compute({ perDay: '১০', price: '১২', years: '৫', sex: 'male' });
    expect(smoking.ok && smoking.headline).toBe('৳219,000');
    const solar = solarPanelCalculatorSpec.compute({ dailyKwh: '১০', sunHours: '৪.৫', panelWatts: '৪০০' });
    expect(solar.ok && solar.headline).toBe('6টি প্যানেল');
    const steel = steelWeightCalculatorSpec.compute({ diameterMm: '১২', lengthM: '১২', quantity: '১' });
    expect(steel.ok && steel.headline).toBe('10.65 kg');
  });
});

describe('depth21C per-tool fixes', () => {
  it('salary: tiny pay is not a fake ৳0, zero stays ৳0', () => {
    const tiny = salaryNetPayCalculatorSpec.compute({ monthlyGross: 0.001 });
    expect(tiny.ok && tiny.headline).toBe('৳0.001');
    const zero = salaryNetPayCalculatorSpec.compute({ monthlyGross: 0 });
    expect(zero.ok && zero.headline).toBe('৳0');
    expect(salaryNetPayCalculatorSpec.compute({ monthlyGross: -1 }).ok).toBe(false);
  });

  it('sanchayapatra: prototype-chain schemes are rejected, not a crash', () => {
    for (const scheme of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
      expect(sanchayapatraCalculatorSpec.compute({ scheme, amount: 100000 }).ok, scheme).toBe(false);
    }
    expect(sanchayapatraCalculatorSpec.compute({ scheme: 'five-year', amount: 10000.5 }).ok).toBe(false);
    const five = sanchayapatraCalculatorSpec.compute({ scheme: 'five-year', amount: 100000 });
    expect(five.ok && five.tiles?.[3].value).toContain('Once at maturity');
    const pensioner = sanchayapatraCalculatorSpec.compute({ scheme: 'pensioner', amount: 500000 });
    expect(pensioner.ok && pensioner.tiles?.[1].value).toBe('৳0');
  });

  it('savings: exact 20% is on target and tiny rates are not fake 0%', () => {
    const exact = savingsRateCalculatorSpec.compute({ monthlyIncome: 3, monthlyExpenses: 2.4 });
    expect(exact.ok && exact.headline).toBe('20%');
    expect(exact.ok && exact.tiles?.[2].value).toContain('On target');
    const tiny = savingsRateCalculatorSpec.compute({ monthlyIncome: 100000000, monthlyExpenses: 99999999.99 });
    expect(tiny.ok && tiny.headline).toBe('0.00000001%');
    const over = savingsRateCalculatorSpec.compute({ monthlyIncome: 100, monthlyExpenses: 150 });
    expect(over.ok && over.headline).toBe('-50%');
    expect(over.ok && over.tiles?.[2].value).toContain('Overspending');
  });

  it('sentence: dari, abbreviations, trailing fragment and word tokens', () => {
    const dari = sentenceCounterSpec.compute({ text: 'আমি যাই। তুমি আসো।' });
    expect(dari.ok && dari.headline).toBe('2');
    const eg = sentenceCounterSpec.compute({ text: 'Use e.g. this one. Done.' });
    expect(eg.ok && eg.headline).toBe('2');
    const ie = sentenceCounterSpec.compute({ text: 'It is, i.e. that is, fine. Done.' });
    expect(ie.ok && ie.headline).toBe('2');
    const etcEnd = sentenceCounterSpec.compute({ text: 'He bought apples, etc. Then left.' });
    expect(etcEnd.ok && etcEnd.headline).toBe('2');
    const version = sentenceCounterSpec.compute({ text: 'Version 1.2.3 is out. Done.' });
    expect(version.ok && version.headline).toBe('2');
    const initials = sentenceCounterSpec.compute({ text: 'A. Rahman went home. He slept.' });
    expect(initials.ok && initials.headline).toBe('2');
    const trailing = sentenceCounterSpec.compute({ text: 'Hello world. This is unfinished' });
    expect(trailing.ok && trailing.headline).toBe('2');
    expect(trailing.ok && trailing.tiles?.[1].value).toBe('2.5');
    const noPunct = sentenceCounterSpec.compute({ text: 'No punctuation at all' });
    expect(noPunct.ok && noPunct.headline).toBe('1');
    const punctWords = sentenceCounterSpec.compute({ text: 'Hello . World .' });
    expect(punctWords.ok && punctWords.tiles?.[0].value).toBe('2');
    const emoji = sentenceCounterSpec.compute({ text: 'Hi 😀. Bye.' });
    expect(emoji.ok && emoji.tiles?.[2].value).toBe('10');
  });

  it('sleep: tiny debt is not fake 0 and surplus amount is stated', () => {
    const tiny = sleepDebtCalculatorSpec.compute({ hours: 7.999, nights: 1, target: '8' });
    expect(tiny.ok && tiny.headline).toBe('0.001 ঘণ্টা');
    const surplus = sleepDebtCalculatorSpec.compute({ hours: 10, nights: 7, target: '8' });
    expect(surplus.ok && surplus.headline).toBe('0 ঘণ্টা');
    expect(surplus.ok && surplus.note?.en).toContain('14 hours more');
    expect(surplus.ok && surplus.copyText).toContain('surplus 14 hours');
    expect(sleepDebtCalculatorSpec.compute({ hours: 6, nights: 7.5, target: '8' }).ok).toBe(false);
    expect(sleepDebtCalculatorSpec.compute({ hours: 6, nights: 7, target: '10' }).ok).toBe(false);
  });

  it('smoking: tiny days lost are not fake 0 and overflow is guarded', () => {
    const tiny = smokingCostCalculatorSpec.compute({ perDay: 1, price: 12, years: 0.001, sex: 'male' });
    expect(tiny.ok && tiny.tiles?.[1].value).not.toBe('0 দিন');
    expect(tiny.ok && tiny.tiles?.[1].value).toContain('0.004');
    // ৳0 price: money stays finite while days lost overflow.
    expect(smokingCostCalculatorSpec.compute({ perDay: 1e305, price: 0, years: 1, sex: 'male' }).ok).toBe(false);
  });

  it('solar: an exact fit does not demand an extra panel', () => {
    const exact = solarPanelCalculatorSpec.compute({ dailyKwh: 2.7, sunHours: 4.5, panelWatts: 300 });
    expect(exact.ok && exact.headline).toBe('2টি প্যানেল');
    const exactOne = solarPanelCalculatorSpec.compute({ dailyKwh: 2.1, sunHours: 6, panelWatts: 350 });
    expect(exactOne.ok && exactOne.headline).toBe('1টি প্যানেল');
    const tiny = solarPanelCalculatorSpec.compute({ dailyKwh: 0.001, sunHours: 24, panelWatts: 400 });
    expect(tiny.ok && tiny.tiles?.[0].value).not.toBe('0 kW');
    // Phase2 fix5: absurd loads/panels beyond the declared bounds
    // are rejected instead of returning a panel count.
    expect(solarPanelCalculatorSpec.compute({ dailyKwh: 1e308, sunHours: 24, panelWatts: 1e308 }).ok).toBe(false);
    expect(solarPanelCalculatorSpec.compute({ dailyKwh: 100001, sunHours: 4.5, panelWatts: 400 }).ok).toBe(false);
    expect(solarPanelCalculatorSpec.compute({ dailyKwh: 10, sunHours: 4.5, panelWatts: 2001 }).ok).toBe(false);
    expect(solarPanelCalculatorSpec.compute({ dailyKwh: 10, sunHours: 25, panelWatts: 400 }).ok).toBe(false);
  });

  it('steel: fractional quantity and unlisted diameter are rejected', () => {
    expect(steelWeightCalculatorSpec.compute({ diameterMm: '12', lengthM: 12, quantity: 1.5 }).ok).toBe(false);
    expect(steelWeightCalculatorSpec.compute({ diameterMm: '14', lengthM: 12, quantity: 1 }).ok).toBe(false);
    expect(steelWeightCalculatorSpec.compute({ diameterMm: 'constructor', lengthM: 12, quantity: 1 }).ok).toBe(false);
  });
});
