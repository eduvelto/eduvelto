// Depth batch 16 slice B (17 Dec 2026) — regression tests for proven
// bugs in body-frame, caffeine, fence, generator-fuel,
// pregnancy-weight-gain, recipe-scaler, resting-heart-rate and
// staircase calculators.
import { describe, expect, it } from 'vitest';
import { bodyFrameSizeCalculatorSpec } from '../../tools/specs/bodyFrameSizeCalculator';
import { caffeineIntakeCalculatorSpec } from '../../tools/specs/caffeineIntakeCalculator';
import { fenceCalculatorSpec } from '../../tools/specs/fenceCalculator';
import { generatorFuelCalculatorSpec } from '../../tools/specs/generatorFuelCalculator';
import { pregnancyWeightGainCalculatorSpec } from '../../tools/specs/pregnancyWeightGainCalculator';
import { recipeScalerSpec } from '../../tools/specs/recipeScaler';
import { restingHeartRateCheckerSpec } from '../../tools/specs/restingHeartRateChecker';
import { staircaseCalculatorSpec } from '../../tools/specs/staircaseCalculator';

describe('depth16B body-frame', () => {
  it('invalid or missing gender errors instead of silently using the male table', () => {
    expect(bodyFrameSizeCalculatorSpec.compute({ gender: 'bogus', heightCm: 170, wristCm: 17 }).ok).toBe(false);
    expect(bodyFrameSizeCalculatorSpec.compute({ heightCm: 170, wristCm: 17 }).ok).toBe(false);
  });
  it('blank height is rejected and Bangla digits parse', () => {
    expect(bodyFrameSizeCalculatorSpec.compute({ gender: 'male', heightCm: '', wristCm: 17 }).ok).toBe(false);
    const r = bodyFrameSizeCalculatorSpec.compute({ gender: 'male', heightCm: '১৭০', wristCm: '১৭' });
    expect(r.ok && r.headline).toBe('মাঝারি');
    expect(r.ok && r.tiles[0].value).toContain('Medium');
  });
});

describe('depth16B caffeine', () => {
  it('blank drink count is rejected, not a false 0 mg "within limit"', () => {
    expect(caffeineIntakeCalculatorSpec.compute({ coffee: '', tea: 0, energy: 0, cola: 0 }).ok).toBe(false);
  });
  it('exactly at the 400 mg limit reads within limit, bilingually', () => {
    const r = caffeineIntakeCalculatorSpec.compute({ coffee: 0, tea: 0, energy: 5, cola: 0 });
    expect(r.ok && r.headline).toBe('400 mg');
    expect(r.ok && r.tiles[2].value).toContain('Within limit');
    expect(r.ok && r.note?.en).toContain('healthy adults');
  });
  it('Bangla digits parse and example still computes', () => {
    const r = caffeineIntakeCalculatorSpec.compute({ coffee: '৩', tea: '২', energy: 0, cola: 0 });
    expect(r.ok && r.headline).toBe('379 mg');
  });
});

describe('depth16B fence', () => {
  it('float division does not overbuy a panel and post (8.4 m / 2.8 m = 3 panels)', () => {
    const r = fenceCalculatorSpec.compute({ length: 8.4, spacing: 2.8 });
    expect(r.ok && r.headline).toBe('4টি খুঁটি');
    expect(r.ok && r.tiles[0].value).toBe('3');
  });
  it('blank length is rejected; example still computes', () => {
    expect(fenceCalculatorSpec.compute({ length: '', spacing: 2 }).ok).toBe(false);
    const r = fenceCalculatorSpec.compute({ length: 40, spacing: 2 });
    expect(r.ok && r.headline).toBe('21টি খুঁটি');
  });
});

describe('depth16B generator-fuel', () => {
  it('tiny fuel use does not round to a fake 0 L', () => {
    const r = generatorFuelCalculatorSpec.compute({ load: 0.1, hours: 0.1, rate: 0.05, price: 100 });
    expect(r.ok && r.headline).toBe('0.00050 L');
  });
  it('blank price is rejected, not a fake ৳0 cost; Bangla digits parse', () => {
    expect(generatorFuelCalculatorSpec.compute({ load: 5, hours: 8, rate: 0.3, price: '' }).ok).toBe(false);
    const r = generatorFuelCalculatorSpec.compute({ load: '৫', hours: '৮', rate: 0.3, price: 100 });
    expect(r.ok && r.headline).toBe('12 L');
  });
});

describe('depth16B pregnancy-weight-gain', () => {
  it('BMI just under 25 does not display as 25 beside "normal weight"', () => {
    const r = pregnancyWeightGainCalculatorSpec.compute({ weightKg: 63.99, heightCm: 160 });
    expect(r.ok && r.tiles[0].value).toBe('24.996');
    expect(r.ok && r.tiles[1].value).toContain('Normal weight');
    expect(r.ok && r.headline).toBe('11.5–16 kg');
  });
  it('note states the one-baby scope; blank weight is rejected', () => {
    const r = pregnancyWeightGainCalculatorSpec.compute({ weightKg: 55, heightCm: 160 });
    expect(r.ok && r.note?.en).toContain('one baby');
    expect(pregnancyWeightGainCalculatorSpec.compute({ weightKg: '', heightCm: 160 }).ok).toBe(false);
  });
});

describe('depth16B recipe-scaler', () => {
  it('scale factor keeps precision (1/3 is 0.3333×, not 0.33×)', () => {
    const r = recipeScalerSpec.compute({ originalServings: 3, targetServings: 1, amount: 300, unit: 'g' });
    expect(r.ok && r.headline).toBe('100 g');
    expect(r.ok && r.tiles[0].value).toBe('0.3333×');
  });
  it('tiny scaled amount does not round to a fake 0; blank amount rejected', () => {
    const r = recipeScalerSpec.compute({ originalServings: 1000, targetServings: 1, amount: 1, unit: 'g' });
    expect(r.ok && r.headline).toBe('0.0010 g');
    expect(recipeScalerSpec.compute({ originalServings: 4, targetServings: 8, amount: '', unit: 'g' }).ok).toBe(false);
  });
});

describe('depth16B resting-heart-rate', () => {
  it('assessment tile is bilingual and copy text is English', () => {
    const r = restingHeartRateCheckerSpec.compute({ ageGroup: 'adult', bpm: '৭২' });
    expect(r.ok && r.headline).toBe('স্বাভাবিক');
    expect(r.ok && r.tiles[2].value).toContain('Normal');
    expect(r.ok && r.copyText).toContain('Normal');
    expect(r.ok && r.note?.en).toContain('not a diagnosis');
  });
  it('source note includes the child range; blank bpm rejected', () => {
    expect(restingHeartRateCheckerSpec.sourceNote.en).toContain('70–100 bpm for children');
    expect(restingHeartRateCheckerSpec.compute({ ageGroup: 'adult', bpm: '' }).ok).toBe(false);
  });
});

describe('depth16B staircase', () => {
  it('run counts treads (steps - 1) and tile shows the actual riser', () => {
    const r = staircaseCalculatorSpec.compute({ totalRiseFt: 10, riserHeightIn: 7, treadDepthIn: 11 });
    expect(r.ok && r.headline).toBe('18');
    expect(r.ok && r.tiles[1].value).toBe('15.58 ফুট');
    expect(r.ok && r.tiles[2].value).toBe('6.67 ইঞ্চি');
  });
  it('float division does not add a phantom step (1.1 ft / 6.6 in = 2)', () => {
    const r = staircaseCalculatorSpec.compute({ totalRiseFt: 1.1, riserHeightIn: 6.6, treadDepthIn: 11 });
    expect(r.ok && r.headline).toBe('2');
  });
  it('blank rise is rejected', () => {
    expect(staircaseCalculatorSpec.compute({ totalRiseFt: '', riserHeightIn: 7, treadDepthIn: 11 }).ok).toBe(false);
  });
});
