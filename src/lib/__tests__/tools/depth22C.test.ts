import { describe, expect, it } from 'vitest';
import { vo2MaxEstimatorSpec } from '../../tools/specs/vo2MaxEstimator';
import { vocabularyGoalCalculatorSpec } from '../../tools/specs/vocabularyGoalCalculator';
import { waistToHeightRatioCalculatorSpec } from '../../tools/specs/waistToHeightRatioCalculator';
import { windChillCalculatorSpec } from '../../tools/specs/windChillCalculator';
import { sipCalculatorSpec } from '../../tools/specs/sipCalculator';

// Depth22 slice C: vo2-max / vocabulary-goal / waist-to-height /
// wind-chill / sip. Guards (blank/boolean/Bangla digits), whole-number
// fields, tiny-result formatting, boundary-safe health bands and
// cancellation-stable SIP algebra.

const specs = [
  vo2MaxEstimatorSpec,
  vocabularyGoalCalculatorSpec,
  waistToHeightRatioCalculatorSpec,
  windChillCalculatorSpec,
  sipCalculatorSpec,
];

describe('depth22C examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
});

describe('depth22C blank/boolean/non-finite are not numbers', () => {
  it('blank is invalid, never 0 with ok:true', () => {
    // Wind chill blank temperature and SIP blank rate used to compute
    // as a real 0 °C / 0% result.
    expect(vo2MaxEstimatorSpec.compute({ age: '', restingHr: 60 }).ok).toBe(false);
    expect(vocabularyGoalCalculatorSpec.compute({ words: '', days: 30 }).ok).toBe(false);
    expect(vocabularyGoalCalculatorSpec.compute({ words: 300, days: '' }).ok).toBe(false);
    expect(waistToHeightRatioCalculatorSpec.compute({ waistCm: '', heightCm: 170 }).ok).toBe(false);
    expect(windChillCalculatorSpec.compute({ tempC: '', windKmh: 20 }).ok).toBe(false);
    expect(windChillCalculatorSpec.compute({ tempC: 0, windKmh: '' }).ok).toBe(false);
    expect(sipCalculatorSpec.compute({ monthly: 5000, rate: '', years: 10 }).ok).toBe(false);
    expect(sipCalculatorSpec.compute({ monthly: '', rate: 12, years: 10 }).ok).toBe(false);
  });
  it('booleans are not 1 (or 0)', () => {
    // Vocabulary true/true used to return a fake "1 word/day".
    expect(vo2MaxEstimatorSpec.compute({ age: true, restingHr: 60 }).ok).toBe(false);
    expect(vocabularyGoalCalculatorSpec.compute({ words: true, days: true }).ok).toBe(false);
    expect(waistToHeightRatioCalculatorSpec.compute({ waistCm: true, heightCm: 170 }).ok).toBe(false);
    expect(windChillCalculatorSpec.compute({ tempC: false, windKmh: 20 }).ok).toBe(false);
    expect(windChillCalculatorSpec.compute({ tempC: true, windKmh: 20 }).ok).toBe(false);
    expect(sipCalculatorSpec.compute({ monthly: true, rate: true, years: true }).ok).toBe(false);
  });
  it('NaN, Infinity, arrays, objects and prototype strings are rejected', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, 'constructor', '__proto__', [25], { valueOf: () => 25 }] as unknown as (string | number | boolean)[]) {
      expect(vo2MaxEstimatorSpec.compute({ age: bad, restingHr: 60 }).ok).toBe(false);
      expect(vocabularyGoalCalculatorSpec.compute({ words: bad, days: 30 }).ok).toBe(false);
      expect(waistToHeightRatioCalculatorSpec.compute({ waistCm: bad, heightCm: 170 }).ok).toBe(false);
      expect(windChillCalculatorSpec.compute({ tempC: bad, windKmh: 20 }).ok).toBe(false);
      expect(sipCalculatorSpec.compute({ monthly: bad, rate: 12, years: 10 }).ok).toBe(false);
    }
    expect(sipCalculatorSpec.compute({ monthly: 1e308, rate: 0, years: 1 }).ok).toBe(false);
    expect(vocabularyGoalCalculatorSpec.compute({ words: 1e308, days: 1 }).ok).toBe(false);
  });
  it('Bangla digits give the example result', () => {
    const vo2 = vo2MaxEstimatorSpec.compute({ age: '২৫', restingHr: '৬০' });
    expect(vo2.ok && vo2.headline).toBe('48.58');
    const vocab = vocabularyGoalCalculatorSpec.compute({ words: '৩০০', days: '৩০' });
    expect(vocab.ok && vocab.headline).toBe('10 শব্দ/দিন');
    const waist = waistToHeightRatioCalculatorSpec.compute({ waistCm: '৮০', heightCm: '১৭০' });
    expect(waist.ok && waist.headline).toBe('0.47');
    const wind = windChillCalculatorSpec.compute({ tempC: '০', windKmh: '২০' });
    expect(wind.ok && wind.headline).toBe('-5.22°C');
    const sip = sipCalculatorSpec.compute({ monthly: '৫০০০', rate: '১২', years: '১০' });
    expect(sip.ok && sip.headline).toBe('৳1,161,695.38');
  });
});

describe('depth22C per-tool fixes', () => {
  it('vo2: adults only, whole inputs, implausible values re-measured not labelled', () => {
    expect(vo2MaxEstimatorSpec.compute({ age: 17, restingHr: 60 }).ok).toBe(false);
    expect(vo2MaxEstimatorSpec.compute({ age: 25.5, restingHr: 60 }).ok).toBe(false);
    expect(vo2MaxEstimatorSpec.compute({ age: 25, restingHr: 60.5 }).ok).toBe(false);
    // Age 18 / resting 30 implies VO2 max ~99.7, beyond recorded
    // human values — must not read "Excellent".
    expect(vo2MaxEstimatorSpec.compute({ age: 18, restingHr: 30 }).ok).toBe(false);
    const r = vo2MaxEstimatorSpec.compute({ age: 25, restingHr: 60 });
    expect(r.ok && r.tiles?.[2].value).toContain('Good');
    expect(r.ok && r.note?.en).toContain('not medical advice');
  });

  it('vocabulary: whole counts, caps, tiny per-day is not fake 0', () => {
    expect(vocabularyGoalCalculatorSpec.compute({ words: 300.5, days: 30 }).ok).toBe(false);
    expect(vocabularyGoalCalculatorSpec.compute({ words: 300, days: 1.5 }).ok).toBe(false);
    expect(vocabularyGoalCalculatorSpec.compute({ words: 10000001, days: 30 }).ok).toBe(false);
    expect(vocabularyGoalCalculatorSpec.compute({ words: 300, days: 36501 }).ok).toBe(false);
    const tiny = vocabularyGoalCalculatorSpec.compute({ words: 1, days: 36500 });
    expect(tiny.ok && tiny.headline).not.toBe('0 শব্দ/দিন');
    expect(tiny.ok && tiny.note?.en).toContain('1 word every 36,500 days');
    const frac = vocabularyGoalCalculatorSpec.compute({ words: 305, days: 30 });
    expect(frac.ok && frac.note?.en).toContain('learning 11 a day');
  });

  it('waist: below 0.4 is not "healthy" and boundary display cannot contradict the band', () => {
    const low = waistToHeightRatioCalculatorSpec.compute({ waistCm: 60, heightCm: 170 });
    expect(low.ok && low.headline).toBe('0.35');
    expect(low.ok && low.tiles?.[3].value).toContain('Below the healthy range');
    // 0.4994 rounds to 0.5 at 2dp but is still Healthy — show 4dp.
    const near = waistToHeightRatioCalculatorSpec.compute({ waistCm: 84.9, heightCm: 170 });
    expect(near.ok && near.headline).toBe('0.4994');
    expect(near.ok && near.tiles?.[3].value).toContain('Healthy');
    expect(near.ok && near.tiles?.[3].value).not.toContain('Below');
    // 0.5951 rounds to 0.6 at 2dp but is Increased, not High.
    const nearHigh = waistToHeightRatioCalculatorSpec.compute({ waistCm: 101.16, heightCm: 170 });
    expect(nearHigh.ok && nearHigh.headline).toBe('0.5951');
    expect(nearHigh.ok && nearHigh.tiles?.[3].value).toContain('Increased risk');
    const at04 = waistToHeightRatioCalculatorSpec.compute({ waistCm: 68, heightCm: 170 });
    expect(at04.ok && at04.tiles?.[3].value).toContain('Healthy');
    const at05 = waistToHeightRatioCalculatorSpec.compute({ waistCm: 85, heightCm: 170 });
    expect(at05.ok && at05.headline).toBe('0.5');
    expect(at05.ok && at05.tiles?.[3].value).toContain('Increased risk');
    const at06 = waistToHeightRatioCalculatorSpec.compute({ waistCm: 102, heightCm: 170 });
    expect(at06.ok && at06.tiles?.[3].value).toContain('High risk');
  });

  it('wind chill: stated rated range 10 °C / 4.8 km/h is accepted exactly', () => {
    expect(windChillCalculatorSpec.compute({ tempC: 10, windKmh: 4.8 }).ok).toBe(true);
    expect(windChillCalculatorSpec.compute({ tempC: 10.1, windKmh: 20 }).ok).toBe(false);
    expect(windChillCalculatorSpec.compute({ tempC: 0, windKmh: 4.79 }).ok).toBe(false);
    expect(windChillCalculatorSpec.compute({ tempC: -51, windKmh: 20 }).ok).toBe(false);
    expect(windChillCalculatorSpec.compute({ tempC: 0, windKmh: 301 }).ok).toBe(false);
    const r = windChillCalculatorSpec.compute({ tempC: 10, windKmh: 4.8 });
    expect(r.ok && r.headline).not.toBe('-0°C');
  });

  it('sip: whole taka/years, zero rate, tiny rate invents no returns', () => {
    expect(sipCalculatorSpec.compute({ monthly: 5000.5, rate: 12, years: 10 }).ok).toBe(false);
    expect(sipCalculatorSpec.compute({ monthly: 5000, rate: 12, years: 1.5 }).ok).toBe(false);
    expect(sipCalculatorSpec.compute({ monthly: 1000000001, rate: 12, years: 10 }).ok).toBe(false);
    const zero = sipCalculatorSpec.compute({ monthly: 5000, rate: 0, years: 10 });
    expect(zero.ok && zero.headline).toBe('৳600,000');
    expect(zero.ok && zero.tiles?.[1].value).toBe('৳0');
    // Old (1+i)^n - 1 algebra invented ~৳39,488 here by cancellation.
    const tiny = sipCalculatorSpec.compute({ monthly: 5000, rate: 1e-12, years: 10 });
    expect(tiny.ok && tiny.headline).toContain('600,000');
    expect(tiny.ok && tiny.copyText).not.toContain('39,');
    expect(tiny.ok && tiny.tiles?.[1].value).not.toBe('৳0');
    const r = sipCalculatorSpec.compute({ monthly: 5000, rate: 12, years: 10 });
    expect(r.ok && r.note?.en).toContain('Tax and fees are not included');
  });
});
