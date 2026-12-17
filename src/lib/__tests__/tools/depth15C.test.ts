// Depth batch 15 slice C (17 Dec 2026) — regression tests for proven bugs
// in ac-tonnage, battery-life, body-water, carpet, curtain-size,
// daily-protein, tile and waist-to-hip-ratio calculators.
import { describe, expect, it } from 'vitest';
import { acTonnageCalculatorSpec } from '../../tools/specs/acTonnageCalculator';
import { batteryLifeCalculatorSpec } from '../../tools/specs/batteryLifeCalculator';
import { bodyWaterCalculatorSpec } from '../../tools/specs/bodyWaterCalculator';
import { carpetCalculatorSpec } from '../../tools/specs/carpetCalculator';
import { curtainSizeCalculatorSpec } from '../../tools/specs/curtainSizeCalculator';
import { dailyProteinCalculatorSpec } from '../../tools/specs/dailyProteinCalculator';
import { tileCalculatorSpec } from '../../tools/specs/tileCalculator';
import { waistToHipRatioCalculatorSpec } from '../../tools/specs/waistToHipRatioCalculator';

describe('depth15C ac-tonnage', () => {
  it('float area does not push 15.5 tons up to 16', () => {
    const r = acTonnageCalculatorSpec.compute({ roomLengthFt: 9.3, roomWidthFt: 200 });
    expect(r.ok && r.headline).toBe('15.5 টন');
  });
  it('example still computes', () => {
    const r = acTonnageCalculatorSpec.compute({ roomLengthFt: 15, roomWidthFt: 16 });
    expect(r.ok && r.headline).toBe('2 টন');
  });
});

describe('depth15C battery-life', () => {
  it('tiny runtime does not round to a fake 0 hours', () => {
    const r = batteryLifeCalculatorSpec.compute({ capacity: 100, voltage: 3.7, load: 100, efficiency: 85 });
    expect(r.ok && r.headline).toBe('0.0031 ঘণ্টা');
  });
  it('note uses the entered efficiency, not a fixed 85%', () => {
    const r = batteryLifeCalculatorSpec.compute({ capacity: 10000, voltage: 3.7, load: 5, efficiency: 70 });
    expect(r.ok && r.note?.en).toContain('70% you entered');
    expect(r.ok && r.note?.bn).toContain('70%');
  });
  it('efficiency below the field minimum of 1 is rejected', () => {
    expect(batteryLifeCalculatorSpec.compute({ capacity: 10000, voltage: 3.7, load: 5, efficiency: 0.5 }).ok).toBe(false);
  });
  it('over-cap capacity error states the range', () => {
    const r = batteryLifeCalculatorSpec.compute({ capacity: 20000000, voltage: 3.7, load: 5, efficiency: 85 });
    expect(!r.ok && r.error.en).toContain('10,000,000');
  });
});

describe('depth15C body-water', () => {
  it('impossible height/weight pair is rejected, not 115% of body weight', () => {
    const r = bodyWaterCalculatorSpec.compute({ sex: 'male', age: 17, height: 220, weight: 30 });
    expect(r.ok).toBe(false);
  });
  it('example still computes', () => {
    const r = bodyWaterCalculatorSpec.compute({ sex: 'male', age: 30, height: 170, weight: 70 });
    expect(r.ok && r.headline).toBe('41.49 L');
  });
});

describe('depth15C carpet', () => {
  it('float division does not add a drop (8.4 m room, 2.8 m roll = 3 drops)', () => {
    const r = carpetCalculatorSpec.compute({ length: 8.4, width: 3, rollWidth: 2.8 });
    expect(r.ok && r.tiles[1].value).toBe('3');
    expect(r.ok && r.tiles[0].value).toBe('9 m');
  });
});

describe('depth15C curtain-size', () => {
  it('note warns a narrower fabric roll needs joined panels', () => {
    const r = curtainSizeCalculatorSpec.compute({ width: 120, fullness: '2', drop: 240 });
    expect(r.ok && r.headline).toBe('240 cm');
    expect(r.ok && r.note?.en).toContain('narrower than the width needed');
  });
});

describe('depth15C daily-protein', () => {
  it('invalid activity errors about activity, not weight', () => {
    const r = dailyProteinCalculatorSpec.compute({ weight: 70, activity: 'bogus' });
    expect(!r.ok && r.error.en).toContain('activity');
  });
  it('missing activity no longer silently defaults to moderate', () => {
    expect(dailyProteinCalculatorSpec.compute({ weight: 70 }).ok).toBe(false);
  });
  it('note states adult scope', () => {
    const r = dailyProteinCalculatorSpec.compute({ weight: 70, activity: 'moderate' });
    expect(r.ok && r.headline).toBe('84-112 g');
    expect(r.ok && r.note?.en).toContain('for adults');
  });
});

describe('depth15C tile', () => {
  it('float base does not add a tile (0.1×0.9 m, 30 cm tiles, no wastage = 1)', () => {
    const r = tileCalculatorSpec.compute({ length: 0.1, width: 0.9, tileLength: 30, tileWidth: 30, wastage: 0 });
    expect(r.ok && r.headline).toBe('1');
  });
  it('small tile area does not print as 0 m²', () => {
    const r = tileCalculatorSpec.compute({ length: 1, width: 1, tileLength: 5, tileWidth: 5, wastage: 10 });
    expect(r.ok && r.note?.en).toContain('0.0025 m²');
  });
  it('absurd room size is rejected with the range', () => {
    const r = tileCalculatorSpec.compute({ length: 100000, width: 3, tileLength: 60, tileWidth: 60, wastage: 10 });
    expect(r.ok).toBe(false);
  });
  it('example still computes', () => {
    const r = tileCalculatorSpec.compute({ length: 4, width: 3, tileLength: 60, tileWidth: 60, wastage: 10 });
    expect(r.ok && r.headline).toBe('37');
  });
});

describe('depth15C waist-to-hip-ratio', () => {
  it('ratio below cutoff does not display as the cutoff (0.899, not 0.90)', () => {
    const r = waistToHipRatioCalculatorSpec.compute({ waistCm: 89.9, hipCm: 100, sex: 'male' });
    expect(r.ok && r.headline).toBe('0.899');
    expect(r.ok && r.tiles[2].value).toContain('Risk not increased');
  });
  it('category tile is bilingual and cutoff keeps 2 decimals', () => {
    const r = waistToHipRatioCalculatorSpec.compute({ waistCm: 85, hipCm: 100, sex: 'male' });
    expect(r.ok && r.headline).toBe('0.850');
    expect(r.ok && r.tiles[1].value).toBe('0.90');
    expect(r.ok && r.tiles[2].value).toContain('ঝুঁকি বাড়েনি');
    expect(r.ok && r.tiles[2].value).toContain('Risk not increased');
  });
  it('invalid sex errors about sex, not measurements', () => {
    const r = waistToHipRatioCalculatorSpec.compute({ waistCm: 85, hipCm: 100, sex: 'bogus' });
    expect(!r.ok && r.error.en).toContain('sex');
  });
});
